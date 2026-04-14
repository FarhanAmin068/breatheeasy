import { useState, useCallback, Suspense, lazy } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { BREATHING_MODES, PHASE_LABELS } from '../utils/breathingModes';
import { useBreathingSession } from '../hooks/useBreathingSession';
import { saveSession, updateStreak } from '../utils/sessionStorage';
import Navbar from '../components/ui/Navbar';
import BreathingCircle from '../components/webgl/BreathingCircle';
import WaveAnimation from '../components/webgl/WaveAnimation';
import ParticleSystem from '../components/webgl/ParticleSystem';
import StressMeter from '../components/webgl/StressMeter';
import AmbientSounds from '../components/webgl/AmbientSounds';
import ActivityCards from '../components/ui/ActivityCards';
import GameModal from '../components/games/GameModal';

const SphereBreathing = lazy(() => import('../components/webgl/SphereBreathing'));

const VIZ_TABS = [
  { id: 'sphere',    label: '3D Sphere', icon: '🌐' },
  { id: 'circle',    label: 'Circle',    icon: '⭕' },
  { id: 'wave',      label: 'Wave',      icon: '〰️' },
  { id: 'particles', label: 'Particles', icon: '✨' },
];

const BG = {
  inhale: 'linear-gradient(135deg,#0d1b3e,#1a1260,#0d0d2b)',
  hold1:  'linear-gradient(135deg,#1a0a3e,#2d0a5e,#0d0d2b)',
  exhale: 'linear-gradient(135deg,#0a2a1a,#0a3d2a,#0d0d1a)',
  hold2:  'linear-gradient(135deg,#2a1a00,#3d2600,#1a1000)',
};

