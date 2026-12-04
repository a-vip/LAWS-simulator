'use client';
import { useState, useEffect } from 'react';
import { SystemHeader } from '@/components/SystemHeader';
import { Map3DView } from '@/components/Map3DView';
import { FloatingStoryDock } from '@/components/FloatingStoryDock';
import { EoirVisionPod } from '@/components/EoirVisionPod';
import { ForensicProvenanceDrawer } from '@/components/ForensicProvenanceDrawer';
import { ScenarioSelector } from '@/components/ScenarioSelector';
import { TargetIntelPanel } from '@/components/TargetIntelPanel';
import { ConfidenceDisplay } from '@/components/ConfidenceDisplay';
import { SignalFusionPanel } from '@/components/SignalFusionPanel';
import { AlertFeed } from '@/components/AlertFeed';
import { AlertOverlay } from '@/components/AlertOverlay';
import { AssessmentScreen } from '@/components/AssessmentScreen';
import { SimulationTicker } from '@/components/SimulationTicker';
import { KioskMode } from '@/components/KioskMode';
import { PresenterPanel } from '@/components/PresenterPanel';
import { WeaponDossierDrawer } from '@/components/WeaponDossierDrawer';
import { CommandDashboard } from '@/components/CommandDashboard';
import { TargetPipeline } from '@/components/modules/TargetPipeline';
import { LavenderModule } from '@/components/modules/LavenderModule';
import { HabsoraModule } from '@/components/modules/HabsoraModule';
import { WheresDaddyModule } from '@/components/modules/WheresDaddyModule';
import { HumanLoopModule } from '@/components/modules/HumanLoopModule';
import { ComplianceModule } from '@/components/modules/ComplianceModule';
import { OperatorGauntlet } from '@/components/modules/OperatorGauntlet';
import { LocalDeployModule } from '@/components/modules/LocalDeployModule';
import { AutonomyRatchetModule } from '@/components/modules/AutonomyRatchetModule';
import { useSimulationStore, PHASE_ORDER, type LensMode } from '@/store/simulation';
import { useT } from '@/lib/i18n';
import { getScenarioById } from '@/lib/scenarios';
import type { SimPhase } from '@/lib/types';
import { X } from 'lucide-react';

export default function Home() {
  const t = useT();
  const viewMode = useSimulationStore((s) => s.viewMode);
  const activeModule = useSimulationStore((s) => s.activeModule);
  const loadScenario = useSimulationStore((s) => s.loadScenario);
  const setActiveModule = useSimulationStore((s) => s.setActiveModule);
  const [openDrawer, setOpenDrawer] = useState<'missions' | 'evidence' | null>(null);

  // Tier 1: Shareable Deep-Link Bootloader (?scenario=...&step=...&lens=...&mode=auto OR ?deploy=geneva&doctrine=habsora OR ?module=ratchet)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const deployCity = params.get('deploy');
    if (deployCity) {
      setActiveModule('local');
      return;
    }
    const mod = params.get('module');
    if (mod && ['gauntlet', 'local', 'ratchet', 'pipeline', 'lavender', 'habsora', 'daddy', 'human', 'compliance'].includes(mod)) {
      setActiveModule(mod);
      return;
    }
    const scId = params.get('scenario');
    if (scId) {
      const sc = getScenarioById(scId);
      if (sc) {
        const rawStep = params.get('step') as SimPhase | null;
        const validPhase = rawStep && PHASE_ORDER.includes(rawStep) ? rawStep : 'scanning';
        const rawLens = params.get('lens') as LensMode | null;
        const validLens: LensMode = rawLens === 'ground_truth' ? 'ground_truth' : 'killchain';
        const autoMode = params.get('mode') === 'auto' ? 'auto' : 'guided';
        loadScenario(sc, { phase: validPhase, lens: validLens, autoPlayMode: autoMode });
      }
    }
  }, [loadScenario, setActiveModule]);

  const renderModule = () => {
    switch (activeModule) {
      case 'gauntlet':   return <OperatorGauntlet />;
      case 'local':      return <LocalDeployModule />;
      case 'ratchet':    return <AutonomyRatchetModule />;
      case 'pipeline':   return <TargetPipeline />;
      case 'lavender':   return <LavenderModule />;
      case 'habsora':    return <HabsoraModule />;
      case 'daddy':      return <WheresDaddyModule />;
      case 'human':      return <HumanLoopModule />;
      case 'compliance': return <ComplianceModule />;
      default:           return null;
    }
  };

  const isModuleView = activeModule !== 'hub';

  return (
    <div className="flex flex-col h-[100dvh] w-screen overflow-hidden bg-terminal-bg">
      <SimulationTicker />
      <KioskMode />
      <PresenterPanel />
      <WeaponDossierDrawer />
      <ForensicProvenanceDrawer />

      {/* Top bar */}
      <SystemHeader />

      {/* Main viewport */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative z-0">
        {isModuleView ? (
          <div className="flex-1 min-h-0 overflow-hidden">{renderModule()}</div>
        ) : viewMode === 'dashboard' ? (
          <CommandDashboard />
        ) : (
          /* ── FULL-BLEED CINEMA SIMULATION STAGE ─────────────────────── */
          <main className="relative flex-1 w-full h-full overflow-hidden">
            <Map3DView
              className="w-full h-full"
              onOpenDrawer={(d) => setOpenDrawer(openDrawer === d ? null : d)}
            />

            {/* Interactive EO/IR AI Vision vs. Ground Reality PiP Split Slider */}
            <EoirVisionPod />

            {/* Floating Bottom Story & Action Dock (clean, minimal, plain-English, back/forward + auto-demo) */}
            <div className="absolute bottom-2.5 sm:bottom-4 inset-x-0 z-30 pointer-events-none">
              <FloatingStoryDock />
            </div>

            {/* Slide-Over Drawers for Missions / Evidence */}
            {openDrawer && (
              <div
                className="fixed inset-x-0 top-12 bottom-0 z-[70] flex bg-black/55 backdrop-blur-[2px]"
                style={{ justifyContent: openDrawer === 'missions' ? 'flex-start' : 'flex-end' }}
                onClick={() => setOpenDrawer(null)}
              >
                <div
                  className="w-full max-w-sm h-full bg-[#060b14]/95 border-white/15 shadow-2xl flex flex-col overflow-hidden animate-fade-in"
                  style={{
                    borderRightWidth: openDrawer === 'missions' ? 1 : 0,
                    borderLeftWidth: openDrawer === 'evidence' ? 1 : 0,
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between font-mono shrink-0">
                    <span className="text-xs font-black tracking-widest text-sky-300 uppercase">
                      {openDrawer === 'missions' ? t('drawerMissionsTitle') : t('drawerEvidenceTitle')}
                    </span>
                    <button
                      onClick={() => setOpenDrawer(null)}
                      className="p-1.5 rounded-lg border border-white/15 text-slate-300 hover:text-white cursor-pointer"
                      aria-label="Close panel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3 space-y-3">
                    {openDrawer === 'missions' ? (
                      <>
                        <ScenarioSelector />
                        <TargetIntelPanel />
                      </>
                    ) : (
                      <>
                        <ConfidenceDisplay />
                        <SignalFusionPanel />
                        <AlertFeed />
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </main>
        )}
      </div>

      {/* Modal overlays */}
      <AlertOverlay />
      <AssessmentScreen />
    </div>
  );
}
