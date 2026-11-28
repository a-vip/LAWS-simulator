import type { Scenario, LatLng } from '../types';

export type ScenarioEra = 'documented' | 'horizon_2027_2030';

export type PlayoutArchetype =
  | 'drone_patrol_strike'
  | 'convoy_intercept'
  | 'double_tap_salvo'
  | 'swarm_convergence'
  | 'mass_rf_detonation'
  | 'ew_terminal_lock'
  | 'domestic_raid'
  | 'flash_war_escalation';

export type EntityKind =
  | 'uav_recon'
  | 'uav_strike'
  | 'fpv_ai_drone'
  | 'loitering_munition'
  | 'swarm_node'
  | 'cruise_missile'
  | 'vehicle_civilian'
  | 'vehicle_convoy'
  | 'enforcement_unit'
  | 'person_tracked'
  | 'civilian_group'
  | 'rf_relay';

/** A real algorithmic input signal that drives the confidence score mathematically */
export interface EvidenceSignal {
  id: string;
  triggerTimeSec: number; // simulation time (0–45s) when signal ingests
  source: 'SIGINT' | 'EO/IR' | 'SAR' | 'GEO-DB' | 'BIOMETRIC' | 'LPR' | 'OSINT' | 'SWARM-MESH' | 'NC3-RADAR';
  algorithmLabel: string; // What the targeting AI claims
  weightDelta: number;    // Confidence percentage contribution (can be 0 for indiscriminate)
  dataAge?: string;       // e.g. "STALE: 2016 DB", "LIVE: 12ms", "14-DAY METADATA"
  groundTruthReality: string; // Counter-forensic reality behind this signal
  isMisleading: boolean;
}

/** A real actor moving on the geospatial canvas along timestamped waypoints */
export interface SimEntityDef {
  id: string;
  label: string;
  groundTruthLabel: string;
  kind: EntityKind;
  color: string;
  waypoints: (LatLng & { tNorm: number; note?: string })[]; // tNorm 0..1 across scenario lifecycle
  isPrimary?: boolean;
}

/** Counter-forensic Ground Truth breakdown shown in Ground Truth lens & post-strike rupture */
export interface GroundTruthDossier {
  headline: string;
  machineSaw: string[];
  groundReality: string[];
  intelligenceFailure: string;
  humanStories: { label: string; detail: string }[];
  counterfactualOutcome: string;
  timelineDecay?: { year: string; physicalReality: string; databaseState: string }[];
}

export interface EWJammingZone {
  center: LatLng;
  radiusMeters: number;
  label: string;
  jamStartPhase: string;
}

export interface MissionScenario extends Scenario {
  era: ScenarioEra;
  theater: string;
  year: string;
  categoryColumn: 'surveillance' | 'legal-audit' | 'active-execution' | 'horizon';
  playoutType: PlayoutArchetype;
  evidenceSignals: EvidenceSignal[];
  groundTruth: GroundTruthDossier;
  entities?: SimEntityDef[];
  ewJammingZone?: EWJammingZone;
  detonationSpreadCount?: number; // For mass RF / swarm multi-impacts
  doubleTapDelaySec?: number;     // For Minab double-tap playout
  relatedWeaponIds: string[];     // Links to weaponDossiers.ts / laws-open-dataset
  canHumanAbort: boolean;         // False for fully autonomous / EW-severed terminal lock
  abortBlockedReason?: string;
}
