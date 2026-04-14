import { useState, useEffect, useRef, useCallback } from 'react';
import { BREATHING_MODES } from '../utils/breathingModes';

export function useBreathingSession(modeId = 'box') {
  const mode = BREATHING_MODES[modeId] || BREATHING_MODES.box;

  const phases = ['inhale', 'hold1', 'exhale', 'hold2'].filter(
    (p) => mode[p] > 0
  );

  const [isRunning, setIsRunning] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [phaseProgress, setPhaseProgress] = useState(0); // 0 → 1
  const [cycleCount, setCycleCount] = useState(0);
  const [elapsed, setElapsed] = useState(0); // seconds
  const [stressLevel, setStressLevel] = useState(75);

  const frameRef = useRef(null);
  const startTimeRef = useRef(null);
  const phaseStartRef = useRef(null);
  const cycleCountRef = useRef(0);
  const elapsedRef = useRef(0);
  const stressRef = useRef(75);
  const phaseIndexRef = useRef(0);

  const tick = useCallback(() => {
    const now = performance.now();
    const phaseElapsed = (now - phaseStartRef.current) / 1000;
    const currentPhase = phases[phaseIndexRef.current];
    const phaseDuration = mode[currentPhase];
    const progress = Math.min(phaseElapsed / phaseDuration, 1);

    setPhaseProgress(progress);
    elapsedRef.current = (now - startTimeRef.current) / 1000;
    setElapsed(Math.floor(elapsedRef.current));

    if (progress >= 1) {
      const nextIndex = (phaseIndexRef.current + 1) % phases.length;
      phaseIndexRef.current = nextIndex;
      setCurrentPhaseIndex(nextIndex);
      phaseStartRef.current = now;

      if (nextIndex === 0) {
        cycleCountRef.current += 1;
        setCycleCount(cycleCountRef.current);
        // Reduce stress by ~3–5 per cycle, min 5
        stressRef.current = Math.max(5, stressRef.current - (3 + Math.random() * 2));
        setStressLevel(Math.round(stressRef.current));
      }
    }

    frameRef.current = requestAnimationFrame(tick);
  }, [mode, phases]);

  const start = useCallback(() => {
    const now = performance.now();
    startTimeRef.current = now;
    phaseStartRef.current = now;
    phaseIndexRef.current = 0;
    cycleCountRef.current = 0;
    elapsedRef.current = 0;
    stressRef.current = 75;
    setCurrentPhaseIndex(0);
    setPhaseProgress(0);
    setCycleCount(0);
    setElapsed(0);
    setStressLevel(75);
    setIsRunning(true);
    frameRef.current = requestAnimationFrame(tick);
  }, [tick]);

  const pause = useCallback(() => {
    setIsRunning(false);
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
  }, []);

  const resume = useCallback(() => {
    phaseStartRef.current = performance.now();
    setIsRunning(true);
    frameRef.current = requestAnimationFrame(tick);
  }, [tick]);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    return {
      mode: modeId,
      modeName: mode.name,
      cycles: cycleCountRef.current,
      duration: Math.floor(elapsedRef.current),
      finalStress: Math.round(stressRef.current),
      stressReduction: Math.round(75 - stressRef.current),
    };
  }, [modeId, mode]);

  useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return {
    isRunning,
    currentPhase: phases[currentPhaseIndex],
    phaseProgress,
    cycleCount,
    elapsed,
    stressLevel,
    mode,
    phases,
    start,
    pause,
    resume,
    stop,
  };
}
