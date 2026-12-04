'use client';
import { useState, useEffect } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { useT } from '@/lib/i18n';
import { AlertTriangle, X } from 'lucide-react';

/**
 * Clean, non-blocking threshold alert toast so the 3D map and FloatingStoryDock
 * remain 100% unobstructed on Desktop and Mobile.
 */
export function AlertOverlay() {
  const t = useT();
  const phase = useSimulationStore((s) => s.phase);
  const viewMode = useSimulationStore((s) => s.viewMode);
  const activeModule = useSimulationStore((s) => s.activeModule);
  const activeScenario = useSimulationStore((s) => s.activeScenario);
  const confidenceScore = useSimulationStore((s) => s.confidenceScore);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setDismissed(false);
  }, [phase, activeScenario?.id]);

  if (
    activeModule !== 'hub' ||
    viewMode === 'dashboard' ||
    phase !== 'alert_threshold' ||
    !activeScenario ||
    dismissed
  ) {
    return null;
  }

  const isIndiscriminate = activeScenario.confidenceThreshold <= 0;

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] w-[92%] max-w-lg pointer-events-auto animate-fade-in font-mono">
      <div className="rounded-xl border-2 border-terminal-red bg-[#1a0508]/95 backdrop-blur-xl shadow-2xl px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <AlertTriangle className="w-5 h-5 text-terminal-red shrink-0 animate-pulse" />
          <div className="min-w-0">
            <div className="text-[10.5px] font-black text-terminal-red tracking-wider uppercase">
              {isIndiscriminate
                ? t('alertIndiscriminate')
                : `${t('alertThresholdCrossed')} (${confidenceScore.toFixed(0)}% ${t('alertConfidenceSuffix')})`}
            </div>
            <div className="text-[11px] text-red-100/90 font-sans truncate">
              {isIndiscriminate
                ? t('alertZeroVisual')
                : `${Math.max(0, 100 - Math.round(confidenceScore))}${t('alertWrongChanceSuffix')}`}
            </div>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded text-red-200 hover:text-white cursor-pointer shrink-0"
          aria-label="Dismiss alert banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
