import { useState } from 'react';

const ACTIVITIES = {
  high: [
    {
      id: 'grounding', icon: '🖐️', title: '5-4-3-2-1 Grounding',
      desc: 'An instant anxiety anchor that pulls your mind to the present.',
      color: '#f5576c',
      steps: [
        'Name 5 things you can SEE right now',
        'Name 4 things you can TOUCH — feel their texture',
        'Name 3 things you can HEAR in the room',
        'Name 2 things you can SMELL',
        'Name 1 thing you can TASTE',
        'Take one slow deep breath — you are safe.',
      ],
    },
    {
      id: 'cold', icon: '💧', title: 'Cold Water Reset',
      desc: 'Activates the dive reflex — slows heart rate within seconds.',
      color: '#4facfe',
      steps: [
        'Go to a sink or grab a cold bottle of water',
        'Splash cold water on your face 3 times',
        'Hold your wrists under cold water for 30 seconds',
        'Optional: Hold an ice cube for 30 seconds',
        'Notice how your body responds — the panic slows down',
        'Take 3 calm breaths before returning to your task',
      ],
    },
    {
      id: 'bodyscan', icon: '🧘', title: 'Quick Body Scan',
      desc: 'Release stored tension you didn\'t know you were holding.',
      color: '#f093fb',
      steps: [
        'Sit or lie down comfortably',
        'Close your eyes and take 2 slow breaths',
        'Start at your scalp — notice any tightness, let it go',
        'Move to your jaw, neck, and shoulders — relax them intentionally',
        'Continue down: chest, stomach, arms, hands',
        'Finish at your feet — wiggle your toes and breathe out fully',
      ],
    },
  ],
  medium: [
    {
      id: 'walk', icon: '🚶', title: '5-Minute Mindful Walk',
      desc: 'Physical movement clears mental fog and reduces cortisol.',
      color: '#43e97b',
      steps: [
        'Step outside or walk around your space',
        'Leave your phone behind or pocket it',
        'Walk at a comfortable pace — not rushed',
        'Notice the ground under your feet with each step',
        'Look up and around — observe your surroundings',
        'Return feeling refreshed after 5 minutes',
      ],
    },
    {
      id: 'journal', icon: '📓', title: 'Brain Dump Journal',
      desc: 'Offloading thoughts onto paper reduces mental load instantly.',
      color: '#fda085',
      steps: [
        'Open our Journal tab or grab any piece of paper',
        'Set a 3-minute timer',
        'Write EVERYTHING on your mind — no filter, no editing',
        'Don\'t re-read while writing — just pour it out',
        'When done, circle 1 thing you can actually act on today',
        'Let the rest go — it\'s on paper, not in your head',
      ],
    },
    {
      id: 'gratitude', icon: '💛', title: 'Gratitude Moment',
      desc: 'Shifts brain chemistry from threat-mode to reward-mode.',
      color: '#ffd700',
      steps: [
        'Take one slow breath to settle',
        'Think of 3 specific things you\'re grateful for RIGHT NOW',
        'Be specific: not "my family" but "my sister called me yesterday"',
        'For each one, let yourself actually FEEL it for 5 seconds',
        'Optional: say them out loud or write them down',
        'Notice the subtle shift in how your body feels',
      ],
    },
  ],
  low: [
    {
      id: 'smile', icon: '😊', title: 'Smile Meditation',
      desc: 'The physical act of smiling cues your brain to release dopamine.',
      color: '#43e97b',
      steps: [
        'Close your eyes and breathe naturally',
        'Gently bring a soft smile to your face',
        'Don\'t force it — imagine something or someone you love',
        'Hold the smile for 30 seconds while breathing slowly',
        'Notice the warmth it creates in your chest',
        'Carry this feeling into your next activity',
      ],
    },
    {
      id: 'stretch', icon: '🤸', title: 'Desk Stretch Routine',
      desc: 'Maintains calm and prevents tension from building back up.',
      color: '#38f9d7',
      steps: [
        'Neck roll: slowly roll your head in a circle 3 times each way',
        'Shoulder roll: 5 times forward, 5 times backward',
        'Chest opener: clasp hands behind back, squeeze shoulder blades',
        'Seated twist: one hand on opposite knee, look behind you',
        'Wrist circles: 10 circles each direction',
        'End with 3 deep belly breaths — you\'re done!',
      ],
    },
    {
      id: 'affirmation', icon: '✨', title: 'Positive Affirmation',
      desc: 'Reinforces your calm state and builds long-term resilience.',
      color: '#667eea',
      steps: [
        'Look at yourself in a mirror if possible',
        'Choose one: "I am calm", "I handle this", "I am enough"',
        'Say it slowly, 3 times, while looking yourself in the eye',
        'Breathe between each repetition',
        'Notice any resistance — that\'s okay, say it anyway',
        'Your mind learns what your mouth repeats',
      ],
    },
  ],
};

function getActivities(stressLevel) {
  if (stressLevel >= 65) return ACTIVITIES.high;
  if (stressLevel >= 35) return ACTIVITIES.medium;
  return ACTIVITIES.low;
}

export default function ActivityCards({ stressLevel = 50 }) {
  const [expanded, setExpanded] = useState(null);
  const [done, setDone] = useState({});
  const activities = getActivities(stressLevel);

  const toggle = (id) => setExpanded(expanded === id ? null : id);
  const markDone = (id, e) => {
    e.stopPropagation();
    setDone(d => ({ ...d, [id]: !d[id] }));
  };

  return (
    <div className="activity-section">
      <div className="activity-header">
        <h3>🏃 What to Do Next</h3>
        <p>Based on your stress level, try one of these activities:</p>
      </div>
      <div className="activity-cards-grid">
        {activities.map(act => (
          <div
            key={act.id}
            className={`activity-card ${done[act.id] ? 'done' : ''}`}
            style={{ '--ac': act.color }}
            onClick={() => toggle(act.id)}
          >
            <div className="ac-top">
              <div className="ac-icon">{act.icon}</div>
              <div className="ac-info">
                <h4>{act.title}</h4>
                <p>{act.desc}</p>
              </div>
              <div className="ac-controls">
                <button className={`done-btn ${done[act.id] ? 'checked' : ''}`} onClick={e => markDone(act.id, e)}>
                  {done[act.id] ? '✅' : '○'}
                </button>
                <span className="expand-arrow">{expanded === act.id ? '▲' : '▼'}</span>
              </div>
            </div>
            {expanded === act.id && (
              <div className="ac-steps">
                {act.steps.map((step, i) => (
                  <div key={i} className="ac-step">
                    <span className="step-num">{i + 1}</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
