import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

function AnimatedBackground() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let t = 0;
    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1 + Math.random() * 2,
      speed: 0.2 + Math.random() * 0.4,
      hue: 220 + Math.random() * 80,
      alpha: 0.15 + Math.random() * 0.35,
    }));

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y -= p.speed;
        p.x += Math.sin(t * 0.01 + p.hue) * 0.3;
        if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `hsla(${p.hue},80%,70%,${p.alpha})`);
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      });
      t++;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />;
}

const FEATURES = [
  {
    icon: '🌐', title: '3D Sphere Breathing',
    desc: 'A Three.js WebGL sphere expands and contracts like lungs, rendered with shader materials and 3-point lighting.',
    badge: 'WebGL / Three.js',
  },
  {
    icon: '⭕', title: 'Expanding Circle',
    desc: 'Canvas 2D scaling transformations animate a glowing circle with ripple effects tied to your breathing phase.',
    badge: 'Canvas 2D',
  },
  {
    icon: '〰️', title: 'Sine Wave Animation',
    desc: 'A sinusoidal wave whose amplitude and frequency shift in real-time to guide your inhale and exhale rhythm.',
    badge: 'Canvas 2D',
  },
  {
    icon: '✨', title: 'Particle System',
    desc: '120 floating particles whose speed and turbulence react to your current stress level for a calming atmosphere.',
    badge: 'Canvas 2D',
  },
  {
    icon: '📊', title: 'Live Stress Meter',
    desc: 'An arc gauge that drops in real-time as you complete breathing cycles, showing your stress reduction.',
    badge: 'Real-time',
  },
  {
    icon: '📝', title: 'Stress Quiz',
    desc: 'A 7-question assessment that calculates your stress score and recommends the ideal breathing mode for you.',
    badge: 'Personalized',
  },
];

const MODES = [
  { icon: '⬜', name: 'Box Breathing',    pattern: '4 · 4 · 4 · 4', color: '#667eea' },
  { icon: '🌙', name: '4-7-8 Breathing',  pattern: '4 · 7 · 8',     color: '#4facfe' },
  { icon: '🌊', name: 'Calm Breathing',   pattern: '4 · 6',          color: '#f093fb' },
  { icon: '💚', name: 'Resonant Breathing', pattern: '5 · 5',        color: '#43e97b' },
];

const STATS = [
  { val: '4+', label: 'Breathing Modes' },
  { val: '6',  label: 'CG Visualizations' },
  { val: '7',  label: 'Quiz Questions' },
  { val: '24/7', label: 'Access Anytime' },
];

export default function LandingPage() {
  return (
    <div className="landing-root">
      <AnimatedBackground />

      {/* Orb glows */}
      <div className="landing-orbs">
        <div className="l-orb l-orb1" />
        <div className="l-orb l-orb2" />
        <div className="l-orb l-orb3" />
      </div>

      {/* Navbar */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="nav-brand">
            <span className="nav-logo">🌬️</span>
            <span>BreatheEasy</span>
          </div>
          <div className="landing-nav-links">
            <a href="#features" className="landing-nav-link">Features</a>
            <a href="#modes" className="landing-nav-link">Modes</a>
            <a href="#about" className="landing-nav-link">About</a>
          </div>
          <div className="landing-nav-actions">
            <Link to="/login" className="landing-nav-login">Sign In</Link>
            <Link to="/register" className="landing-btn-cta">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <h1 className="hero-title">
          Breathe.<br />
          <span className="hero-gradient">Relax.</span><br />
          Thrive.
        </h1>
        <p className="hero-sub">
          An interactive stress-relief system powered by real-time WebGL visualizations,
          guided breathing exercises, and science-backed techniques.
        </p>
        <div className="hero-actions">
          <Link to="/register" className="hero-btn-primary">Start Your Journey →</Link>
          <a href="#features" className="hero-btn-ghost">See Features ↓</a>
        </div>

        {/* Stats row */}
        <div className="hero-stats">
          {STATS.map((s, i) => (
            <div key={i} className="hero-stat">
              <div className="hero-stat-val">{s.val}</div>
              <div className="hero-stat-lbl">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="landing-section">
        <div className="section-header">
          <h2>OpenGL-Based Visualizations</h2>
          <p>Every visual element is rendered frame-by-frame using Canvas 2D or WebGL — no libraries for the animations themselves.</p>
        </div>
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-card">
              <div className="feature-top">
                <span className="feature-icon">{f.icon}</span>
                <span className="feature-badge">{f.badge}</span>
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Breathing Modes */}
      <section id="modes" className="landing-section">
        <div className="section-header">
          <h2>4 Science-Backed Breathing Modes</h2>
          <p>Each mode follows a clinically researched breathing pattern for different stress scenarios.</p>
        </div>
        <div className="modes-row">
          {MODES.map((m, i) => (
            <div key={i} className="mode-pill" style={{ '--mc': m.color }}>
              <span className="mp-icon">{m.icon}</span>
              <div className="mp-info">
                <strong>{m.name}</strong>
                <span>{m.pattern} seconds</span>
              </div>
              <div className="mp-dot" />
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="landing-cta">
        <h2>Ready to reduce your stress?</h2>
        <p>Join now and start your first guided breathing session in seconds.</p>
        <div className="cta-actions">
          <Link to="/register" className="hero-btn-primary">Create Free Account</Link>
          <Link to="/login"    className="hero-btn-ghost">Sign In</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="lf-brand">
          <span>🌬️</span> BreatheEasy
        </div>
        <p>© 2026 BreatheEasy · OpenGL-Based Interactive Stress Management System · Computer Graphics Project</p>
      </footer>
    </div>
  );
}
