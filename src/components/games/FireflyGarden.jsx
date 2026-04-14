import { useEffect, useRef, useState } from 'react';

const TOTAL = 20;

function makeFirefly(w, h) {
  return {
    x: 60 + Math.random() * (w - 120),
    y: 40  + Math.random() * (h * 0.72),
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6,
    tx: 60 + Math.random() * (w - 120), // target x
    ty: 40 + Math.random() * (h * 0.72), // target y
    hue: 50 + Math.random() * 40,       // yellow-green
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: 0.03 + Math.random() * 0.03,
    r: 3 + Math.random() * 2,
    caught: false,
    fadeOut: 0,
  };
}

export default function FireflyGarden({ onComplete }) {
  const canvasRef = useRef(null);
  const stateRef  = useRef({ flies: [], score: 0, mouse: { x: -999, y: -999 }, done: false });
  const rafRef    = useRef(null);
  const [score, setScore] = useState(0);
  const [done,  setDone]  = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      stateRef.current.flies = Array.from({ length: TOTAL }, () =>
        makeFirefly(canvas.width, canvas.height)
      );
    };
    resize();
    window.addEventListener('resize', resize);

    // Pre-generate stars
    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random(), y: Math.random() * 0.65,
      r: 0.4 + Math.random() * 1.2,
      a: 0.3 + Math.random() * 0.6,
      twinkle: Math.random() * Math.PI * 2,
    }));

    let t = 0;

    const drawBackground = (W, H) => {
      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0,   '#020509');
      sky.addColorStop(0.6, '#050c14');
      sky.addColorStop(0.78,'#07150e');
      sky.addColorStop(1,   '#040c07');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Stars
      stars.forEach(s => {
        s.twinkle += 0.025;
        const a = s.a * (0.6 + 0.4 * Math.sin(s.twinkle));
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,220,${a})`;
        ctx.fill();
      });

      // Moon
      ctx.beginPath();
      ctx.arc(W * 0.85, H * 0.08, 28, 0, Math.PI * 2);
      const moonGrad = ctx.createRadialGradient(W*0.85-6, H*0.08-6, 0, W*0.85, H*0.08, 28);
      moonGrad.addColorStop(0, 'rgba(255,252,210,0.95)');
      moonGrad.addColorStop(0.7,'rgba(255,245,180,0.7)');
      moonGrad.addColorStop(1, 'rgba(255,240,160,0)');
      ctx.fillStyle = moonGrad; ctx.fill();
      // moon shadow
      ctx.beginPath(); ctx.arc(W*0.85+10, H*0.08-4, 24, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(2,5,9,0.92)'; ctx.fill();

      // Moonlight glow
      const mlGlow = ctx.createRadialGradient(W*0.85, H*0.08, 0, W*0.85, H*0.08, 120);
      mlGlow.addColorStop(0, 'rgba(255,245,180,0.04)');
      mlGlow.addColorStop(1, 'rgba(255,245,180,0)');
      ctx.fillStyle = mlGlow;
      ctx.fillRect(W*0.6, 0, W*0.4, H*0.3);

      // Silhouette trees (left)
      ctx.fillStyle = '#020805';
      ctx.beginPath();
      ctx.moveTo(-10, H);
      ctx.lineTo(-10, H * 0.55);
      ctx.quadraticCurveTo(10, H * 0.25, 35, H * 0.55);
      ctx.quadraticCurveTo(25, H * 0.35, 55, H * 0.58);
      ctx.quadraticCurveTo(40, H * 0.42, 70, H * 0.6);
      ctx.lineTo(70, H);
      ctx.fill();

      // Silhouette trees (right)
      ctx.beginPath();
      ctx.moveTo(W + 10, H);
      ctx.lineTo(W + 10, H * 0.55);
      ctx.quadraticCurveTo(W - 10, H * 0.22, W - 38, H * 0.52);
      ctx.quadraticCurveTo(W - 25, H * 0.38, W - 62, H * 0.56);
      ctx.lineTo(W - 62, H);
      ctx.fill();

      // Ground / grass hills
      ctx.fillStyle = '#030e06';
      ctx.beginPath();
      ctx.moveTo(-10, H);
      ctx.bezierCurveTo(W * 0.1, H * 0.8, W * 0.3, H * 0.75, W * 0.5, H * 0.78);
      ctx.bezierCurveTo(W * 0.7, H * 0.81, W * 0.85, H * 0.76, W + 10, H * 0.82);
      ctx.lineTo(W + 10, H);
      ctx.fill();

      // Second grass layer
      ctx.fillStyle = '#020c05';
      ctx.beginPath();
      ctx.moveTo(-10, H);
      ctx.bezierCurveTo(W * 0.15, H * 0.88, W * 0.4, H * 0.84, W * 0.6, H * 0.87);
      ctx.bezierCurveTo(W * 0.75, H * 0.89, W * 0.9, H * 0.85, W + 10, H * 0.88);
      ctx.lineTo(W + 10, H);
      ctx.fill();
    };

    const tick = () => {
      if (stateRef.current.done) return;
      t++;
      const { width: W, height: H } = canvas;
      const st = stateRef.current;
      const { x: mx, y: my } = st.mouse;

      drawBackground(W, H);

      // ── Fireflies ──
      st.flies.forEach(f => {
        if (f.caught) {
          // caught: fade out sparkle
          f.fadeOut = Math.min(1, f.fadeOut + 0.05);
          if (f.fadeOut < 1) {
            const a = 1 - f.fadeOut;
            ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 + f.fadeOut * 2), 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${f.hue},90%,80%,${a * 0.6})`; ctx.fill();
          }
          return;
        }

        f.pulse += f.pulseSpeed;
        const brightness = 0.5 + 0.5 * Math.sin(f.pulse);
        const glowR = f.r * (2.5 + brightness * 3);

        // Mouse attraction
        const dx = mx - f.x, dy = my - f.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130 && dist > 1) {
          f.vx += (dx / dist) * 0.055;
          f.vy += (dy / dist) * 0.055;
        }

        // Wander toward target
        const tdx = f.tx - f.x, tdy = f.ty - f.y;
        const tdist = Math.sqrt(tdx*tdx + tdy*tdy);
        if (tdist < 20) {
          f.tx = 80 + Math.random() * (W - 160);
          f.ty = 40 + Math.random() * (H * 0.68);
        }
        f.vx += (tdx / Math.max(tdist,1)) * 0.012;
        f.vy += (tdy / Math.max(tdist,1)) * 0.012;

        // Damp & cap speed
        f.vx *= 0.96; f.vy *= 0.96;
        const spd = Math.sqrt(f.vx*f.vx + f.vy*f.vy);
        if (spd > 2.2) { f.vx = f.vx/spd*2.2; f.vy = f.vy/spd*2.2; }

        f.x += f.vx; f.y += f.vy;
        f.x = Math.max(20, Math.min(W - 20, f.x));
        f.y = Math.max(20, Math.min(H * 0.75, f.y));

        // Outer ambient glow
        const outerGlow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, glowR * 1.8);
        outerGlow.addColorStop(0, `hsla(${f.hue},90%,70%,${0.04 * brightness})`);
        outerGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath(); ctx.arc(f.x, f.y, glowR * 1.8, 0, Math.PI*2);
        ctx.fillStyle = outerGlow; ctx.fill();

        // Core glow
        const coreGlow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, glowR);
        coreGlow.addColorStop(0, `hsla(${f.hue},100%,90%,${0.85 * brightness})`);
        coreGlow.addColorStop(0.4, `hsla(${f.hue},90%,70%,${0.5 * brightness})`);
        coreGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath(); ctx.arc(f.x, f.y, glowR, 0, Math.PI*2);
        ctx.fillStyle = coreGlow; ctx.fill();

        // Bright core dot
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.8 + brightness * 0.4), 0, Math.PI*2);
        ctx.fillStyle = `hsla(${f.hue},100%,95%,${0.9 * brightness + 0.1})`;
        ctx.fill();

        // Cursor proximity ring
        if (dist < 80) {
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r + 8, 0, Math.PI*2);
          ctx.strokeStyle = `hsla(${f.hue},80%,70%,${(1 - dist/80) * 0.4})`;
          ctx.lineWidth = 1; ctx.stroke();
        }
      });

      // ── HUD ──
      const pct = st.score / TOTAL;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath(); ctx.roundRect(10, 10, 150, 42, 10); ctx.fill();
      ctx.fillStyle = 'rgba(255,245,150,0.85)';
      ctx.font = 'bold 14px Inter,sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`✨ ${st.score} / ${TOTAL} caught`, 20, 36);
      // mini bar
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath(); ctx.roundRect(14, 56, 138, 4, 2); ctx.fill();
      ctx.fillStyle = '#fadb5f';
      ctx.beginPath(); ctx.roundRect(14, 56, 138 * pct, 4, 2); ctx.fill();

      // Hint
      if (st.score === 0 && t < 100) {
        ctx.fillStyle = 'rgba(255,245,150,0.3)';
        ctx.font = '12px Inter,sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Move near fireflies to attract them, click to catch ✨', W/2, H - 25);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    const handleMouseMove = e => {
      const rect = canvas.getBoundingClientRect();
      stateRef.current.mouse = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const handleClick = e => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const st = stateRef.current;
      if (st.done) return;
      for (const f of st.flies) {
        if (f.caught) continue;
        const dx = mx - f.x, dy = my - f.y;
        if (dx*dx + dy*dy < 38*38) {
          f.caught = true; f.fadeOut = 0;
          st.score++;
          setScore(st.score);
          if (st.score >= TOTAL) {
            st.done = true;
            setTimeout(() => setDone(true), 700);
          }
          break;
        }
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleClick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="game-container">
      <div className="game-info-bar firefly-bar">
        <div>
          <h2>✨ Firefly Garden</h2>
          <p>Move close to attract fireflies, then click to catch them</p>
        </div>
        <span className="game-goal-badge gold">{TOTAL - score} left to catch</span>
      </div>
      <canvas ref={canvasRef} className="game-canvas" style={{ cursor: 'none' }} />
      {done && (
        <div className="game-done-overlay">
          <div className="gdo-card">
            <div className="gdo-icon">🌟</div>
            <h3>Garden Complete!</h3>
            <p>You collected every light in the garden. This is what calm feels like.</p>
            <button className="btn-primary" onClick={onComplete}>Continue →</button>
          </div>
        </div>
      )}
    </div>
  );
}
