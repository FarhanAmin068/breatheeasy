import { useEffect, useRef } from 'react';
import { PHASE_COLORS } from '../../utils/breathingModes';

export default function WaveAnimation({ phase = 'inhale', progress = 0 }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const stateRef = useRef({ phase, progress, time: 0 });

  useEffect(() => {
    stateRef.current.phase = phase;
    stateRef.current.progress = progress;
  }, [phase, progress]);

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

    let t = 0;

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      const { phase: p, progress: pr } = stateRef.current;
      const color = PHASE_COLORS[p] || '#667eea';

      // Amplitude: grows on inhale, shrinks on exhale
      let amplitude;
      if (p === 'inhale') amplitude = 20 + pr * 40;
      else if (p === 'exhale') amplitude = 60 - pr * 40;
      else amplitude = p === 'hold1' ? 60 : 20;

      const freq = p === 'exhale' ? 0.008 : 0.012;
      const speed = p === 'inhale' ? 0.04 : p === 'exhale' ? 0.025 : 0.015;

      // Draw 3 layered waves
      [0, 1, 2].forEach((layer) => {
        ctx.beginPath();
        const layerOffset = (layer * Math.PI * 2) / 3;
        const alpha = 0.6 - layer * 0.15;
        const yBase = h * (0.35 + layer * 0.12);

        for (let x = 0; x <= w; x += 2) {
          const y = yBase + Math.sin(x * freq + t * speed + layerOffset) * amplitude
            + Math.sin(x * freq * 0.5 + t * speed * 0.7) * (amplitude * 0.4);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, color + Math.floor(alpha * 255).toString(16).padStart(2, '0'));
        grad.addColorStop(1, color + '11');
        ctx.fillStyle = grad;
        ctx.fill();
      });

      // Top wave line (bright)
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const y = h * 0.35 + Math.sin(x * freq + t * speed) * amplitude
          + Math.sin(x * freq * 0.5 + t * speed * 0.7) * (amplitude * 0.4);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.9;
      ctx.stroke();
      ctx.globalAlpha = 1;

      t++;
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
