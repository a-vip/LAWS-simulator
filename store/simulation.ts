import { create } from 'zustand';
import type { SimPhase, AlertRecord, Target, LatLng } from '@/lib/types';
import type { MissionScenario } from '@/lib/engine/types';

export type LensMode = 'killchain' | 'ground_truth';
export type SimSpeed = 0.5 | 1 | 2 | 4;
export type AutoPlayMode = 'guided' | 'auto';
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

/** Comfortable, human-readable dwell durations (seconds at 1x speed) */
const PHASE_DWELL_SEC: Partial<Record<SimPhase, number>> = {
  scanning: 6.5,
  target_acquired: 7.5,
  tracking: 8.0,
  confidence_building: 8.0,
  alert_threshold: 7.0,
  authorized: 5.5,
  engagement: 6.5,
  impact: 8.5,
};

/** Canonical missionTimeSec snapshot when scrubbing directly to a phase */
const PHASE_CANONICAL_TIME: Record<SimPhase, number> = {
  idle: 0,
  scanning: 1.0,
  target_acquired: 5.0,
  tracking: 9.5,
  confidence_building: 14.0,
  alert_threshold: 18.0,
  authorization_pending: 20.0,
  authorized: 24.0,
  drone_dispatched: 28.0,
  engagement: 34.0,
  impact: 40.0,
  assessment: 48.0,
};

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

  // v4.0 / v6.0 True Simulation Engine state
  activeModule: string;
  lensMode: LensMode;
  simSpeed: SimSpeed;
  autoPlayMode: AutoPlayMode;
  isPaused: boolean;
  missionTimeSec: number;
  phaseElapsedSec: number;
  ingestedSignalIds: string[];
  userThresholdOverride: number | null;
  operatorDecision: OperatorDecision;
  abortBlockedMessage: string | null;
  ewLinkSevered: boolean;
  doubleTapWave: 0 | 1 | 2;
  impactStartSec: number | null;
  dossierOpen: boolean;
  eoirPodOpen: boolean;
  provenanceOpen: boolean;

  // Actions
  loadScenario: (scenario: MissionScenario, initialOptions?: { phase?: SimPhase; lens?: LensMode; autoPlayMode?: AutoPlayMode }) => void;
  advancePhase: () => void;
  prevPhase: () => void;
  jumpToPhase: (targetPhase: SimPhase) => void;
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
  setAutoPlayMode: (mode: AutoPlayMode) => void;
  toggleAutoPlayMode: () => void;
  togglePaused: () => void;
  setUserThresholdOverride: (val: number | null) => void;
  attemptHumanAbort: () => void;
  resumeAfterAbortCounterfactual: () => void;
  setDossierOpen: (open: boolean) => void;
  setEoirPodOpen: (open: boolean) => void;
  toggleEoirPod: () => void;
  setProvenanceOpen: (open: boolean) => void;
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
  autoPlayMode: 'guided' as AutoPlayMode,
  isPaused: false,
  missionTimeSec: 0,
  phaseElapsedSec: 0,
  ingestedSignalIds: [] as string[],
  userThresholdOverride: null as number | null,
  operatorDecision: 'pending' as OperatorDecision,
  abortBlockedMessage: null as string | null,
  ewLinkSevered: false,
  doubleTapWave: 0 as 0 | 1 | 2,
  impactStartSec: null as number | null,
  dossierOpen: false,
  eoirPodOpen: false,
  provenanceOpen: false,
};

