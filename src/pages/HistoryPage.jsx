import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSessions, clearSessions } from '../utils/sessionStorage';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';

const BADGES = [
  { id: 'first', label: 'First Breath', emoji: '🌱', desc: 'Complete your first session', check: (s) => s.length >= 1 },
  { id: 'five',  label: 'Consistent',   emoji: '🔥', desc: '5 sessions completed',       check: (s) => s.length >= 5 },
  { id: 'ten',   label: 'Dedicated',    emoji: '💎', desc: '10 sessions completed',      check: (s) => s.length >= 10 },
  { id: 'cycles50', label: 'Cycle Master', emoji: '🏅', desc: '50 total cycles', check: (s) => s.reduce((a, x) => a + (x.cycles||0), 0) >= 50 },
  { id: 'stress20', label: 'Stress Crusher', emoji: '⚡', desc: 'Reduce stress by 40%+ in one session', check: (s) => s.some(x => (x.stressReduction||0) >= 40) },
];

export default function HistoryPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState(getSessions());
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClear = () => {
    clearSessions();
    setSessions([]);
    setConfirmClear(false);
  };

  const formatDate = (iso) => new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  const formatDur = (s) => s < 60 ? `${s}s` : `${Math.floor(s/60)}m ${s%60}s`;

  const totalCycles = sessions.reduce((a, s) => a + (s.cycles || 0), 0);
  const totalDuration = sessions.reduce((a, s) => a + (s.duration || 0), 0);
  const avgStress = sessions.length
    ? Math.round(sessions.reduce((a, s) => a + (s.finalStress || 0), 0) / sessions.length)
    : 0;

  // Simple bar chart data (last 7 sessions stress levels)
  const chartData = sessions.slice(0, 7).reverse();

  return (
    <div className="app-layout">
      <Navbar />
      <main className="history-main">
        <div className="history-header">
          <h1>Session History</h1>
          <p>Your breathing journey and progress over time</p>
        </div>

        {/* Summary stats */}
        <div className="history-stats">
          <div className="hstat-card"><div className="hstat-val">{sessions.length}</div><div className="hstat-lbl">Sessions</div></div>
          <div className="hstat-card"><div className="hstat-val">{totalCycles}</div><div className="hstat-lbl">Total Cycles</div></div>
          <div className="hstat-card"><div className="hstat-val">{formatDur(totalDuration)}</div><div className="hstat-lbl">Practice Time</div></div>
          <div className="hstat-card"><div className="hstat-val" style={{color: avgStress > 50 ? '#f5576c' : '#43e97b'}}>{avgStress}</div><div className="hstat-lbl">Avg Stress</div></div>
        </div>

        {/* Badges */}
        <section className="badges-section">
          <h2>Achievements</h2>
          <div className="badges-grid">
            {BADGES.map((b) => {
              const earned = b.check(sessions);
              return (
                <div key={b.id} className={`badge-card ${earned ? 'earned' : 'locked'}`}>
                  <div className="badge-emoji">{earned ? b.emoji : '🔒'}</div>
                  <div className="badge-label">{b.label}</div>
                  <div className="badge-desc">{b.desc}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Stress chart */}
        {chartData.length > 0 && (
          <section className="chart-section">
            <h2>Stress Levels (Last {chartData.length} Sessions)</h2>
            <div className="bar-chart">
              {chartData.map((s, i) => {
                const pct = ((s.finalStress || 0) / 100) * 100;
                const col = s.finalStress > 66 ? '#f5576c' : s.finalStress > 33 ? '#fda085' : '#43e97b';
                return (
                  <div key={i} className="bar-col">
                    <div className="bar-label">{Math.round(s.finalStress || 0)}</div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ height: `${pct}%`, background: col }} />
                    </div>
                    <div className="bar-session">#{sessions.length - chartData.length + i + 1}</div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Session list */}
        <section className="sessions-section">
          <div className="sessions-header">
            <h2>All Sessions</h2>
            {sessions.length > 0 && (
              <button className="clear-btn" onClick={() => setConfirmClear(true)}>🗑 Clear All</button>
            )}
          </div>

          {confirmClear && (
            <div className="confirm-dialog">
              <p>Delete all session history?</p>
              <button className="btn-danger" onClick={handleClear}>Yes, Delete</button>
              <button className="btn-secondary" onClick={() => setConfirmClear(false)}>Cancel</button>
            </div>
          )}

          {sessions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🌬️</div>
              <p>No sessions yet. Complete your first breathing session!</p>
              <button className="btn-primary" onClick={() => navigate('/breathing')}>Start Breathing</button>
            </div>
          ) : (
            <div className="session-table">
              <div className="table-header">
                <span>Mode</span><span>Date</span><span>Cycles</span>
                <span>Duration</span><span>Final Stress</span><span>Reduction</span>
              </div>
              {sessions.map((s) => (
                <div key={s.id} className="table-row">
                  <span className="mode-name">{s.modeName}</span>
                  <span className="session-date">{formatDate(s.date)}</span>
                  <span>{s.cycles}</span>
                  <span>{formatDur(s.duration)}</span>
                  <span style={{ color: s.finalStress > 50 ? '#f5576c' : '#43e97b' }}>{Math.round(s.finalStress)}%</span>
                  <span style={{ color: '#43e97b' }}>-{s.stressReduction}%</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
