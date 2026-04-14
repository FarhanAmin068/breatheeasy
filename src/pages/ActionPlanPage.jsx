import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';

const PLANS = {
  low: {
    level: 'Low',
    emoji: '🟢',
    color: '#43e97b',
    badge: 'You\'re doing great!',
    heading: 'Maintenance Plan',
    summary: 'Your stress is well-managed. Keep up your healthy habits and use these tools to stay in the zone.',
    breathing: { mode: 'resonant', label: 'Resonant Breathing', pattern: '5s · 5s', icon: '💚' },
    tips: [
      'Practice preventive breathing — don\'t wait until stressed.',
      'Your nervous system remembers consistent breathing habits.',
      'A quick 5-minute session each morning can rewire your stress response over weeks.',
    ],
    activities: [
      { icon: '😊', title: 'Smile Meditation', time: '2 min', desc: 'Amplify your calm with a mindful smile practice.' },
      { icon: '🤸', title: 'Gentle Stretch', time: '5 min', desc: 'Keep tension from accumulating with a desk stretch.' },
      { icon: '✨', title: 'Gratitude Moment', time: '3 min', desc: 'Lock in a positive mindset shift.' },
    ],
  },
  medium: {
    level: 'Moderate',
    emoji: '🟡',
    color: '#fda085',
    badge: 'Relief is close.',
    heading: 'Recovery Plan',
    summary: 'You\'re feeling some pressure. A structured plan will bring you back to baseline in 10–15 minutes.',
    breathing: { mode: 'box', label: 'Box Breathing', pattern: '4s · 4s · 4s · 4s', icon: '⬜' },
    tips: [
      'Controlled exhalation is the fastest lever for calming your nervous system.',
      'Box breathing is used by Navy SEALs before high-pressure situations.',
      'Even 3 full cycles will measurably slow your heart rate.',
    ],
    activities: [
      { icon: '🚶', title: '5-Minute Walk', time: '5 min', desc: 'Movement clears mental fog and lowers cortisol.' },
      { icon: '📓', title: 'Brain Dump', time: '3 min', desc: 'Write everything on your mind — no filter, no editing.' },
      { icon: '💛', title: 'Gratitude Moment', time: '2 min', desc: 'Shift your brain from threat-mode to reward-mode.' },
    ],
  },
  high: {
    level: 'High',
    emoji: '🔴',
    color: '#f5576c',
    badge: 'Let\'s calm this together.',
    heading: 'Emergency Calm Plan',
    summary: 'High stress detected. Follow this plan in order — each step builds on the last to bring you back to calm.',
    breathing: { mode: 'breathing478', label: '4-7-8 Breathing', pattern: '4s inhale · 7s hold · 8s exhale', icon: '🌙' },
    tips: [
      'Right now, your fight-or-flight system is activated. That\'s okay — it\'s fixable.',
      'The 4-7-8 breath is specifically designed to shut down the panic response.',
      'Each exhale longer than your inhale signals "safety" to your brainstem.',
    ],
    activities: [
      { icon: '🖐️', title: '5-4-3-2-1 Grounding', time: '3 min', desc: 'Anchor yourself to the present moment immediately.' },
      { icon: '💧', title: 'Cold Water Reset', time: '2 min', desc: 'Activates the dive reflex — physically slows your heart rate.' },
      { icon: '🧘', title: 'Progressive Muscle Scan', time: '5 min', desc: 'Release the physical tension your stress has stored in your body.' },
    ],
  },
};

function getPlan(score) {
  if (score <= 9) return PLANS.low;
  if (score <= 20) return PLANS.medium;
  return PLANS.high;
}

