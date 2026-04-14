import { useEffect } from 'react';
import BubblePop      from './BubblePop';
import RipplePond     from './RipplePond';
import FireflyGarden  from './FireflyGarden';

function getGame(stressLevel) {
  if (stressLevel >= 60) return { Game: BubblePop,     label: '🫧 Bubble Pop',      color: '#4facfe' };
  if (stressLevel >= 35) return { Game: RipplePond,    label: '🌊 Ripple Pond',      color: '#38f9d7' };
  return                        { Game: FireflyGarden,  label: '✨ Firefly Garden',   color: '#fadb5f' };
}

export default function GameModal({ stressLevel = 50, onClose }) {
  const { Game, label, color } = getGame(stressLevel);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="game-modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="game-modal">
        <div className="gm-topbar">
          <span className="gm-title" style={{ color }}>{label}</span>
          <button className="gm-close" onClick={onClose} title="Close (Esc)">✕</button>
        </div>
        <div className="gm-body">
          <Game onComplete={onClose} stressLevel={stressLevel} />
        </div>
      </div>
    </div>
  );
}
