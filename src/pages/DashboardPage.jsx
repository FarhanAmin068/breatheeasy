import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getSessions, getQuizResults, getAverageStress, getUser,
  getTodayMood, getStreak,
} from '../utils/sessionStorage';
import { BREATHING_MODES } from '../utils/breathingModes';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';

const MOODS = [
  { val: 1, emoji: '😰', label: 'Very Stressed', color: '#f5576c' },
  { val: 2, emoji: '😟', label: 'Anxious',        color: '#fda085' },
  { val: 3, emoji: '😐', label: 'Neutral',         color: '#ffd700' },
  { val: 4, emoji: '😊', label: 'Good',            color: '#43e97b' },
  { val: 5, emoji: '😄', label: 'Great',           color: '#4facfe' },
];

const QUOTES = [
  { text: "Breath is the bridge which connects life to consciousness.", author: "Thich Nhat Hanh" },
  { text: "Almost everything will work again if you unplug it for a few minutes.", author: "Anne Lamott" },
  { text: "Within you there is a stillness and a sanctuary.", author: "Hermann Hesse" },
  { text: "You can't stop the waves, but you can learn to surf.", author: "Jon Kabat-Zinn" },
  { text: "Calm mind brings inner strength and self-confidence.", author: "Dalai Lama" },
  { text: "Peace is not the absence of chaos, but the presence of calm within it.", author: "Unknown" },
];

function AnimatedCounter({ value, duration = 1200 }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const start = 0;
    const end = parseInt(value) || 0;
    if (end === 0) return setDisplay(0);
    const step = (end - start) / (duration / 16);
    let current = start;
    clearInterval(ref.current);
    ref.current = setInterval(() => {
      current += step;
      if (current >= end) { setDisplay(end); clearInterval(ref.current); }
      else setDisplay(Math.floor(current));
    }, 16);
    return () => clearInterval(ref.current);
  }, [value, duration]);
  return <>{display}</>;
}

