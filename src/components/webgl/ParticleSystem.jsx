import { useEffect, useRef } from 'react';

const PARTICLE_COUNT = 120;

function createParticle(w, h) {
  return {
    x: Math.random() * w,
    y: Math.random() * h + h,
    r: 1 + Math.random() * 3,
    speed: 0.3 + Math.random() * 0.8,
    drift: (Math.random() - 0.5) * 0.4,
    alpha: 0.2 + Math.random() * 0.6,
    hue: 200 + Math.random() * 160,
  };
}

export default function ParticleSystem({ stressLevel = 50, phase = 'inhale' }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const stateRef = useRef({ stressLevel, phase });

  useEffect(() => {
    stateRef.current = { stressLevel, phase };
  }, [stressLevel, phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let particles = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      particles = Array.from({ length: PARTICLE_COUNT }, () =>
        createParticle(canvas.offsetWidth, canvas.offsetHeight)
      );
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      const { stressLevel: sl, phase: p } = stateRef.current;
      // Higher stress = faster, more chaotic particles
      const speedMult = 0.5 + (sl / 100) * 1.2;
      const turbulence = (sl / 100) * 0.8;

      particles.forEach((pt) => {
        // Update
        pt.y -= pt.speed * speedMult;
        pt.x += pt.drift + (Math.random() - 0.5) * turbulence;
        pt.alpha -= 0.002;

        if (pt.y < -10 || pt.alpha <= 0) {
          Object.assign(pt, createParticle(w, h));
        }

        // Draw glow
        const grd = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r * 3);
        grd.addColorStop(0, `hsla(${pt.hue}, 80%, 70%, ${pt.alpha})`);
        grd.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // Draw core
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${pt.hue}, 90%, 80%, ${pt.alpha + 0.2})`;
        ctx.fill();
      });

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