export default function ActionPlanPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const score = parseInt(params.get('score') || '15', 10);
  const plan = getPlan(score);

  const [checked, setChecked] = useState({});
  const [feelsBetter, setFeelsBetter] = useState(false);
  const totalActivities = plan.activities.length + 1; // +1 for breathing
  const doneCount = Object.values(checked).filter(Boolean).length;
  const progress = Math.round((doneCount / totalActivities) * 100);

  const toggle = (id) => setChecked(c => ({ ...c, [id]: !c[id] }));

  return (
    <div className="app-layout">
      <Navbar />
      <main className="action-main">
        {/* Header */}
        <div className="action-header" style={{ '--pc': plan.color }}>
          <div className="action-level-badge">
            <span>{plan.emoji}</span>
            <span>{plan.level} Stress</span>
          </div>
          <h1>{plan.heading}</h1>
          <p className="action-summary">{plan.summary}</p>
          <div className="action-score-row">
            <span>Quiz score: <strong>{score}/28</strong></span>
            <span className="action-badge-tag">{plan.badge}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="action-progress-row">
          <span className="ap-label">{doneCount} of {totalActivities} steps done</span>
          <div className="ap-track"><div className="ap-fill" style={{ width: `${progress}%`, background: plan.color }} /></div>
          <span className="ap-pct">{progress}%</span>
        </div>

        <div className="action-body">
          {/* Step 1 — Breathing */}
          <div className="action-step-card primary-step">
            <div className="step-badge">Step 1 — Primary</div>
            <div className="step-content">
              <div className="step-icon">{plan.breathing.icon}</div>
              <div className="step-info">
                <h3>{plan.breathing.label}</h3>
                <p className="step-pattern">{plan.breathing.pattern}</p>
                <p>Start here — this is the fastest way to shift your nervous system.</p>
              </div>
              <div className="step-actions">
                <button
                  className="btn-primary"
                  onClick={() => navigate(`/breathing?mode=${plan.breathing.mode}`)}
                >Start Now →</button>
                <button
                  className={`check-it-btn ${checked['breathing'] ? 'checked' : ''}`}
                  onClick={() => toggle('breathing')}
                >{checked['breathing'] ? '✅ Done' : '○ Mark done'}</button>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="action-tips-card">
            <h3>💡 Why This Works</h3>
            <ul>
              {plan.tips.map((t, i) => (
                <li key={i}><span className="tip-dot" style={{ background: plan.color }} />{t}</li>
              ))}
            </ul>
          </div>

          {/* Activities */}
          <div className="action-activities">
            <h3>Follow-Up Activities</h3>
            <p className="activities-sub">After your breathing session, do at least one of these:</p>
            <div className="action-act-grid">
              {plan.activities.map((act, i) => (
                <div
                  key={act.icon}
                  className={`action-act-card ${checked[`act-${i}`] ? 'done' : ''}`}
                  style={{ '--ac': plan.color }}
                >
                  <div className="aac-top">
                    <span className="aac-icon">{act.icon}</span>
                    <div>
                      <strong>{act.title}</strong>
                      <span className="aac-time">⏱ {act.time}</span>
                    </div>
                    <button
                      className={`check-it-btn small ${checked[`act-${i}`] ? 'checked' : ''}`}
                      onClick={() => toggle(`act-${i}`)}
                    >{checked[`act-${i}`] ? '✅' : '○'}</button>
                  </div>
                  <p>{act.desc}</p>
                  <Link to="/breathing" className="aac-link">Go to Activities →</Link>
                </div>
              ))}
            </div>
          </div>

          {/* Feel better button */}
          {!feelsBetter ? (
            <div className="feels-better-row">
              <button className="feels-better-btn" onClick={() => setFeelsBetter(true)}>
                😌 I feel calmer now
              </button>
              <Link to="/quiz" className="retake-link">Retake quiz to re-measure →</Link>
            </div>
          ) : (
            <div className="better-msg">
              <div className="better-icon">🌟</div>
              <h3>Amazing work!</h3>
              <p>Taking action under stress is hard — and you did it. Your nervous system is learning.</p>
              <div style={{ display:'flex', gap:'0.75rem', justifyContent:'center', flexWrap:'wrap', marginTop:'1.25rem' }}>
                <button className="btn-primary" onClick={() => navigate('/journal')}>Log Today's Mood</button>
                <button className="btn-secondary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