export default function BreathingPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const autoStart = params.get('auto') === '1';
  const initialMode = params.get('mode') || 'box';

  const [selectedMode, setSelectedMode] = useState(initialMode);
  const [vizTab, setVizTab]             = useState('sphere');
  const [sessionDone, setSessionDone]   = useState(false);
  const [sessionResult, setSessionResult] = useState(null);
  const [showModes, setShowModes]       = useState(false);
  const [showGame, setShowGame]         = useState(false);

  const {
    isRunning, currentPhase, phaseProgress, cycleCount,
    elapsed, stressLevel, mode, start, pause, resume, stop,
  } = useBreathingSession(selectedMode);

  // Auto-start for emergency mode
  const [autoStarted, setAutoStarted] = useState(false);
  if (autoStart && !autoStarted && !isRunning && cycleCount === 0) {
    setAutoStarted(true);
    setTimeout(() => start(), 300);
  }

  const handleStop = useCallback(() => {
    const result = stop();
    saveSession(result);
    updateStreak();
    setSessionResult(result);
    setSessionDone(true);
  }, [stop]);

  const handleRestart = () => {
    setSessionDone(false);
    setSessionResult(null);
    start();
  };

  const phaseLabel    = currentPhase ? PHASE_LABELS[currentPhase] : 'Ready';
  const phaseDuration = currentPhase ? mode[currentPhase] : 0;
  const bg = BG[currentPhase] || BG.inhale;

  /* ── Session complete screen ── */
  if (sessionDone && sessionResult) {
    const stressLevel = sessionResult.finalStress;
    const gameLabel = stressLevel >= 60 ? '🫧 Bubble Pop' : stressLevel >= 35 ? '🌊 Ripple Pond' : '✨ Firefly Garden';
    return (
      <div className="app-layout">
        <Navbar />
        <div className="session-complete">
          <div className="complete-card wide-complete">
            <div className="complete-icon">🎉</div>
            <h1>Session Complete!</h1>
            <p>Great work — you've taken a real step toward calm.</p>

            <div className="complete-stats">
              <div className="cs-item"><span className="cs-val">{sessionResult.cycles}</span><span className="cs-lbl">Cycles</span></div>
              <div className="cs-item">
                <span className="cs-val">{Math.floor(sessionResult.duration/60)}:{String(sessionResult.duration%60).padStart(2,'0')}</span>
                <span className="cs-lbl">Duration</span>
              </div>
              <div className="cs-item"><span className="cs-val" style={{color:'#43e97b'}}>-{sessionResult.stressReduction}%</span><span className="cs-lbl">Stress ↓</span></div>
              <div className="cs-item"><span className="cs-val" style={{color:'#fda085'}}>{sessionResult.finalStress}</span><span className="cs-lbl">Final Stress</span></div>
            </div>

            {/* Mini-game CTA */}
            <div className="game-cta-banner">
              <div className="gcb-left">
                <span className="gcb-icon">🎮</span>
                <div>
                  <strong>Play a Quick Mini-Game</strong>
                  <p>Based on your stress level: <span style={{color:'#4facfe'}}>{gameLabel}</span></p>
                </div>
              </div>
              <button className="gcb-btn" onClick={() => setShowGame(true)}>Play Now →</button>
            </div>

            {/* Activity suggestions */}
            <ActivityCards stressLevel={stressLevel} />

            <div className="complete-actions" style={{marginTop:'1.5rem'}}>
              <button className="btn-primary" onClick={handleRestart}>Again</button>
              <button className="btn-secondary" onClick={() => navigate('/journal')}>Log Mood 📓</button>
              <button className="btn-secondary" onClick={() => navigate('/history')}>History</button>
              <button className="btn-secondary" onClick={() => navigate('/dashboard')}>Dashboard</button>
            </div>
          </div>
        </div>

        {/* Game modal */}
        {showGame && (
          <GameModal stressLevel={stressLevel} onClose={() => setShowGame(false)} />
        )}
      </div>
    );
  }

  /* ── Main breathing session ── */
  return (
    <div className="breathing-layout" style={{ background: bg, transition: 'background 1.8s ease' }}>
      <Navbar />
      <div className="breathing-content">

        {/* Left: Visualization */}
        <div className="viz-panel">
          <div className="viz-tabs">
            {VIZ_TABS.map(t => (
              <button key={t.id} className={`viz-tab ${vizTab===t.id?'active':''}`} onClick={() => setVizTab(t.id)}>
                <span>{t.icon}</span><span>{t.label}</span>
              </button>
            ))}
          </div>

          <div className="viz-canvas">
            {vizTab==='sphere' && (
              <Suspense fallback={<div className="viz-loading">Loading 3D…</div>}>
                <SphereBreathing phase={currentPhase||'inhale'} progress={phaseProgress} />
              </Suspense>
            )}
            {vizTab==='circle'    && <BreathingCircle phase={currentPhase||'inhale'} progress={phaseProgress} />}
            {vizTab==='wave'      && <WaveAnimation   phase={currentPhase||'inhale'} progress={phaseProgress} />}
            {vizTab==='particles' && <ParticleSystem  stressLevel={stressLevel} phase={currentPhase||'inhale'} />}
          </div>

          <div className="phase-indicator">
            <div className="phase-label">{phaseLabel}</div>
            {isRunning && (
              <div className="phase-bar-track">
                <div className="phase-bar-fill" style={{ width:`${phaseProgress*100}%` }} />
              </div>
            )}
            {phaseDuration > 0 && <div className="phase-duration">{phaseDuration}s</div>}
          </div>

          {/* Ambient Sounds — auto-starts with session */}
          <AmbientSounds isSessionRunning={isRunning} />
        </div>

        {/* Right: Controls */}
        <div className="control-panel">
          <div className="mode-selector-panel">
            <button className="mode-toggle-btn" onClick={() => setShowModes(s => !s)}>
              {mode.icon} {mode.name} ▾
            </button>
            {showModes && (
              <div className="mode-dropdown">
                {Object.values(BREATHING_MODES).map(m => (
                  <button
                    key={m.id}
                    className={`mode-option ${selectedMode===m.id?'active':''}`}
                    onClick={() => { setSelectedMode(m.id); setShowModes(false); }}
                    disabled={isRunning}
                  >
                    <span>{m.icon}</span>
                    <div>
                      <strong>{m.name}</strong>
                      <small>Inhale {m.inhale}s{m.hold1>0?` · Hold ${m.hold1}s`:''} · Exhale {m.exhale}s{m.hold2>0?` · Hold ${m.hold2}s`:''}</small>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="meter-wrapper">
            <StressMeter stressLevel={stressLevel} cycleCount={cycleCount} elapsed={elapsed} />
          </div>

          <div className="session-controls">
            {!isRunning && cycleCount===0 && <button className="ctrl-btn primary" onClick={start}>▶ Start Session</button>}
            {isRunning && (
              <>
                <button className="ctrl-btn secondary" onClick={pause}>⏸ Pause</button>
                <button className="ctrl-btn danger"    onClick={handleStop}>⏹ End</button>
              </>
            )}
            {!isRunning && cycleCount>0 && !sessionDone && (
              <>
                <button className="ctrl-btn primary"  onClick={resume}>▶ Resume</button>
                <button className="ctrl-btn danger"   onClick={handleStop}>⏹ End</button>
              </>
            )}
          </div>

          <div className="mode-info-card">
            <p className="mode-desc">{mode.description}</p>
            <div className="mode-rhythm">
              {['inhale','hold1','exhale','hold2'].filter(p => mode[p]>0).map(p => (
                <div key={p} className={`rhythm-step ${currentPhase===p&&isRunning?'active':''}`}>
                  <div className="rhythm-time">{mode[p]}s</div>
                  <div className="rhythm-label">{PHASE_LABELS[p]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
