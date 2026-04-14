import { useState, useRef, useCallback, useEffect } from 'react';

const SOUNDS = [
  { id: 'rain',     label: 'Soft Rain',    icon: '🌧️', desc: '~150Hz filtered' },
  { id: 'bowl',     label: 'Tibetan Bowl', icon: '🔔', desc: '174Hz healing' },
  { id: 'alpha',    label: 'Alpha Waves',  icon: '🧠', desc: '10Hz binaural' },
  { id: 'hz528',    label: '528Hz Tone',   icon: '✨', desc: 'Solfeggio love' },
  { id: 'earth',    label: 'Earth Tone',   icon: '🌍', desc: '136.1Hz Om' },
];

/* ── Sound generators ── */

function makeGentleRain(ctx, gainNode) {
  // Brown noise with a single 350Hz low-pass — soft but audible
  const bufSize = 3 * ctx.sampleRate;
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufSize; i++) {
    const w   = Math.random() * 2 - 1;
    data[i]   = (lastOut + 0.02 * w) / 1.02;
    lastOut   = data[i];
    data[i]  *= 4.0; // higher amplitude so it's heard after filtering
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 350; // raised from 150 — still soft but audible
  filter.Q.value = 0.7;

  src.connect(filter);
  filter.connect(gainNode);
  src.start();
  return { nodes: [src], stop: () => { try { src.stop(); } catch {} } };
}

function makeTibetanBowl(ctx, gainNode) {
  // 174Hz fundamental + harmonics with slow tremolo envelope — bowl ring
  const freqs = [174, 285, 396, 528];
  const gains = [1, 0.45, 0.2, 0.08];

  const oscNodes = freqs.map((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = f;
    lfo.type = 'sine';
    lfo.frequency.value = 0.055; // very slow tremolo ~0.055Hz
    lfoG.gain.value = gains[i] * 0.35;

    lfo.connect(lfoG);
    lfoG.connect(g.gain);
    g.gain.value = gains[i] * 0.5;

    osc.connect(g);
    g.connect(gainNode);
    osc.start();
    lfo.start();
    return { osc, lfo };
  });

  return {
    nodes: [],
    stop: () => { oscNodes.forEach(n => { try { n.osc.stop(); n.lfo.stop(); } catch {} }); }
  };
}

function makeAlphaWaves(ctx, gainNode) {
  // Binaural 10Hz alpha: left=200Hz, right=210Hz
  // Works best with headphones but still calming in mono
  const merger = ctx.createChannelMerger(2);
  merger.connect(gainNode);

  const makeOsc = (freq, channel) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const splitter = ctx.createChannelSplitter(1);
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.value = 0.5;
    osc.connect(g);
    g.connect(merger, 0, channel);
    osc.start();
    return osc;
  };

  // Carrier drone at 200Hz in both channels for mono
  const carL = makeOsc(200, 0);
  const carR = makeOsc(210, 1);

  return {
    nodes: [],
    stop: () => { try { carL.stop(); carR.stop(); } catch {} }
  };
}

function make528(ctx, gainNode) {
  // 528Hz pure solfeggio + subtle 263Hz sub-harmonic
  const pairs = [
    { freq: 528,   amp: 0.55,  vib: 0.04 },
    { freq: 263,   amp: 0.2,   vib: 0.03 },
    { freq: 1056,  amp: 0.06,  vib: 0.06 },
  ];

  const oscs = pairs.map(({ freq, amp, vib }) => {
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lg  = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = freq;
    lfo.frequency.value = vib;
    lg.gain.value = 1.5; // frequency vibrato depth (Hz)
    lfo.connect(lg);
    lg.connect(osc.frequency);
    g.gain.value = amp * 0.6;
    osc.connect(g);
    g.connect(gainNode);
    osc.start();
    lfo.start();
    return { osc, lfo };
  });

  return {
    nodes: [],
    stop: () => { oscs.forEach(o => { try { o.osc.stop(); o.lfo.stop(); } catch {} }); }
  };
}

function makeEarthTone(ctx, gainNode) {
  // 136.1Hz — Om / Schumann-adjacent "Earth frequency"
  const freqs = [136.1, 272.2, 408.3];
  const amps  = [0.7, 0.2, 0.07];

  const oscs = freqs.map((freq, i) => {
    const osc  = ctx.createOscillator();
    const g    = ctx.createGain();
    const lfo  = ctx.createOscillator();
    const lg   = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = freq;
    lfo.frequency.value = 0.07;   // gentle 0.07Hz pulse
    lg.gain.value = amps[i] * 0.3;
    g.gain.value  = amps[i] * 0.55;

    lfo.connect(lg);
    lg.connect(g.gain);
    osc.connect(g);
    g.connect(gainNode);
    osc.start();
    lfo.start();
    return { osc, lfo };
  });

  return {
    nodes: [],
    stop: () => { oscs.forEach(o => { try { o.osc.stop(); o.lfo.stop(); } catch {} }); }
  };
}

