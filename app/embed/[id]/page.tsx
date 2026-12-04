'use client';
import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { getScenarioById, SCENARIOS } from '@/lib/scenarios';
import { getLocalizedScenarioBrief } from '@/lib/engine/plainBriefs';
import { useI18nStore, useLocale } from '@/lib/i18n';
import { useSimulationStore } from '@/store/simulation';
import { Map3DView } from '@/components/Map3DView';
import { FloatingStoryDock } from '@/components/FloatingStoryDock';
import { SimulationTicker } from '@/components/SimulationTicker';
import { AssessmentScreen } from '@/components/AssessmentScreen';
import { WeaponDossierDrawer } from '@/components/WeaponDossierDrawer';
import { ExternalLink } from 'lucide-react';

export default function EmbedScenarioPage() {
  const params = useParams();
  const rawId = typeof params?.id === 'string' ? params.id : '';
  const loadScenario = useSimulationStore((s) => s.loadScenario);
  const activeScenario = useSimulationStore((s) => s.activeScenario);
  const initFromClient = useI18nStore((s) => s.initFromClient);
  const locale = useLocale();

  useEffect(() => {
    initFromClient();
  }, [initFromClient]);

  useEffect(() => {
    const sc = getScenarioById(rawId) ?? SCENARIOS[0];
    if (sc && activeScenario?.id !== sc.id) {
      loadScenario(sc);
    }
  }, [rawId, loadScenario, activeScenario?.id]);

  return (
    <div className="flex flex-col h-[100dvh] w-screen overflow-hidden bg-terminal-bg font-mono">
      <SimulationTicker />
      <WeaponDossierDrawer />
      <AssessmentScreen />

      <div className="flex-1 relative min-h-0">
        <Map3DView className="w-full h-full" hideDrawerTriggers />
        <div className="absolute bottom-2.5 inset-x-0 z-30 pointer-events-none">
          <FloatingStoryDock compact />
        </div>
      </div>

      <div className="shrink-0 px-3 py-1.5 bg-black border-t border-white/10 flex items-center justify-between text-[9px] text-slate-400">
        <span className="truncate">
          LAWS-SIM: <strong className="text-white">{(activeScenario ? getLocalizedScenarioBrief(activeScenario.id, locale)?.plainTitle : null) ?? activeScenario?.title ?? 'LAWS-SIM'}</strong>
        </span>
        <a
          href="https://sim.sovdash.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sky-400 hover:underline flex items-center gap-1 font-bold shrink-0 ml-2"
        >
          sim.sovdash.com <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </div>
    </div>
  );
}
