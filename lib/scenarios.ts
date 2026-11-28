import { MISSION_SCENARIOS } from './engine/scenariosEngine';
import type { MissionScenario } from './engine/types';

export const SCENARIOS: MissionScenario[] = MISSION_SCENARIOS;

export const getScenarioById = (id: string): MissionScenario | null =>
  SCENARIOS.find((s) => s.id === id) ?? null;
