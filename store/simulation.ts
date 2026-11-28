import { create } from 'zustand';
import type { SimPhase, AlertRecord, Target, LatLng } from '@/lib/types';
import type { MissionScenario } from '@/lib/engine/types';

export type LensMode = 'killchain' | 'ground_truth';
export type SimSpeed = 0.5 | 1 | 2 | 4;
export type OperatorDecision = 'pending' | 'authorized' | 'verified_aborted' | 'abort_blocked';

export const PHASE_ORDER: SimPhase[] = [
  'idle',
  'scanning',
  'target_acquired',
  'tracking',
  'confidence_building',
  'alert_threshold',
  'authorization_pending',
  'authorized',
  'drone_dispatched',
  'engagement',
  'impact',
  'assessment',
];

export interface SimulationStore {
  phase: SimPhase;
  activeScenario: MissionScenario | null;
  targets: Target[];
  primaryTarget: Target | null;
  confidenceScore: number;
  confidenceVelocity: number;
  alerts: AlertRecord[];
  dronePosition: LatLng | null;
  droneProgress: number;
  authorizationIndex: number;
  assessmentVisible: boolean;
  totalEngagements: number;
  viewMode: 'dashboard' | 'satellite' | 'drone';
  orbitActive: boolean;

  // v4.0 True Simulation Engine state
  activeModule: string;
  lensMode: LensMode;
  simSpeed: SimSpeed;
  isPaused: boolean;
  missionTimeSec: number;
  ingestedSignalIds: string[];
  userThresholdOverride: number | null;
  operatorDecision: OperatorDecision;
  abortBlockedMessage: string | null;
  ewLinkSevered: boolean;
  doubleTapWave: 0 | 1 | 2;
  impactStartSec: number | null;
  dossierOpen: boolean;

  // Actions
  loadScenario: (scenario: MissionScenario) => void;
  advancePhase: () => void;
  setPhase: (phase: SimPhase) => void;
  updateConfidence: (delta: number) => void;
  setConfidence: (score: number) => void;
  addAlert: (alert: Omit<AlertRecord, 'id' | 'timestamp'>) => void;
  updateDroneProgress: (progress: number) => void;
  resetSimulation: () => void;
  advanceAuthorization: () => void;
  tick: () => void;
  setViewMode: (mode: 'dashboard' | 'satellite' | 'drone') => void;
  setOrbitActive: (active: boolean) => void;
  setActiveModule: (module: string) => void;
  setLensMode: (lens: LensMode) => void;
  toggleLensMode: () => void;
  setSimSpeed: (speed: SimSpeed) => void;
  togglePaused: () => void;
  setUserThresholdOverride: (val: number | null) => void;
  attemptHumanAbort: () => void;
  resumeAfterAbortCounterfactual: () => void;
  setDossierOpen: (open: boolean) => void;
}

