import type { Scenario } from './types';

/** Format latitude with accurate N/S hemisphere indicator */
export function formatLat(lat: number, decimals = 2): string {
  const dir = lat >= 0 ? 'N' : 'S';
  return `${Math.abs(lat).toFixed(decimals)}°${dir}`;
}

/** Format longitude with accurate E/W hemisphere indicator */
export function formatLng(lng: number, decimals = 2): string {
  const dir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lng).toFixed(decimals)}°${dir}`;
}

export interface CollateralSummary {
  displayValue: string;
  unitLabel: string;
  severity: 'critical' | 'high' | 'medium';
}

/**
 * Computes a factually accurate card summary for each scenario's collateral record
 * without double-counting nested subtotals (e.g. "Children killed" inside "Total killed")
 * or conflating wounded/detainees/system metrics with fatalities.
 */
export function getScenarioCollateralSummary(scenario: Scenario): CollateralSummary {
  const records = scenario.collateralEstimate ?? [];
  if (records.length === 0) {
    return { displayValue: 'UNKNOWN', unitLabel: 'unverified', severity: 'medium' };
  }

  // Non-lethal enforcement / detention scenario (e.g., ICE AI Surveillance)
  const hasDetained = records.some((r) => /detain|separated/i.test(r.type));
  if (hasDetained) {
    const separated = records.find((r) => /separated/i.test(r.type))?.count ?? 0;
    const detained = records.find((r) => /adults? detained/i.test(r.type))?.count ?? 0;
    const affected = separated + detained;
    return {
      displayValue: affected > 0 ? `${affected} FAMILY` : 'AFFECTED',
      unitLabel: 'detained / sep.',
      severity: 'high',
    };
  }

  // Explicit "Total killed" row (prevents double-counting child subtotals or wounded)
  const totalKilledRow = records.find((r) => /^total killed$/i.test(r.type));
  const totalWoundedRow = records.find((r) => /wounded/i.test(r.type));
  if (totalKilledRow) {
    return {
      displayValue: `${totalKilledRow.count}+ KILLED`,
      unitLabel: totalWoundedRow ? `${totalWoundedRow.count.toLocaleString()}+ wounded` : 'casualties',
      severity: 'critical',
    };
  }

  // Sum direct casualty rows (exclude combatants/confirmations/chain counts/wounded)
  const nonFatalPattern = /combatant|confirmed|humans in|military targets|wounded|identit/i;
  const killedRows = records.filter((r) => !nonFatalPattern.test(r.type));
  const killedSum = killedRows.reduce((sum, r) => sum + r.count, 0);
  const woundedCount = totalWoundedRow?.count ?? 0;

  if (killedSum > 0) {
    return {
      displayValue: `EST. ${killedSum}`,
      unitLabel: woundedCount > 0 ? `killed · ${woundedCount} wnd` : 'casualties',
      severity: killedSum > 3 ? 'critical' : 'high',
    };
  }

  // Fallback for "Confirmed casualties" / "Confirmed killed"
  const confirmedRow = records.find((r) => /casualties|killed/i.test(r.type));
  if (confirmedRow) {
    return {
      displayValue: `EST. ${confirmedRow.count}`,
      unitLabel: woundedCount > 0 ? `killed · ${woundedCount} wnd` : 'casualties',
      severity: confirmedRow.count > 3 ? 'critical' : 'high',
    };
  }

  return { displayValue: 'UNKNOWN', unitLabel: 'unverified', severity: 'medium' };
}

/** Formats a single collateral record line accurately without falsely appending "KILLED" */
export function formatCollateralRowValue(type: string, count: number): { text: string; isFatal: boolean } {
  const lower = type.toLowerCase();
  if (lower.includes('wound')) {
    return { text: `${count.toLocaleString()} WOUNDED`, isFatal: true };
  }
  if (lower.includes('detainee') || lower.includes('detained')) {
    return { text: `${count.toLocaleString()} DETAINED`, isFatal: true };
  }
  if (lower.includes('separated')) {
    return { text: `${count.toLocaleString()} SEPARATED`, isFatal: true };
  }
  if (
    lower.includes('combatant') ||
    lower.includes('identit') ||
    lower.includes('humans in') ||
    lower.includes('military targets')
  ) {
    return { text: `${count.toLocaleString()}`, isFatal: false };
  }
  if (lower.includes('killed') || lower.includes('casualt')) {
    return { text: `${count.toLocaleString()}`, isFatal: true };
  }
  return { text: `${count.toLocaleString()} KILLED`, isFatal: true };
}
