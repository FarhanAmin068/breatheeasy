import { useEffect, useRef, useState } from 'react';

const COLORS = [
  { h: 190, s: 80, l: 65 },
  { h: 260, s: 70, l: 70 },
  { h: 220, s: 75, l: 65 },
  { h: 160, s: 60, l: 60 },
  { h: 300, s: 60, l: 70 },
];

function makeBubble(w, h, scatter = false) {
  const c = COLORS[Math.floor(Math.random() * COLORS.length)];
  return {
    x: 60 + Math.random() * (w - 120),
    y: scatter ? Math.random() * h : h + 50 + Math.random() * 200,
    vx: (Math.random() - 0.5) * 0.4,
    vy: -(0.5 + Math.random() * 0.9),
    r: 22 + Math.random() * 30,
    color: c,
    phase: Math.random() * Math.PI * 2,
    wobble: 0.3 + Math.random() * 0.5,
    alive: true,
  };
}

const GOAL = 15;

export default function BubblePop({ onComplete }) {
  const canvasRef = useRef(null);
  const stateRef  = useRef({ bubbles: [], particles: [], score: 0, done: false });
  const rafRef    = useRef(null);
  const [score, setScore] = useState(0);
  const [done,  setDone]  = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      stateRef.current.bubbles = Array.from({ length: 13 }, (_, i) =>
        makeBubble(canvas.width, canvas.height, i < 8)
      );
    };
    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    const tick = () => {
      if (stateRef.current.done) return;
      t++;
      const { width: W, height: H } = canvas;
      const st = stateRef.current;

      // ── Background ──
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#06081a');
      bg.addColorStop(1, '#0a1428');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // ── Hint ──
      if (st.score < 3) {
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.font = '13px Inter,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Click bubbles to pop them 💥', W / 2, 28);
      }

      // ── Bubbles ──
      st.bubbles.forEach(b => {
        if (!b.alive) return;
        b.phase += 0.028;
        b.x += b.vx + Math.sin(b.phase * b.wobble) * 0.45;
        b.y += b.vy;
        if (b.y < -b.r - 10) Object.assign(b, makeBubble(W, H));

        const { h, s, l } = b.color;

        // outer glow
        const glow = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 1.5);
        glow.addColorStop(0, `hsla(${h},${s}%,${l}%,0.1)`);
        glow.addColorStop(1, `hsla(${h},${s}%,${l}%,0)`);
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = glow; ctx.fill();

        // glass body
        const body = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 0, b.x, b.y, b.r);
        body.addColorStop(0, `hsla(${h},${s}%,92%,0.12)`);
        body.addColorStop(0.5, `hsla(${h},${s}%,${l}%,0.1)`);
        body.addColorStop(1, `hsla(${h},${s}%,${l}%,0.38)`);
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = body; ctx.fill();

        // edge
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${h},${s}%,${l + 15}%,0.65)`;
        ctx.lineWidth = 1.5; ctx.stroke();

        // highlight
        const hl = ctx.createRadialGradient(b.x - b.r * 0.32, b.y - b.r * 0.38, 0, b.x - b.r * 0.2, b.y - b.r * 0.28, b.r * 0.42);
        hl.addColorStop(0, 'rgba(255,255,255,0.55)');
        hl.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.beginPath(); ctx.arc(b.x - b.r * 0.2, b.y - b.r * 0.32, b.r * 0.38, 0, Math.PI * 2);
        ctx.fillStyle = hl; ctx.fill();
      });

      // ── Particles ──
      st.particles = st.particles.filter(p => p.life > 0);
      st.particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        p.vy += 0.05;
        p.life -= 2.8;
        p.r = Math.max(0, p.r - 0.12);
        const a = Math.min(1, p.life / 80);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue},80%,75%,${a})`; ctx.fill();
      });

      // ── HUD ──
      const pct = Math.min(1, st.score / GOAL);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.roundRect(W - 140, 10, 130, 36, 10); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = 'bold 14px Inter,sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(`💥 ${st.score} / ${GOAL}`, W - 18, 33);

      // progress bar
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath(); ctx.roundRect(W - 138, 50, 126, 5, 3); ctx.fill();
      const barGrad = ctx.createLinearGradient(W - 138, 0, W - 12, 0);
      barGrad.addColorStop(0, '#4facfe'); barGrad.addColorStop(1, '#f093fb');
      ctx.fillStyle = barGrad;
      ctx.beginPath(); ctx.roundRect(W - 138, 50, 126 * pct, 5, 3); ctx.fill();

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    const handleClick = e => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const st = stateRef.current;
      if (st.done) return;

      for (const b of st.bubbles) {
        if (!b.alive) continue;
        const dx = mx - b.x, dy = my - b.y;
        if (dx * dx + dy * dy < b.r * b.r) {
          b.alive = false;
          for (let j = 0; j < 14; j++) {
            const angle = (j / 14) * Math.PI * 2;
            const spd = 1.8 + Math.random() * 3.2;
            st.particles.push({
              x: b.x, y: b.y,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd - 1.2,
              r: 3 + Math.random() * 5,
              hue: b.color.h, life: 85 + Math.random() * 35,
            });
          }
          setTimeout(() => {
            Object.assign(b, makeBubble(canvas.width, canvas.height));
            b.alive = true;
          }, 900);
          st.score++;
          setScore(st.score);
          if (st.score >= GOAL) { st.done = true; setTimeout(() => setDone(true), 700); }
          break;
        }
      }
    };

    canvas.addEventListener('click', handleClick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener('click', handleClick);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="game-container">
      <div className="game-info-bar">
        <div>
          <h2>🫧 Bubble Pop</h2>
          <p>Click every bubble to release pent-up tension</p>
        </div>
        <span className="game-goal-badge">{Math.max(0, GOAL - score)} to go</span>
      </div>
      <canvas ref={canvasRef} className="game-canvas" style={{ cursor: 'crosshair' }} />
      {done && (
        <div className="game-done-overlay">
          <div className="gdo-card">
            <div className="gdo-icon">🎉</div>
            <h3>Tension Released!</h3>
            <p>You popped {GOAL} bubbles. Your hands and mind are lighter now.</p>
            <button className="btn-primary" onClick={onComplete}>Continue →</button>
          </div>
        </div>
      )}
    </div>
  );
}
