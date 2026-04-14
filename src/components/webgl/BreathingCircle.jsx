import { useEffect, useRef } from 'react';
import { PHASE_COLORS } from '../../utils/breathingModes';

export default function BreathingCircle({ phase = 'inhale', progress = 0, stressLevel = 50 }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const stateRef = useRef({ phase, progress, stressLevel });

  useEffect(() => {
    stateRef.current = { phase, progress, stressLevel };
  }, [phase, progress, stressLevel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    let ripples = [];

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      const { phase: p, progress: pr } = stateRef.current;
      const baseRadius = Math.min(w, h) * 0.22;
      let scale = 1;

      if (p === 'inhale') scale = 0.7 + pr * 0.45;
      else if (p === 'exhale') scale = 1.15 - pr * 0.45;
      else if (p === 'hold1') scale = 1.15;
      else scale = 0.7;

      const radius = baseRadius * scale;
      const color = PHASE_COLORS[p] || '#667eea';

      // Ripple spawn on new cycle
      if (pr < 0.04 && p === 'inhale') {
        ripples.push({ r: radius, alpha: 0.6 });
      }
      ripples = ripples
        .map((rip) => ({ r: rip.r + 1.2, alpha: rip.alpha - 0.012 }))
        .filter((rip) => rip.alpha > 0);

      // Draw ripples
      ripples.forEach((rip) => {
        ctx.beginPath();
        ctx.arc(cx, cy, rip.r, 0, Math.PI * 2);
        ctx.strokeStyle = color + Math.floor(rip.alpha * 255).toString(16).padStart(2, '0');
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Outer glow
      const glow = ctx.createRadialGradient(cx, cy, radius * 0.5, cx, cy, radius * 1.8);
      glow.addColorStop(0, color + '33');
      glow.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      // Main circle gradient
      const grad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, 0, cx, cy, radius);
      grad.addColorStop(0, '#ffffff55');
      grad.addColorStop(0.4, color + 'cc');
      grad.addColorStop(1, color + '66');
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.8;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Progress arc
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 14, -Math.PI / 2, -Math.PI / 2 + pr * Math.PI * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.9;
      ctx.stroke();
      ctx.globalAlpha = 1;

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