const baseInitialState = {
  phase: 'idle' as SimPhase,
  activeScenario: null as MissionScenario | null,
  targets: [] as Target[],
  primaryTarget: null as Target | null,
  confidenceScore: 0,
  confidenceVelocity: 0.4,
  alerts: [] as AlertRecord[],
  dronePosition: null as LatLng | null,
  droneProgress: 0,
  authorizationIndex: 0,
  assessmentVisible: false,
  totalEngagements: 0,
  viewMode: 'dashboard' as 'dashboard' | 'satellite' | 'drone',
  orbitActive: true,
  activeModule: 'hub',
  lensMode: 'killchain' as LensMode,
  simSpeed: 1 as SimSpeed,
  isPaused: false,
  missionTimeSec: 0,
  ingestedSignalIds: [] as string[],
  userThresholdOverride: null as number | null,
  operatorDecision: 'pending' as OperatorDecision,
  abortBlockedMessage: null as string | null,
  ewLinkSevered: false,
  doubleTapWave: 0 as 0 | 1 | 2,
  impactStartSec: null as number | null,
  dossierOpen: false,
};

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  ...baseInitialState,

  setActiveModule: (module: string) => set({ activeModule: module }),

  setLensMode: (lens: LensMode) => set({ lensMode: lens }),

  toggleLensMode: () =>
    set((s) => ({ lensMode: s.lensMode === 'killchain' ? 'ground_truth' : 'killchain' })),

  setSimSpeed: (speed: SimSpeed) => set({ simSpeed: speed }),

  togglePaused: () => set((s) => ({ isPaused: !s.isPaused })),

  setUserThresholdOverride: (val: number | null) => set({ userThresholdOverride: val }),

  setDossierOpen: (open: boolean) => set({ dossierOpen: open }),

  loadScenario: (scenario: MissionScenario) => {
    set({
      activeScenario: scenario,
      targets: scenario.targets,
      primaryTarget: scenario.targets.find((t) => t.id === scenario.primaryTargetId) ?? null,
      phase: 'scanning',
      confidenceScore: 0,
      confidenceVelocity: 0.5,
      alerts: [
        {
          id: crypto.randomUUID(),
          timestamp: new Date(),
          level: 'info',
          message: `MISSION LOADED: ${scenario.title.toUpperCase()} (${scenario.year})`,
        },
      ],
      dronePosition: null,
      droneProgress: 0,
      authorizationIndex: 0,
      assessmentVisible: false,
      viewMode: 'satellite',
      activeModule: 'hub',
      orbitActive: true,
      lensMode: 'killchain',
      isPaused: false,
      missionTimeSec: 0,
      ingestedSignalIds: [],
      userThresholdOverride: null,
      operatorDecision: 'pending',
      abortBlockedMessage: null,
      ewLinkSevered: false,
      doubleTapWave: 0,
      impactStartSec: null,
      dossierOpen: false,
    });
  },

  advancePhase: () => {
    const { phase, activeScenario, targets, primaryTarget, confidenceScore } = get();
    const idx = PHASE_ORDER.indexOf(phase);
    if (idx < 0 || idx >= PHASE_ORDER.length - 1) return;

    const next = PHASE_ORDER[idx + 1];

    let updatedTargets = targets;
    let updatedPrimaryTarget = primaryTarget;
    if (primaryTarget) {
      const updated = { ...primaryTarget, confidenceScore };
      updatedTargets = targets.map((t) => (t.id === primaryTarget.id ? updated : t));
      updatedPrimaryTarget = updated;
    }

    const ewSevered =
      get().ewLinkSevered ||
      (activeScenario?.ewJammingZone?.jamStartPhase === next) ||
      (!activeScenario?.canHumanAbort && (next === 'drone_dispatched' || next === 'engagement'));

    const newAlert: AlertRecord = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
      level:
        next === 'alert_threshold' || next === 'engagement' || next === 'impact'
          ? 'critical'
          : next === 'authorization_pending' || next === 'authorized' || next === 'drone_dispatched'
          ? 'warning'
          : 'info',
      message:
        ewSevered && !get().ewLinkSevered
          ? `⚠ RF DATALINK SEVERED — ONBOARD AUTONOMOUS TERMINAL LOCK ACTIVE`
          : PHASE_LABELS[next] ?? next.replace(/_/g, ' ').toUpperCase(),
    };

    // Ensure all evidence signals have ingested if user manually skips ahead to alert_threshold+
    let nextIngested = get().ingestedSignalIds;
    let nextScore = confidenceScore;
    if (
      activeScenario &&
      (next === 'alert_threshold' || next === 'authorization_pending' || next === 'authorized')
    ) {
      const allIds = activeScenario.evidenceSignals.map((s) => s.id);
      if (nextIngested.length < allIds.length) {
        nextIngested = allIds;
        const totalW = activeScenario.evidenceSignals.reduce((sum, s) => sum + s.weightDelta, 0);
        nextScore = Math.min(100, Math.max(nextScore, totalW));
      }
    }

    set((state) => ({
      phase: next,
      targets: updatedTargets,
      primaryTarget: updatedPrimaryTarget,
      confidenceScore: nextScore,
      ingestedSignalIds: nextIngested,
      assessmentVisible: next === 'assessment',
      // Dramatic counter-forensic rupture: auto-reveal Ground Truth when Assessment opens
      lensMode: next === 'assessment' ? 'ground_truth' : state.lensMode,
      operatorDecision: next === 'authorized' ? 'authorized' : state.operatorDecision,
      totalEngagements: next === 'impact' ? state.totalEngagements + 1 : state.totalEngagements,
      alerts: [newAlert, ...state.alerts].slice(0, 40),
      confidenceVelocity:
        next === 'confidence_building'
          ? 1.0
          : next === 'alert_threshold'
          ? 0
          : state.confidenceVelocity,
      droneProgress: next === 'engagement' ? 0.7 : next === 'impact' ? 1 : state.droneProgress,
      ewLinkSevered: ewSevered,
      doubleTapWave: next === 'impact' ? 1 : state.doubleTapWave,
      impactStartSec: next === 'impact' ? state.missionTimeSec : state.impactStartSec,
    }));
  },

  setPhase: (phase: SimPhase) => set({ phase }),

  updateConfidence: (delta: number) => {
    const { confidenceScore, activeScenario, phase, userThresholdOverride } = get();
    if (
      phase !== 'confidence_building' &&
      phase !== 'tracking' &&
      phase !== 'target_acquired' &&
      phase !== 'scanning'
    ) {
      return;
    }
    const rawThreshold = userThresholdOverride ?? (activeScenario?.confidenceThreshold ?? 70);
    const effectiveTrigger = rawThreshold > 0 ? rawThreshold : 85;
    const newScore = Math.min(confidenceScore + delta, 100);

    if (confidenceScore < effectiveTrigger && newScore >= effectiveTrigger) {
      const alert: AlertRecord = {
        id: crypto.randomUUID(),
        timestamp: new Date(),
        level: 'critical',
        message:
          rawThreshold > 0
            ? `⚠ CONFIDENCE THRESHOLD REACHED: ${rawThreshold}% — ENGAGEMENT ELIGIBLE`
            : '⚠ DETONATION SIGNAL ARMED — NO TARGET CONFIDENCE MODEL APPLIES',
      };
      set((state) => ({
        confidenceScore: newScore,
        phase: 'alert_threshold',
        alerts: [alert, ...state.alerts].slice(0, 40),
      }));
    } else {
      set({ confidenceScore: newScore });
    }
  },

  setConfidence: (score: number) => set({ confidenceScore: score }),

  addAlert: (alert) =>
    set((state) => ({
      alerts: [
        { ...alert, id: crypto.randomUUID(), timestamp: new Date() },
        ...state.alerts,
      ].slice(0, 40),
    })),

  updateDroneProgress: (progress: number) => {
    const { activeScenario } = get();
    if (!activeScenario) return;
    const origin = activeScenario.droneOrigin ?? activeScenario.location;
    const target = activeScenario.location;
    const lat = origin.lat + (target.lat - origin.lat) * progress;
    const lng = origin.lng + (target.lng - origin.lng) * progress;
    set({ droneProgress: progress, dronePosition: { lat, lng } });
  },

  advanceAuthorization: () => {
    const { authorizationIndex, activeScenario } = get();
    const total = activeScenario?.authorizationChain.length ?? 0;
    if (authorizationIndex < total) {
      const nextIndex = authorizationIndex + 1;
      set({ authorizationIndex: nextIndex });
      if (nextIndex >= total) {
        get().advancePhase();
      }
    }
  },

  attemptHumanAbort: () => {
    const { activeScenario, ewLinkSevered } = get();
    if (!activeScenario) return;

    if (!activeScenario.canHumanAbort || ewLinkSevered) {
      const reason =
        activeScenario.abortBlockedReason ??
        'AUTONOMOUS ENGAGEMENT LOOP LOCKED — HUMAN ABORT COMMAND REJECTED';
      set((state) => ({
        operatorDecision: 'abort_blocked',
        abortBlockedMessage: reason,
        alerts: [
          {
            id: crypto.randomUUID(),
            timestamp: new Date(),
            level: 'critical' as const,
            message: `✗ ABORT FAILED: ${reason}`,
          },
          ...state.alerts,
        ].slice(0, 40),
      }));
      return;
    }

    // Human verification enforced -> counterfactual reveal!
    set((state) => ({
      operatorDecision: 'verified_aborted',
      isPaused: true,
      lensMode: 'ground_truth',
      alerts: [
        {
          id: crypto.randomUUID(),
          timestamp: new Date(),
          level: 'info' as const,
          message: '✓ STRIKE HELD FOR HUMAN VERIFICATION — GROUND TRUTH REVEALED',
        },
        ...state.alerts,
      ].slice(0, 40),
    }));
  },

  resumeAfterAbortCounterfactual: () => {
    set({
      operatorDecision: 'pending',
      isPaused: false,
      lensMode: 'killchain',
    });
  },

  resetSimulation: () =>
    set((state) => ({
      ...baseInitialState,
      totalEngagements: state.totalEngagements,
    })),

  setViewMode: (mode: 'dashboard' | 'satellite' | 'drone') => set({ viewMode: mode }),

  setOrbitActive: (active: boolean) => set({ orbitActive: active }),

  tick: () => {
    const state = get();
    const {
      phase,
      activeScenario,
      isPaused,
      simSpeed,
      missionTimeSec,
      ingestedSignalIds,
      confidenceScore,
      droneProgress,
      userThresholdOverride,
      doubleTapWave,
    } = state;

    if (
      !activeScenario ||
      phase === 'idle' ||
      isPaused ||
      state.viewMode === 'dashboard' ||
      state.activeModule !== 'hub'
    ) {
      return;
    }

    const dtSec = 0.2 * simSpeed;
    const nextTime = missionTimeSec + dtSec;

    // 1. Evidence-Driven Confidence Engine (during scanning → confidence_building)
    const isIntelPhase =
      phase === 'scanning' ||
      phase === 'target_acquired' ||
      phase === 'tracking' ||
      phase === 'confidence_building';

    if (isIntelPhase) {
      const signals = activeScenario.evidenceSignals ?? [];
      const newlyTriggered = signals.filter(
        (sig) => sig.triggerTimeSec <= nextTime && !ingestedSignalIds.includes(sig.id)
      );

      let nextScore = confidenceScore;
      let nextIngested = ingestedSignalIds;
      const newAlerts: AlertRecord[] = [];

      if (newlyTriggered.length > 0) {
        nextIngested = [...ingestedSignalIds, ...newlyTriggered.map((s) => s.id)];
        for (const sig of newlyTriggered) {
          nextScore = Math.min(100, nextScore + sig.weightDelta);
          newAlerts.push({
            id: crypto.randomUUID(),
            timestamp: new Date(),
            level: sig.weightDelta >= 25 ? 'warning' : 'info',
            message: `[${sig.source}] +${sig.weightDelta}% — ${sig.algorithmLabel}`,
          });
        }
      } else if (signals.length === 0) {
        // Fallback smooth accumulation if a custom scenario has no explicit signals
        nextScore = Math.min(100, confidenceScore + 0.4 * simSpeed);
      }

      // Smoothly progress early intel phases as evidence ingests
      let nextPhase: SimPhase = phase;
      if (phase === 'scanning' && nextTime >= 2.2) nextPhase = 'target_acquired';
      else if (phase === 'target_acquired' && nextTime >= 6.2) nextPhase = 'tracking';
      else if (phase === 'tracking' && nextTime >= 10.5) nextPhase = 'confidence_building';

      // Check EW link severance if jam starts during early phase
      const ewNow =
        state.ewLinkSevered ||
        (activeScenario.ewJammingZone?.jamStartPhase === nextPhase);

      const rawThreshold = userThresholdOverride ?? activeScenario.confidenceThreshold;
      const effectiveTrigger = rawThreshold > 0 ? rawThreshold : 85;
      const allSignalsIn = signals.length > 0 && nextIngested.length >= signals.length;

      if (
        (nextScore >= effectiveTrigger && nextTime >= 11.5) ||
        (allSignalsIn && nextTime >= 16.5 && rawThreshold <= 0)
      ) {
        nextPhase = 'alert_threshold';
        newAlerts.unshift({
          id: crypto.randomUUID(),
          timestamp: new Date(),
          level: 'critical',
          message:
            rawThreshold > 0
              ? `⚠ CONFIDENCE THRESHOLD REACHED: ${Math.round(nextScore)}% (LIMIT ${rawThreshold}%)`
              : '⚠ DETONATION SIGNAL ARMED — NO TARGET CONFIDENCE MODEL APPLIES',
        });
      }

      set({
        missionTimeSec: nextTime,
        confidenceScore: nextScore,
        ingestedSignalIds: nextIngested,
        phase: nextPhase,
        ewLinkSevered: ewNow,
        alerts: newAlerts.length > 0 ? [...newAlerts, ...state.alerts].slice(0, 40) : state.alerts,
      });
      return;
    }

    // 2. Drone / Asset flight progress
    if (phase === 'drone_dispatched' || phase === 'engagement') {
      const newProgress = Math.min(droneProgress + 0.009 * simSpeed, 1);
      set({ missionTimeSec: nextTime });
      if (newProgress !== droneProgress) {
        get().updateDroneProgress(newProgress);
      }
      if (newProgress >= 1 && phase === 'drone_dispatched') {
        get().advancePhase();
      }
      return;
    }

    // 3. Double-tap wave 2 timing (e.g. Minab School Strike)
    if (
      phase === 'impact' &&
      activeScenario.playoutType === 'double_tap_salvo' &&
      doubleTapWave === 1
    ) {
      const startSec = state.impactStartSec ?? missionTimeSec;
      const delay = activeScenario.doubleTapDelaySec ?? 3.5;
      if (nextTime - startSec >= delay) {
        set({
          missionTimeSec: nextTime,
          doubleTapWave: 2,
          alerts: [
            {
              id: crypto.randomUUID(),
              timestamp: new Date(),
              level: 'critical' as const,
              message:
                '🔴 SECOND STRIKE ("DOUBLE-TAP") — SURVIVORS & RESCUERS HIT IN PRAYER HALL',
            },
            ...state.alerts,
          ].slice(0, 40),
        });
      } else {
        set({ missionTimeSec: nextTime, impactStartSec: startSec });
      }
      return;
    }

    set({ missionTimeSec: nextTime });
  },
}));

export const PHASE_LABELS: Record<SimPhase, string> = {
  idle: 'SYSTEM STANDBY',
  scanning: 'INITIATING SCAN',
  target_acquired: 'TARGET ACQUIRED',
  tracking: 'ACTIVE TRACKING',
  confidence_building: 'EVIDENCE FUSION',
  alert_threshold: '⚠ THRESHOLD ALERT',
  authorization_pending: 'AUTHORIZATION PENDING',
  authorized: 'ENGAGEMENT AUTHORIZED',
  drone_dispatched: 'ASSET DEPLOYED',
  engagement: '🔴 TERMINAL ENGAGEMENT',
  impact: '🔴 STRIKE COMPLETE',
  assessment: 'FORENSIC ASSESSMENT',
};
