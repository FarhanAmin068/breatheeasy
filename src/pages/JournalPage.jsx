import { useState } from 'react';
import { saveMoodEntry, getMoodEntries } from '../utils/sessionStorage';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';

const MOODS = [
  { val: 1, emoji: '😰', label: 'Very Stressed', color: '#f5576c' },
  { val: 2, emoji: '😟', label: 'Anxious',        color: '#fda085' },
  { val: 3, emoji: '😐', label: 'Neutral',         color: '#ffd700' },
  { val: 4, emoji: '😊', label: 'Good',            color: '#43e97b' },
  { val: 5, emoji: '😄', label: 'Great',           color: '#4facfe' },
];

const PROMPTS = [
  'What\'s one thing weighing on you today?',
  'What went well today, even if small?',
  'What do you need more of right now?',
  'What would make tomorrow better?',
  'What are you grateful for in this moment?',
];

function MoodStrip({ entries }) {
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86400000);
    const dStr = d.toDateString();
    const e = entries.find(x => new Date(x.date).toDateString() === dStr);
    return { date: d, entry: e };
  });

  return (
    <div className="mood-strip">
      {last14.map(({ date, entry }, i) => {
        const mood = entry ? MOODS.find(m => m.val === entry.mood) : null;
        return (
          <div key={i} className="strip-day" title={date.toDateString()}>
            <div
              className="strip-dot"
              style={{ background: mood ? mood.color : 'rgba(255,255,255,0.1)' }}
            >
              {mood ? mood.emoji : ''}
            </div>
            <div className="strip-label">
              {date.toLocaleDateString('en', { weekday: 'narrow' })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function JournalPage() {
  const [entries, setEntries] = useState(getMoodEntries());
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const [prompt] = useState(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);
  const today = new Date().toDateString();
  const todayEntry = entries.find(e => new Date(e.date).toDateString() === today);

  const handleSave = () => {
    if (!selectedMood) return;
    saveMoodEntry({ mood: selectedMood, note: note.trim() });
    setEntries(getMoodEntries());
    setSaved(true);
  };

  const moodObj = selectedMood ? MOODS.find(m => m.val === selectedMood) : null;

  return (
    <div className="app-layout">
      <Navbar />
      <main className="journal-main">
        <div className="journal-header">
          <h1>📓 Mood Journal</h1>
          <p>Track your daily emotional state and spot patterns over time.</p>
        </div>

        {/* 14-day strip */}
        <section className="journal-card">
          <h2>Last 14 Days</h2>
          <MoodStrip entries={entries} />
          <div className="mood-legend">
            {MOODS.map(m => (
              <span key={m.val} className="legend-item">
                <span>{m.emoji}</span> {m.label}
              </span>
            ))}
          </div>
        </section>

        {/* Today's check-in */}
        <section className="journal-card checkin-card">
          <h2>Today's Check-In</h2>
          {todayEntry && !saved ? (
            <div className="already-logged">
              <div className="al-emoji">{MOODS.find(m => m.val === todayEntry.mood)?.emoji}</div>
              <p>You've already logged today as <strong>{MOODS.find(m => m.val === todayEntry.mood)?.label}</strong>.</p>
              {todayEntry.note && <blockquote>"{todayEntry.note}"</blockquote>}
              <button className="btn-secondary" onClick={() => setSaved(false)}>Update today's entry</button>
            </div>
          ) : saved ? (
            <div className="saved-msg">
              <div className="saved-emoji">{moodObj?.emoji}</div>
              <h3>Logged: {moodObj?.label}</h3>
              {note && <blockquote>"{note}"</blockquote>}
              <p>Your mood has been saved for today.</p>
              <button className="btn-secondary" onClick={() => { setSaved(false); setSelectedMood(null); setNote(''); }}>
                Update
              </button>
            </div>
          ) : (
            <>
              <p className="checkin-q">How are you feeling right now?</p>
              <div className="mood-picker">
                {MOODS.map(m => (
                  <button
                    key={m.val}
                    className={`mood-option ${selectedMood === m.val ? 'selected' : ''}`}
                    style={{ '--mc': m.color }}
                    onClick={() => setSelectedMood(m.val)}
                  >
                    <span className="mood-emoji">{m.emoji}</span>
                    <span className="mood-label">{m.label}</span>
                  </button>
                ))}
              </div>
              <div className="journal-prompt">
                <label>{prompt}</label>
                <textarea
                  placeholder="Optional — write freely, no judgment..."
                  value={note}
                  maxLength={200}
                  onChange={e => setNote(e.target.value)}
                  rows={3}
                />
                <div className="char-count">{note.length}/200</div>
              </div>
              <button
                className="btn-primary"
                disabled={!selectedMood}
                onClick={handleSave}
                style={{ opacity: selectedMood ? 1 : 0.5 }}
              >Save Entry</button>
            </>
          )}
        </section>

        {/* Entry history */}
        {entries.length > 0 && (
          <section className="journal-card">
            <h2>Past Entries</h2>
            <div className="journal-history">
              {entries.slice(0, 20).map(e => {
                const m = MOODS.find(x => x.val === e.mood);
                return (
                  <div key={e.id} className="journal-entry">
                    <div className="je-left">
                      <span className="je-emoji" style={{ color: m?.color }}>{m?.emoji}</span>
                      <div>
                        <div className="je-mood">{m?.label}</div>
                        <div className="je-date">{new Date(e.date).toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' })}</div>
                      </div>
                    </div>
                    {e.note && <p className="je-note">"{e.note}"</p>}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