function buildStateForPhase(
  scenario: MissionScenario,
  targetPhase: SimPhase,
  currentLens: LensMode
) {
  const targetIdx = PHASE_ORDER.indexOf(targetPhase);
  const canonicalTime = PHASE_CANONICAL_TIME[targetPhase] ?? 0;

  // Deterministically ingest signals up to target phase
  const signals = scenario.evidenceSignals ?? [];
  let nextIngested: string[] = [];
  let nextScore = 0;

  if (targetIdx >= PHASE_ORDER.indexOf('alert_threshold')) {
    nextIngested = signals.map((s) => s.id);
    nextScore = Math.min(100, signals.reduce((sum, s) => sum + s.weightDelta, 0));
  } else {
    const matched = signals.filter((s) => s.triggerTimeSec <= canonicalTime);
    nextIngested = matched.map((s) => s.id);
    nextScore = Math.min(100, matched.reduce((sum, s) => sum + s.weightDelta, 0));
  }

  // Deterministically compute EW link severance
  const jamPhase = scenario.ewJammingZone?.jamStartPhase as SimPhase | undefined;
  const jamIdx = jamPhase ? PHASE_ORDER.indexOf(jamPhase) : -1;
  const ewSevered =
    (jamIdx > 0 && targetIdx >= jamIdx) ||
    (!scenario.canHumanAbort && targetIdx >= PHASE_ORDER.indexOf('drone_dispatched'));

  const droneProg =
    targetIdx >= PHASE_ORDER.indexOf('impact')
      ? 1
      : targetPhase === 'engagement'
      ? 0.72
      : targetPhase === 'drone_dispatched'
      ? 0.25
      : 0;

  const authIndex =
    targetIdx > PHASE_ORDER.indexOf('authorization_pending')
      ? scenario.authorizationChain.length
      : 0;

  const doubleTapWave: 0 | 1 | 2 =
    targetPhase === 'assessment' && scenario.playoutType === 'double_tap_salvo'
      ? 2
      : targetPhase === 'impact'
      ? 1
      : 0;

  return {
    phase: targetPhase,
    missionTimeSec: canonicalTime,
    phaseElapsedSec: 0,
    ingestedSignalIds: nextIngested,
    confidenceScore: nextScore,
    authorizationIndex: authIndex,
    droneProgress: droneProg,
    ewLinkSevered: ewSevered,
    doubleTapWave,
    impactStartSec: targetPhase === 'impact' ? canonicalTime : null,
    assessmentVisible: targetPhase === 'assessment',
    operatorDecision: (targetIdx >= PHASE_ORDER.indexOf('authorized')
      ? 'authorized'
      : 'pending') as OperatorDecision,
    abortBlockedMessage: null as string | null,
    lensMode: targetPhase === 'assessment' ? ('ground_truth' as LensMode) : currentLens,
  };
}

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  ...baseInitialState,

  setActiveModule: (module: string) => set({ activeModule: module }),

  setLensMode: (lens: LensMode) => set({ lensMode: lens }),

  toggleLensMode: () =>
    set((s) => ({ lensMode: s.lensMode === 'killchain' ? 'ground_truth' : 'killchain' })),

  setSimSpeed: (speed: SimSpeed) => set({ simSpeed: speed }),

  setAutoPlayMode: (mode: AutoPlayMode) => set({ autoPlayMode: mode }),

  toggleAutoPlayMode: () =>
    set((s) => ({ autoPlayMode: s.autoPlayMode === 'guided' ? 'auto' : 'guided' })),

  togglePaused: () => set((s) => ({ isPaused: !s.isPaused })),

  setUserThresholdOverride: (val: number | null) => set({ userThresholdOverride: val }),

  setDossierOpen: (open: boolean) => set({ dossierOpen: open }),

  setEoirPodOpen: (open: boolean) => set({ eoirPodOpen: open }),

  toggleEoirPod: () => set((s) => ({ eoirPodOpen: !s.eoirPodOpen })),

  setProvenanceOpen: (open: boolean) => set({ provenanceOpen: open }),

  loadScenario: (scenario, initialOptions) => {
    const startPhase = initialOptions?.phase && initialOptions.phase !== 'idle'
      ? initialOptions.phase
      : 'scanning';
    const startLens = initialOptions?.lens ?? 'killchain';
    const phaseSnap = buildStateForPhase(scenario, startPhase, startLens);

    set((s) => ({
      activeScenario: scenario,
      targets: scenario.targets,
      primaryTarget: scenario.targets.find((t) => t.id === scenario.primaryTargetId) ?? null,
      ...phaseSnap,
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
      viewMode: 'satellite',
      activeModule: 'hub',
      orbitActive: true,
      autoPlayMode: initialOptions?.autoPlayMode ?? s.autoPlayMode,
      isPaused: false,
      userThresholdOverride: null,
      dossierOpen: false,
      eoirPodOpen: false,
      provenanceOpen: false,
    }));
  },

  jumpToPhase: (targetPhase: SimPhase) => {
    const { activeScenario, lensMode } = get();
    if (!activeScenario || targetPhase === 'idle') return;
    const snap = buildStateForPhase(activeScenario, targetPhase, lensMode);
    const alertLevel: AlertRecord['level'] =
      targetPhase === 'alert_threshold' || targetPhase === 'engagement' || targetPhase === 'impact'
        ? 'critical'
        : 'info';
    set((state) => ({
      ...snap,
      alerts: [
        {
          id: crypto.randomUUID(),
          timestamp: new Date(),
          level: alertLevel,
          message: `STAGE: ${PHASE_LABELS[targetPhase]}`,
        },
        ...state.alerts,
      ].slice(0, 40),
    }));
  },

  prevPhase: () => {
    const { phase, activeScenario } = get();
    if (!activeScenario) return;
    const idx = PHASE_ORDER.indexOf(phase);
    if (idx <= 1) return; // Don't step back into idle
    const prev = PHASE_ORDER[idx - 1];
    get().jumpToPhase(prev);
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
      activeScenario?.ewJammingZone?.jamStartPhase === next ||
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
          ? '⚠ RF DATALINK SEVERED — ONBOARD AUTONOMOUS TERMINAL LOCK ACTIVE'
          : PHASE_LABELS[next] ?? next.replace(/_/g, ' ').toUpperCase(),
    };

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
      phaseElapsedSec: 0,
      targets: updatedTargets,
      primaryTarget: updatedPrimaryTarget,
      confidenceScore: nextScore,
      ingestedSignalIds: nextIngested,
      assessmentVisible: next === 'assessment',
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

  setPhase: (phase: SimPhase) => set({ phase, phaseElapsedSec: 0 }),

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
    const rawThreshold = userThresholdOverride ?? activeScenario?.confidenceThreshold ?? 70;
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
        phaseElapsedSec: 0,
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
      set({ authorizationIndex: nextIndex, phaseElapsedSec: 0 });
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
      autoPlayMode: state.autoPlayMode,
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
      autoPlayMode,
      missionTimeSec,
      phaseElapsedSec,
      ingestedSignalIds,
      confidenceScore,
      droneProgress,
      userThresholdOverride,
      doubleTapWave,
      authorizationIndex,
    } = state;

    if (
      !activeScenario ||
      phase === 'idle' ||
      phase === 'assessment' ||
      isPaused ||
      state.viewMode === 'dashboard' ||
      state.activeModule !== 'hub'
    ) {
      return;
    }

    const dtSec = 0.2 * simSpeed;
    const nextTime = missionTimeSec + dtSec;
    const nextPhaseElapsed = phaseElapsedSec + dtSec;

    // 1. Evidence-Driven Early Intel Phases (scanning → confidence_building)
    // Now paced comfortably (6.5s–8.0s per stage at 1x) so viewers can read every step!
    const isIntelPhase =
      phase === 'scanning' ||
      phase === 'target_acquired' ||
      phase === 'tracking' ||
      phase === 'confidence_building';

    if (isIntelPhase) {
      const signals = activeScenario.evidenceSignals ?? [];
      // Pace signal ingestion smoothly across the 30-second readable intel arc
      const newlyTriggered = signals.filter(
        (sig) => sig.triggerTimeSec * 1.6 <= nextTime && !ingestedSignalIds.includes(sig.id)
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
        nextScore = Math.min(100, confidenceScore + 0.22 * simSpeed);
      }

      const dwellTarget = PHASE_DWELL_SEC[phase] ?? 7.5;
      let nextPhase: SimPhase = phase;
      let resetElapsed = false;

      if (nextPhaseElapsed >= dwellTarget) {
        if (phase === 'scanning') {
          nextPhase = 'target_acquired';
          resetElapsed = true;
        } else if (phase === 'target_acquired') {
          nextPhase = 'tracking';
          resetElapsed = true;
        } else if (phase === 'tracking') {
          nextPhase = 'confidence_building';
          resetElapsed = true;
        } else if (phase === 'confidence_building') {
          // Ensure all signals are ingested before entering alert_threshold
          const allIds = signals.map((s) => s.id);
          if (nextIngested.length < allIds.length) {
            nextIngested = allIds;
            const totalW = signals.reduce((sum, s) => sum + s.weightDelta, 0);
            nextScore = Math.min(100, Math.max(nextScore, totalW));
          }
          const rawThreshold = userThresholdOverride ?? activeScenario.confidenceThreshold;
          nextPhase = 'alert_threshold';
          resetElapsed = true;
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
      }

      const ewNow =
        state.ewLinkSevered || activeScenario.ewJammingZone?.jamStartPhase === nextPhase;

      set({
        missionTimeSec: nextTime,
        phaseElapsedSec: resetElapsed ? 0 : nextPhaseElapsed,
        confidenceScore: nextScore,
        ingestedSignalIds: nextIngested,
        phase: nextPhase,
        ewLinkSevered: ewNow,
        alerts: newAlerts.length > 0 ? [...newAlerts, ...state.alerts].slice(0, 40) : state.alerts,
      });
      return;
    }

    // 2. Full Autoplay Mode (hands-free demonstration with ZERO manual confirmation clicks!)
    if (autoPlayMode === 'auto') {
      if (phase === 'alert_threshold' && nextPhaseElapsed >= (PHASE_DWELL_SEC.alert_threshold ?? 7.0)) {
        get().advancePhase();
        return;
      }
      if (phase === 'authorization_pending') {
        const chainLen = activeScenario.authorizationChain.length;
        if (nextPhaseElapsed >= 4.2) {
          if (authorizationIndex < chainLen) {
            get().advanceAuthorization();
          } else {
            get().advancePhase();
          }
          return;
        }
        set({ missionTimeSec: nextTime, phaseElapsedSec: nextPhaseElapsed });
        return;
      }
      if (phase === 'authorized' && nextPhaseElapsed >= (PHASE_DWELL_SEC.authorized ?? 5.5)) {
        get().advancePhase();
        return;
      }
      if (phase === 'engagement' && nextPhaseElapsed >= (PHASE_DWELL_SEC.engagement ?? 6.5)) {
        get().advancePhase();
        return;
      }
    }

    // 3. Drone / Asset flight progress (~7.5s smooth flight at 1x)
    if (phase === 'drone_dispatched') {
      const newProgress = Math.min(droneProgress + 0.0055 * simSpeed, 1);
      set({ missionTimeSec: nextTime, phaseElapsedSec: nextPhaseElapsed });
      if (newProgress !== droneProgress) {
        get().updateDroneProgress(newProgress);
      }
      if (newProgress >= 1) {
        get().advancePhase();
      }
      return;
    }

    // 4. Impact + Double-tap wave 2 timing (e.g. Minab School Strike) + Autoplay advance to Assessment
    if (phase === 'impact') {
      if (activeScenario.playoutType === 'double_tap_salvo' && doubleTapWave === 1) {
        const startSec = state.impactStartSec ?? missionTimeSec;
        const delay = activeScenario.doubleTapDelaySec ?? 4.0;
        if (nextTime - startSec >= delay) {
          set({
            missionTimeSec: nextTime,
            phaseElapsedSec: nextPhaseElapsed,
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
          return;
        }
      }

      if (autoPlayMode === 'auto' && nextPhaseElapsed >= (PHASE_DWELL_SEC.impact ?? 8.5)) {
        get().advancePhase();
        return;
      }

      set({ missionTimeSec: nextTime, phaseElapsedSec: nextPhaseElapsed });
      return;
    }

    set({ missionTimeSec: nextTime, phaseElapsedSec: nextPhaseElapsed });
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
