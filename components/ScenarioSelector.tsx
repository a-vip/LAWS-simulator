'use client';
import { SCENARIOS } from '@/lib/scenarios';
import { getLocalizedScenarioBrief } from '@/lib/engine/plainBriefs';
import { SCENARIO_THUMBNAILS } from '@/lib/scenarioThumbnails';
import { useSimulationStore } from '@/store/simulation';
import { useLocale, useT } from '@/lib/i18n';
import clsx from 'clsx';
import { Play, AlertTriangle, Sparkles } from 'lucide-react';

export function ScenarioSelector() {
  const t = useT();
  const locale = useLocale();
  const { loadScenario, activeScenario, phase, resetSimulation } = useSimulationStore();

  const documented = SCENARIOS.filter((s) => s.era === 'documented');
  const horizon = SCENARIOS.filter((s) => s.era === 'horizon_2027_2030');

  const renderItem = (scenario: (typeof SCENARIOS)[number]) => {
    const isActive = activeScenario?.id === scenario.id;
    const isHorizon = scenario.era === 'horizon_2027_2030';
    const plain = getLocalizedScenarioBrief(scenario.id, locale);
    const thumb = SCENARIO_THUMBNAILS[scenario.id];
    return (
      <button
        key={scenario.id}
        onClick={() => loadScenario(scenario)}
        className={clsx(
          'w-full text-start rounded-lg border p-2 transition-all group cursor-pointer flex items-center gap-2.5',
          isActive
            ? isHorizon
              ? 'border-purple-400 bg-purple-950/35'
              : 'border-terminal-green bg-terminal-green-dim/30'
            : 'border-white/10 bg-[#090f1b] hover:border-white/25 hover:bg-white/[0.04]'
        )}
      >
        {thumb && (
          <img
            src={thumb}
            alt=""
            className="w-16 h-10 rounded object-cover shrink-0 border border-white/10 opacity-90 group-hover:opacity-100"
            loading="lazy"
          />
        )}
        <div className="flex-1 min-w-0 font-sans">
          <div
            className={clsx(
              'text-[11.5px] font-bold truncate leading-snug',
              isActive
                ? isHorizon
                  ? 'text-purple-300'
                  : 'text-terminal-green'
                : 'text-slate-100 group-hover:text-white'
            )}
          >
            {plain?.plainTitle ?? scenario.title}
          </div>
          <div className="text-[9.5px] font-mono text-slate-400 mt-0.5 truncate">
            {scenario.theater} · {scenario.year}
          </div>
          <div className="text-[8.5px] font-mono text-sky-400 truncate mt-0.5">
            {plain?.realWeaponLabel ?? scenario.playoutType.replace(/_/g, ' ')}
          </div>
        </div>
        <Play
          className={clsx(
            'w-3.5 h-3.5 shrink-0 transition-colors',
            isActive ? 'text-terminal-green' : 'text-slate-500 group-hover:text-white'
          )}
        />
      </button>
    );
  };

  return (
    <div className="bg-[#060b14] border border-white/10 rounded-xl p-2.5">
      <div className="flex items-center justify-between mb-2 font-mono">
        <span className="text-[10px] tracking-widest text-slate-300 font-bold">
          {t('missionsCountTitle')} ({SCENARIOS.length})
        </span>
        {phase !== 'idle' && (
          <button
            onClick={resetSimulation}
            className="text-[9px] border border-white/15 text-slate-300 px-2 py-0.5 rounded hover:border-white/30 hover:text-white transition-colors cursor-pointer"
          >
            {t('resetBtn')}
          </button>
        )}
      </div>

      <div className="space-y-1.5 max-h-[calc(100vh-195px)] overflow-y-auto pr-1">
        <div className="text-[8.5px] font-mono font-black text-terminal-green tracking-widest uppercase px-1">
          {t('documentedTab')} ({documented.length})
        </div>
        {documented.map(renderItem)}

        <div className="text-[8.5px] font-mono font-black text-purple-300 tracking-widest uppercase px-1 pt-2 flex items-center gap-1">
          <Sparkles className="w-2.5 h-2.5" />
          {t('horizonTab')} ({horizon.length})
        </div>
        {horizon.map(renderItem)}
      </div>

      <div className="mt-2.5 pt-2 border-t border-white/10 flex gap-1.5 text-[9.5px] font-sans text-amber-200/80">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-terminal-amber" />
        <span>{t('selectorDisclosure')}</span>
      </div>
    </div>
  );
}
