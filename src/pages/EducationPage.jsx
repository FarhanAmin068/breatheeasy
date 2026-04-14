import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';

const SECTIONS = [
  {
    emoji: '🧠',
    title: 'What Is Stress?',
    color: '#667eea',
    content: `Stress is your body's natural response to any demand or threat. When you sense danger—real or imagined—the body's defenses kick into high gear in a rapid, automatic process known as the "fight-or-flight" reaction. While short-term stress can be helpful, chronic stress damages nearly every system in your body.`,
    facts: [
      '77% of people regularly experience physical symptoms caused by stress',
      'Chronic stress shrinks the prefrontal cortex over time',
      'Stress raises cortisol, which suppresses the immune system',
    ],
  },
  {
    emoji: '🫁',
    title: 'How Breathing Helps',
    color: '#4facfe',
    content: `Controlled breathing directly activates the parasympathetic nervous system — the "rest and digest" system. Slow, deep breaths send signals through the vagus nerve to your brain, triggering a cascade of calming effects including reduced heart rate, lower blood pressure, and decreased cortisol production.`,
    facts: [
      'Slow breathing reduces cortisol by up to 25% in 5 minutes',
      'Diaphragmatic breathing improves HRV (heart rate variability)',
      'Regular practice physically changes stress-response brain regions',
    ],
  },
  {
    emoji: '⬜',
    title: 'Box Breathing (4-4-4-4)',
    color: '#f093fb',
    content: `Used by Navy SEALs and athletes, Box Breathing creates a balanced, rhythmic breathing pattern. Each side of the "box" lasts 4 seconds: inhale, hold, exhale, hold. This technique is ideal for acute stress and improving focus before high-pressure situations.`,
    facts: [
      'Inhale 4s → Hold 4s → Exhale 4s → Hold 4s',
      'Best for: focus, pre-exam calm, workplace stress',
      'Difficulty: Beginner — safe for all ages',
    ],
  },
  {
    emoji: '🌙',
    title: '4-7-8 Breathing',
    color: '#43e97b',
    content: `Developed by Dr. Andrew Weil, 4-7-8 breathing acts as a natural tranquilizer for the nervous system. The extended 7-second hold allows oxygen to fully saturate the blood while the 8-second exhale activates the vagal response. Often called the "relaxing breath," it's especially effective for sleep.`,
    facts: [
      'Inhale 4s → Hold 7s → Exhale 8s',
      'Best for: sleep, anxiety attacks, acute panic',
      'Tip: Tongue tip on the ridge behind upper front teeth throughout',
    ],
  },
  {
    emoji: '🌊',
    title: 'Calm Breathing (4-6)',
    color: '#fda085',
    content: `Also known as paced breathing, Calm Breathing is the simplest evidence-based technique. A slightly longer exhale than inhale triggers the parasympathetic system. It's the most natural starting point for beginners and can be practiced anywhere without drawing attention.`,
    facts: [
      'Inhale 4s → Exhale 6s (no holds)',
      'Best for: everyday stress, beginners, public settings',
      'Even 3 minutes can measurably reduce anxiety',
    ],
  },
  {
    emoji: '💚',
    title: 'Resonant Breathing (5-5)',
    color: '#38f9d7',
    content: `Resonant breathing at around 5-6 breaths per minute creates a phenomenon called "resonance" — your heart rate oscillates in sync with your breath, maximizing heart rate variability (HRV). This is the gold standard for long-term stress management and emotional regulation.`,
    facts: [
      'Inhale 5s → Exhale 5s (approximately 6 breaths/min)',
      'Best for: long-term practice, anxiety disorders, athletes',
      'Measurably improves mood and emotional regulation within weeks',
    ],
  },
];

export default function EducationPage() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="edu-main">
        <div className="edu-hero">
          <h1>Why Breathe Intentionally?</h1>
          <p>Science-backed knowledge about stress, the nervous system, and how controlled breathing changes your brain and body.</p>
        </div>

        <div className="edu-sections">
          {SECTIONS.map((sec, i) => (
            <article key={i} className="edu-card" style={{ '--accent': sec.color }}>
              <div className="edu-card-header">
                <span className="edu-emoji">{sec.emoji}</span>
                <h2>{sec.title}</h2>
              </div>
              <p className="edu-body">{sec.content}</p>
              <div className="edu-facts">
                {sec.facts.map((f, j) => (
                  <div key={j} className="edu-fact">
                    <span className="fact-dot" style={{ background: sec.color }} />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="edu-cta">
          <h2>Ready to practice?</h2>
          <a href="/breathing" className="btn-primary">Start a Session →</a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
