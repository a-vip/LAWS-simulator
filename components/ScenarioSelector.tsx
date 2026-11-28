'use client';
import { SCENARIOS } from '@/lib/scenarios';
import { useSimulationStore } from '@/store/simulation';
import clsx from 'clsx';
import { Play, AlertTriangle, Sparkles } from 'lucide-react';

export function ScenarioSelector() {
  const { loadScenario, activeScenario, phase, resetSimulation } = useSimulationStore();

  const documented = SCENARIOS.filter((s) => s.era === 'documented');
  const horizon = SCENARIOS.filter((s) => s.era === 'horizon_2027_2030');

  const renderItem = (scenario: (typeof SCENARIOS)[number]) => {
    const isActive = activeScenario?.id === scenario.id;
    const isHorizon = scenario.era === 'horizon_2027_2030';
    return (
      <button
        key={scenario.id}
        onClick={() => loadScenario(scenario)}
        className={clsx(
          'w-full text-left rounded border p-2 transition-all text-[9.5px] group cursor-pointer',
          isActive
            ? isHorizon
              ? 'border-purple-400 bg-purple-950/35'
              : 'border-terminal-green bg-terminal-green-dim/30'
            : 'border-terminal-border bg-terminal-panel hover:border-terminal-border-bright hover:bg-terminal-card'
        )}
      >
        <div className="flex items-start justify-between gap-1.5">
          <div className="flex-1 min-w-0">
            <div
              className={clsx(
                'font-bold truncate',
                isActive
                  ? isHorizon
                    ? 'text-purple-300'
                    : 'text-terminal-green'
                  : 'text-terminal-text group-hover:text-terminal-text-header'
              )}
            >
              {scenario.title}
            </div>
            <div className="text-[8px] text-terminal-text-faint mt-0.5 truncate">
              {scenario.theater} · {scenario.year}
            </div>
          </div>
          <Play
            className={clsx(
              'w-3 h-3 shrink-0 mt-0.5 transition-colors',
              isActive ? 'text-terminal-green' : 'text-terminal-text-faint group-hover:text-terminal-text'
            )}
          />
        </div>
        <div className="mt-1 flex items-center justify-between gap-1 text-[7.5px]">
          <span className="text-terminal-blue uppercase font-bold truncate">
            ⚡ {scenario.playoutType.replace(/_/g, ' ')}
          </span>
          <span className="text-terminal-text-faint shrink-0">
            {scenario.evidenceSignals.length} sig
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="bg-terminal-card border border-terminal-border rounded p-2.5 font-mono">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[9.5px] tracking-widest text-terminal-text-dim font-bold">
          MISSIONS ({SCENARIOS.length})
        </span>
        {phase !== 'idle' && (
          <button
            onClick={resetSimulation}
            className="text-[8.5px] border border-terminal-border text-terminal-text-dim px-2 py-0.5 rounded hover:border-terminal-text-dim hover:text-terminal-text transition-colors cursor-pointer"
          >
            RESET
          </button>
        )}
      </div>

      <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
        <div className="text-[8px] font-black text-terminal-green tracking-widest uppercase px-1">
          DOCUMENTED ({documented.length})
        </div>
        {documented.map(renderItem)}

        <div className="text-[8px] font-black text-purple-300 tracking-widest uppercase px-1 pt-2 flex items-center gap-1">
          <Sparkles className="w-2.5 h-2.5" />
          HORIZON 2027–2030 ({horizon.length})
        </div>
        {horizon.map(renderItem)}
      </div>

      <div className="mt-2 pt-2 border-t border-terminal-border flex gap-1.5 text-[8.5px] text-terminal-amber/80">
        <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
        <span>Documented incidents and R&amp;D-grounded projections separated clearly for legal rigor.</span>
      </div>
    </div>
  );
}