function MiniBar({ value, max, color }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="mini-bar-track">
      <div className="mini-bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

function ModeCard({ mode, onStart }) {
  return (
    <button className="dash-mode-card" onClick={() => onStart(mode.id)} style={{ '--mc': mode.color || '#667eea' }}>
      <div className="dmc-icon">{mode.icon}</div>
      <div className="dmc-info">
        <h3>{mode.name}</h3>
        <p>{mode.description}</p>
        <div className="dmc-pattern">
          {['inhale','hold1','exhale','hold2']
            .filter(p => mode[p] > 0)
            .map(p => (
              <span key={p} className="dmc-beat">
                {mode[p]}s
              </span>
          ))}
        </div>
        <div className="dmc-tags">
          <span className="tag">{mode.benefit}</span>
          <span className="tag">{mode.difficulty}</span>
        </div>
      </div>
      <div className="dmc-arrow">→</div>
    </button>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const user       = getUser();
  const sessions   = getSessions();
  const avgStress  = getAverageStress();
  const quizResults = getQuizResults();
  const lastQuiz   = quizResults[0];
  const todayMood  = getTodayMood();
  const streak     = getStreak();
  const [quote]    = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const iv = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const hour     = time.getHours();
  const greeting = hour < 5 ? 'Still awake' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const stressColor = avgStress > 66 ? '#f5576c' : avgStress > 33 ? '#fda085' : '#43e97b';
  const stressLabel = avgStress > 66 ? 'High' : avgStress > 33 ? 'Moderate' : 'Low';
  const moodObj = todayMood ? MOODS.find(m => m.val === todayMood.mood) : null;
  const formatDur = (s) => s < 60 ? `${s}s` : `${Math.floor(s/60)}m`;
  const totalMinutes = Math.floor(sessions.reduce((a,s) => a + (s.duration||0), 0) / 60);
  const totalCycles  = sessions.reduce((a,s) => a + (s.cycles||0), 0);
  const recentSessions = sessions.slice(0, 3);

  return (
    <div className="app-layout">
      <Navbar />
      <main className="dashboard-main">

        {/* ── Hero ── */}
        <section className="dash-hero-pro">
          <div className="dhp-left">
            <div className="dhp-time-pill">
              {time.toLocaleDateString('en', { weekday:'long', month:'long', day:'numeric' })}
            </div>
            <h1 className="dhp-greeting">
              {greeting}, <span className="dhp-name">{user?.name || 'Friend'}</span> 👋
            </h1>
            <p className="dhp-quote">"{quote.text}"</p>
            <p className="dhp-author">— {quote.author}</p>
          </div>
          <div className="dhp-clock">
            <div className="dhp-clock-time">
              {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="dhp-clock-sub">
              {streak > 0
                ? <span className="streak-badge">🔥 {streak} day streak</span>
                : <span className="streak-badge muted">Start your streak today</span>}
            </div>
          </div>
        </section>

        {/* ── Emergency Calm ── */}
        {avgStress > 55 && (
          <section className="emergency-section">
            <div className="emergency-card">
              <div className="emg-left">
                <div className="emg-icon">🆘</div>
                <div>
                  <h3>Your stress level is {stressLabel} — need instant relief?</h3>
                  <p>Tap to launch 4-7-8 breathing with calming sounds auto-enabled.</p>
                </div>
              </div>
              <button className="emg-btn" onClick={() => navigate('/breathing?mode=breathing478&auto=1')}>
                Calm me now
              </button>
            </div>
          </section>
        )}

        {/* ── Stats row ── */}
        <section className="dash-stats-pro">
          <div className="dsp-card accent-blue">
            <div className="dsp-top">
              <span className="dsp-icon">😌</span>
              <span className="dsp-trend" style={{ color: stressColor }}>● {stressLabel}</span>
            </div>
            <div className="dsp-value" style={{ color: stressColor }}>
              <AnimatedCounter value={avgStress} />
            </div>
            <div className="dsp-label">Avg Stress Level</div>
            <MiniBar value={avgStress} max={100} color={stressColor} />
          </div>

          <div className="dsp-card accent-orange">
            <div className="dsp-top">
              <span className="dsp-icon">🔥</span>
              {streak > 2 && <span className="dsp-trend gold">Hot streak!</span>}
            </div>
            <div className="dsp-value gold">
              <AnimatedCounter value={streak} />
            </div>
            <div className="dsp-label">Day Streak</div>
            <MiniBar value={streak} max={Math.max(streak, 7)} color="#fda085" />
          </div>

          <div className="dsp-card accent-purple">
            <div className="dsp-top">
              <span className="dsp-icon">🔄</span>
            </div>
            <div className="dsp-value">
              <AnimatedCounter value={sessions.length} />
            </div>
            <div className="dsp-label">Sessions Total</div>
            <MiniBar value={sessions.length} max={Math.max(sessions.length, 10)} color="#667eea" />
          </div>

          <div className="dsp-card accent-green">
            <div className="dsp-top">
              <span className="dsp-icon">⏱</span>
            </div>
            <div className="dsp-value">
              <AnimatedCounter value={totalMinutes} />
              <span className="dsp-unit">m</span>
            </div>
            <div className="dsp-label">Practice Time</div>
            <MiniBar value={totalMinutes} max={Math.max(totalMinutes, 30)} color="#43e97b" />
          </div>
        </section>

        {/* ── Main 2-col layout ── */}
        <div className="dash-main-grid">

          {/* Left: Breathing modes */}
          <section className="dash-section">
            <div className="ds-header">
              <h2 className="section-title">Quick Start</h2>
              <span className="ds-sub">Choose a mode and begin</span>
            </div>
            <div className="dash-modes-list">
              {Object.values(BREATHING_MODES).map(mode => (
                <ModeCard key={mode.id} mode={mode} onStart={id => navigate(`/breathing?mode=${id}`)} />
              ))}
            </div>
          </section>

          {/* Right: Status panel */}
          <div className="dash-right-col">

            {/* Today's mood */}
            <section className="dash-section dash-mood-card">
              <div className="ds-header">
                <h2 className="section-title">Today's Mood</h2>
                <Link to="/journal" className="ds-link">Journal →</Link>
              </div>
              {moodObj ? (
                <div className="mood-summary">
                  <span className="ms-emoji" style={{ color: moodObj.color }}>{moodObj.emoji}</span>
                  <div className="ms-info">
                    <strong>{moodObj.label}</strong>
                    {todayMood.note && <p>"{todayMood.note}"</p>}
                  </div>
                </div>
              ) : (
                <div className="mood-cta">
                  <p>You haven't checked in today.</p>
                  <Link to="/journal" className="btn-primary" style={{ fontSize:'0.8rem', padding:'0.5rem 1rem' }}>
                    Check In Now →
                  </Link>
                </div>
              )}
            </section>

            {/* Action plan CTA */}
            {lastQuiz && (
              <section className="dash-section dash-action-cta">
                <div className="ds-header">
                  <h2 className="section-title">Your Action Plan</h2>
                  <span className="ds-badge" style={{
                    color: lastQuiz.score <= 9 ? '#43e97b' : lastQuiz.score <= 20 ? '#fda085' : '#f5576c'
                  }}>
                    Score: {lastQuiz.score}/28
                  </span>
                </div>
                <p className="dac-desc">Based on your last quiz — personalized activities to reduce stress.</p>
                <button
                  className="btn-primary full-w"
                  onClick={() => navigate(`/action-plan?score=${lastQuiz.score}`)}
                >
                  View My Plan →
                </button>
              </section>
            )}

            {/* Recent sessions */}
            <section className="dash-section">
              <div className="ds-header">
                <h2 className="section-title">Recent Sessions</h2>
                <Link to="/history" className="ds-link">All →</Link>
              </div>
              {recentSessions.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🌬️</div>
                  <p>No sessions yet.</p>
                  <Link to="/breathing" className="btn-primary" style={{ fontSize:'0.8rem' }}>Start First Session</Link>
                </div>
              ) : (
                <div className="session-list">
                  {recentSessions.map(s => (
                    <div key={s.id} className="session-item-pro">
                      <div className="sip-left">
                        <div className="sip-dot" style={{ background: s.stressReduction > 15 ? '#43e97b' : '#fda085' }} />
                        <div>
                          <div className="sip-mode">{s.modeName}</div>
                          <div className="sip-date">{new Date(s.date).toLocaleDateString('en', { month:'short', day:'numeric' })}</div>
                        </div>
                      </div>
                      <div className="sip-stats">
                        <span>{s.cycles}×</span>
                        <span>{formatDur(s.duration)}</span>
                        <span className="sip-reduction">↓{s.stressReduction}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>

        {/* ── Explore ── */}
        <section className="dash-section dash-explore">
          <div className="ds-header">
            <h2 className="section-title">Explore</h2>
          </div>
          <div className="explore-grid-pro">
            <Link to="/education" className="epro-card blue">
              <span className="ep-icon">📚</span>
              <div><h3>Learn</h3><p>Science of stress & breathing</p></div>
            </Link>
            <Link to="/quiz" className="epro-card yellow">
              <span className="ep-icon">📝</span>
              <div>
                <h3>Stress Quiz</h3>
                <p>Get your score + action plan</p>
              </div>
            </Link>
            <Link to="/journal" className="epro-card green">
              <span className="ep-icon">📓</span>
              <div><h3>Mood Journal</h3><p>Track emotional patterns daily</p></div>
            </Link>
            <Link to="/history" className="epro-card purple">
              <span className="ep-icon">📈</span>
              <div><h3>Progress</h3><p>Badges, charts & history</p></div>
            </Link>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
