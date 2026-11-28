'use client';
import { useEffect, useRef } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { audio } from '@/lib/audio';

export function SimulationTicker() {
  const tick = useSimulationStore((s) => s.tick);
  const phase = useSimulationStore((s) => s.phase);
  const viewMode = useSimulationStore((s) => s.viewMode);
  const activeModule = useSimulationStore((s) => s.activeModule);
  const ingestedCount = useSimulationStore((s) => s.ingestedSignalIds.length);
  const ewLinkSevered = useSimulationStore((s) => s.ewLinkSevered);
  const doubleTapWave = useSimulationStore((s) => s.doubleTapWave);
  const prevPhaseRef = useRef(phase);
  const prevIngestedRef = useRef(ingestedCount);
  const prevEwRef = useRef(ewLinkSevered);
  const prevWaveRef = useRef(doubleTapWave);

  useEffect(() => {
    const id = setInterval(() => {
      tick();
    }, 200);
    return () => clearInterval(id);
  }, [tick]);

  // Signal ingestion acoustic ping
  useEffect(() => {
    const inLiveFeed = activeModule === 'hub' && viewMode !== 'dashboard';
    if (inLiveFeed && ingestedCount > prevIngestedRef.current && !audio.getMutedState()) {
      audio.playSignalPing();
    }
    prevIngestedRef.current = ingestedCount;
  }, [ingestedCount, activeModule, viewMode]);

  // EW jamming static burst
  useEffect(() => {
    const inLiveFeed = activeModule === 'hub' && viewMode !== 'dashboard';
    if (inLiveFeed && ewLinkSevered && !prevEwRef.current && !audio.getMutedState()) {
      audio.playJammingStatic();
    }
    prevEwRef.current = ewLinkSevered;
  }, [ewLinkSevered, activeModule, viewMode]);

  // Double-tap Wave 2 acoustic impact flash
  useEffect(() => {
    const inLiveFeed = activeModule === 'hub' && viewMode !== 'dashboard';
    if (inLiveFeed && doubleTapWave === 2 && prevWaveRef.current !== 2 && !audio.getMutedState()) {
      audio.playImpactFlash();
    }
    prevWaveRef.current = doubleTapWave;
  }, [doubleTapWave, activeModule, viewMode]);

  // Phase-driven soundscape + haunting silence on impact
  useEffect(() => {
    const inLiveFeed = activeModule === 'hub' && viewMode !== 'dashboard';
    const droneActivePhases = new Set([
      'scanning',
      'target_acquired',
      'tracking',
      'confidence_building',
      'alert_threshold',
      'authorization_pending',
      'authorized',
      'drone_dispatched',
      'engagement',
    ]);

    if (inLiveFeed && droneActivePhases.has(phase)) {
      if (!audio.getMutedState()) {
        audio.startDroneHum();
      }
    } else {
      audio.stopDroneHum();
    }

    if (prevPhaseRef.current !== phase && inLiveFeed && !audio.getMutedState()) {
      if (phase === 'alert_threshold') {
        audio.playAlert();
      } else if (phase === 'authorized') {
        audio.playStampSlam();
      } else if (phase === 'impact') {
        audio.playImpactFlash();
      }
    }
    prevPhaseRef.current = phase;
  }, [phase, viewMode, activeModule]);

  useEffect(() => {
    return () => {
      audio.stopDroneHum();
    };
  }, []);

  return null;
}
