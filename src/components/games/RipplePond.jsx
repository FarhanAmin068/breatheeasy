import { useEffect, useRef, useState } from 'react';

const DURATION = 50; // seconds

export default function RipplePond({ onComplete }) {
  const canvasRef = useRef(null);
  const stateRef  = useRef({ ripples: [], timeLeft: DURATION, done: false });
  const rafRef    = useRef(null);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [done,     setDone]     = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Pre-generate lily pads
    const lilies = Array.from({ length: 6 }, () => ({
      x: 80 + Math.random() * (canvas.width - 160),
      y: 80 + Math.random() * (canvas.height - 160),
      r: 22 + Math.random() * 22,
      rot: Math.random() * Math.PI * 2,
      hue: 120 + Math.random() * 40,
    }));

    // Ambient bubbles
    const bubbles = Array.from({ length: 12 }, () => ({
      x: Math.random() * canvas.width,
      y: canvas.height + Math.random() * 60,
      r: 1 + Math.random() * 2.5,
      speed: 0.2 + Math.random() * 0.4,
      alpha: 0.1 + Math.random() * 0.2,
    }));

    let lastSec = Date.now();
    let t = 0;

    const tick = () => {
      if (stateRef.current.done) return;
      t++;
      const { width: W, height: H } = canvas;
      const st = stateRef.current;

      // Timer
      const now = Date.now();
      if (now - lastSec >= 1000) {
        st.timeLeft = Math.max(0, st.timeLeft - 1);
        setTimeLeft(st.timeLeft);
        lastSec = now;
        if (st.timeLeft <= 0) { st.done = true; setTimeout(() => setDone(true), 400); return; }
      }

      // ── Water background ──
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#071828');
      bg.addColorStop(0.5, '#081e30');
      bg.addColorStop(1, '#060f1e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle shimmer lines
      for (let i = 0; i < 8; i++) {
        const y = ((t * 0.18 + i * H / 8) % H);
        const a = 0.015 + 0.01 * Math.sin(t * 0.02 + i);
        ctx.strokeStyle = `rgba(79,172,254,${a})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= W; x += 6) {
          ctx.lineTo(x, y + Math.sin(x * 0.04 + t * 0.04 + i) * 2.5);
        }
        ctx.stroke();
      }

      // ── Lily pads ──
      lilies.forEach(lp => {
        ctx.save();
        ctx.translate(lp.x, lp.y);
        ctx.rotate(lp.rot + Math.sin(t * 0.008) * 0.04);

        // Pad
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, lp.r, 0.3, Math.PI * 2 - 0.3);
        ctx.closePath();
        const padGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, lp.r);
        padGrad.addColorStop(0, `hsla(${lp.hue},55%,28%,0.9)`);
        padGrad.addColorStop(1, `hsla(${lp.hue},45%,18%,0.85)`);
        ctx.fillStyle = padGrad;
        ctx.fill();
        ctx.strokeStyle = `hsla(${lp.hue},50%,35%,0.5)`;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Lotus (simple star)
        const petals = 6;
        ctx.fillStyle = `hsla(${lp.hue - 20},60%,75%,0.7)`;
        for (let i = 0; i < petals; i++) {
          const a = (i / petals) * Math.PI * 2;
          const px = Math.cos(a) * lp.r * 0.45;
          const py = Math.sin(a) * lp.r * 0.45;
          ctx.beginPath();
          ctx.ellipse(px * 0.6, py * 0.6, lp.r * 0.22, lp.r * 0.12, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // ── Ambient bubbles ──
      bubbles.forEach(b => {
        b.y -= b.speed;
        b.x += Math.sin(t * 0.02 + b.r) * 0.2;
        if (b.y < -10) { b.y = H + 5; b.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(150,220,255,${b.alpha})`;
        ctx.lineWidth = 0.8; ctx.stroke();
      });

      // ── Ripples ──
      st.ripples = st.ripples.filter(rp => rp.rings.some(r => r.alpha > 0.005));
      st.ripples.forEach(rp => {
        rp.rings.forEach(ring => {
          if (ring.alpha <= 0.005) return;
          ring.radius += ring.speed;
          ring.alpha  -= ring.decay;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, ring.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${rp.hue},80%,75%,${Math.max(0, ring.alpha)})`;
          ctx.lineWidth = ring.width * (ring.alpha / ring.startAlpha);
          ctx.stroke();
        });
      });

      // ── HUD ──
      const pct = st.timeLeft / DURATION;
      const timerColor = pct > 0.5 ? '#43e97b' : pct > 0.25 ? '#fda085' : '#f5576c';
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath(); ctx.roundRect(12, 10, 110, 38, 10); ctx.fill();
      ctx.fillStyle = timerColor;
      ctx.font = 'bold 15px Inter,sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`⏱ ${st.timeLeft}s`, 22, 34);

      // Hint
      if (stateRef.current.ripples.length === 0 && t < 120) {
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.font = '13px Inter,sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Click anywhere to create ripples 🌊', W / 2, H - 28);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    const handleClick = e => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hue = 180 + (x / canvas.width) * 80; // 180-260 range
      stateRef.current.ripples.push({
        x, y, hue,
        rings: [
          { radius: 2, speed: 2.2, alpha: 0.75, startAlpha: 0.75, decay: 0.008, width: 2.0 },
          { radius: 1, speed: 1.5, alpha: 0.55, startAlpha: 0.55, decay: 0.007, width: 1.5 },
          { radius: 0, speed: 0.9, alpha: 0.35, startAlpha: 0.35, decay: 0.006, width: 1.0 },
        ],
      });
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
          <h2>🌊 Ripple Pond</h2>
          <p>Click the water — let the ripples carry your thoughts away</p>
        </div>
        <span className="game-goal-badge">{timeLeft}s remaining</span>
      </div>
      <canvas ref={canvasRef} className="game-canvas" style={{ cursor: 'pointer' }} />
      {done && (
        <div className="game-done-overlay">
          <div className="gdo-card">
            <div className="gdo-icon">🌊</div>
            <h3>Pure Calm Achieved</h3>
            <p>Like ripples on still water, your thoughts settled. You are present.</p>
            <button className="btn-primary" onClick={onComplete}>Continue →</button>
          </div>
        </div>
      )}
    </div>
  );
}
