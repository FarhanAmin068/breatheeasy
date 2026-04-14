import { useEffect, useRef } from 'react';

export default function StressMeter({ stressLevel = 75, cycleCount = 0, elapsed = 0 }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ stressLevel, cycleCount, elapsed });

  useEffect(() => {
    stateRef.current = { stressLevel, cycleCount, elapsed };
  }, [stressLevel, cycleCount, elapsed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animT = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      const { stressLevel: sl } = stateRef.current;

      // Background arc track
      const cx = w / 2;
      const cy = h * 0.58;
      const r = Math.min(w, h) * 0.36;
      const startAngle = Math.PI * 0.75;
      const endAngle = Math.PI * 2.25;

      // Track
      ctx.beginPath();
      ctx.arc(cx, cy, r, startAngle, endAngle);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Stress arc color: red → yellow → green
      const stressFrac = sl / 100;
      const hue = (1 - stressFrac) * 120; // 0=red,120=green
      const arcEnd = startAngle + stressFrac * (endAngle - startAngle);

      const grad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
      grad.addColorStop(0, `hsl(${hue + 40}, 90%, 60%)`);
      grad.addColorStop(1, `hsl(${hue}, 90%, 50%)`);

      ctx.beginPath();
      ctx.arc(cx, cy, r, startAngle, arcEnd);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Pulsing dot at arc tip
      const dotAngle = arcEnd;
      const dotX = cx + Math.cos(dotAngle) * r;
      const dotY = cy + Math.sin(dotAngle) * r;
      const pulse = 1 + Math.sin(animT * 0.08) * 0.3;

      ctx.beginPath();
      ctx.arc(dotX, dotY, 8 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${hue}, 90%, 65%)`;
      ctx.shadowColor = `hsl(${hue}, 90%, 65%)`;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Center text
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.floor(r * 0.55)}px Inter, sans-serif`;
      ctx.fillText(`${Math.round(sl)}`, cx, cy + r * 0.18);

      ctx.font = `${Math.floor(r * 0.22)}px Inter, sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText('Stress Level', cx, cy + r * 0.44);

      // Tick marks
      for (let i = 0; i <= 10; i++) {
        const angle = startAngle + (i / 10) * (endAngle - startAngle);
        const inner = r - 22;
        const outer = r - 10;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = i % 5 === 0 ? 2.5 : 1;
        ctx.stroke();
      }

      animT++;
      requestAnimationFrame(draw);
    };

    const raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <canvas ref={canvasRef} style={{ width: '100%', flex: 1, display: 'block' }} />
      <div style={{ display: 'flex', gap: '24px', padding: '0 16px 8px', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '1.4rem' }}>{cycleCount}</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.72rem' }}>Cycles</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '1.4rem' }}>{formatTime(elapsed)}</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.72rem' }}>Duration</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#43e97b', fontWeight: 700, fontSize: '1.4rem' }}>-{Math.max(0, 75 - Math.round(stressLevel))}%</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.72rem' }}>Reduced</div>
        </div>
      </div>
    </div>
  );
}