const MAKERS = {
  rain:  makeGentleRain,
  bowl:  makeTibetanBowl,
  alpha: makeAlphaWaves,
  hz528: make528,
  earth: makeEarthTone,
};

const FADE_TIME = 1.8; // seconds

export default function AmbientSounds({ isSessionRunning = false }) {
  const [active, setActive]        = useState(null);
  const [volume, setVolume]        = useState(0.35);
  const [isOpen, setIsOpen]        = useState(false);
  const [autoEnabled, setAutoEnabled] = useState(true);
  const ctxRef     = useRef(null);
  const gainRef    = useRef(null);
  const handleRef  = useRef(null);
  const prevRunRef = useRef(false);

  const getCtx = () => {
    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  };

  const stopCurrent = useCallback((fade = true) => {
    if (!gainRef.current || !handleRef.current) return;
    const g = gainRef.current;
    const h = handleRef.current;
    if (fade && ctxRef.current) {
      g.gain.setTargetAtTime(0, ctxRef.current.currentTime, 0.5);
      setTimeout(() => { try { h.stop(); } catch {} }, FADE_TIME * 1000);
    } else {
      try { h.stop(); } catch {}
    }
    gainRef.current  = null;
    handleRef.current = null;
    setActive(null);
  }, []);

  const playSound = useCallback((id, vol) => {
    stopCurrent(false);
    const ctx = getCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(vol ?? volume, ctx.currentTime + FADE_TIME);
    masterGain.connect(ctx.destination);
    gainRef.current   = masterGain;
    handleRef.current = MAKERS[id](ctx, masterGain);
    setActive(id);
  }, [stopCurrent, volume]);

  const toggle = (id) => {
    if (active === id) { stopCurrent(); }
    else               { playSound(id); }
  };

  // Sync volume
  useEffect(() => {
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(volume, ctxRef.current.currentTime, 0.1);
    }
  }, [volume]);

  // Auto-start/stop with session
  useEffect(() => {
    if (!autoEnabled) return;
    if (isSessionRunning && !prevRunRef.current) {
      // Session just started — auto-play rain (gentlest default)
      if (!active) playSound('rain', 0.42);
    } else if (!isSessionRunning && prevRunRef.current && active) {
      // Session just ended — fade out
      stopCurrent(true);
    }
    prevRunRef.current = isSessionRunning;
  }, [isSessionRunning, autoEnabled, active, playSound, stopCurrent]);

  useEffect(() => () => {
    stopCurrent(false);
    ctxRef.current?.close();
  }, [stopCurrent]);

  const activeMeta = active ? SOUNDS.find(s => s.id === active) : null;

  return (
    <div className="ambient-wrapper">
      <div className="ambient-header-row">
        <button className="ambient-toggle" onClick={() => setIsOpen(o => !o)}>
          <span className="ambient-icon-anim">{activeMeta ? activeMeta.icon : '🎵'}</span>
          <div className="ambient-toggle-text">
            <span className="at-label">{activeMeta ? activeMeta.label : 'Ambient Sound'}</span>
            {active && <span className="at-status">● playing</span>}
          </div>
          <span className="ambient-toggle-arrow">{isOpen ? '▲' : '▼'}</span>
        </button>

        <label className="auto-toggle" title="Auto-start with session">
          <input
            type="checkbox"
            checked={autoEnabled}
            onChange={e => setAutoEnabled(e.target.checked)}
          />
          <span className="auto-label">Auto</span>
        </label>
      </div>

      {isOpen && (
        <div className="ambient-panel">
          <div className="ambient-sounds-row">
            {SOUNDS.map(s => (
              <button
                key={s.id}
                className={`ambient-btn ${active === s.id ? 'active' : ''}`}
                onClick={() => toggle(s.id)}
              >
                <span className="ab-icon">{s.icon}</span>
                <span className="ab-label">{s.label}</span>
                <span className="ab-desc">{s.desc}</span>
                {active === s.id && <span className="sound-playing-dot" />}
              </button>
            ))}
          </div>

          <div className="ambient-vol-row">
            <span title="Volume">🔈</span>
            <input
              type="range" min="0.05" max="0.8" step="0.01"
              value={volume}
              onChange={e => setVolume(parseFloat(e.target.value))}
              className="vol-slider"
            />
            <span>🔊</span>
            <span className="vol-value">{Math.round(volume * 100)}%</span>
          </div>

          {active === 'alpha' && (
            <p className="binaural-hint">🎧 Headphones recommended for full binaural effect</p>
          )}
        </div>
      )}
    </div>
  );
}
