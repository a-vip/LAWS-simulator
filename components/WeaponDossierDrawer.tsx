'use client';
import { useSimulationStore } from '@/store/simulation';
import { getDossiersForScenario, WEAPON_DOSSIERS } from '@/lib/engine/weaponDossiers';
import { getLocalizedScenarioBrief } from '@/lib/engine/plainBriefs';
import { useLocale, useT } from '@/lib/i18n';
import { X, Cpu, ShieldAlert, ExternalLink, Crosshair, Database } from 'lucide-react';
import clsx from 'clsx';

export function WeaponDossierDrawer() {
  const t = useT();
  const locale = useLocale();
  const dossierOpen = useSimulationStore((s) => s.dossierOpen);
  const setDossierOpen = useSimulationStore((s) => s.setDossierOpen);
  const activeScenario = useSimulationStore((s) => s.activeScenario);

  if (!dossierOpen) return null;

  const plain = activeScenario ? getLocalizedScenarioBrief(activeScenario.id, locale) : null;

  const scenarioDossiers = activeScenario
    ? getDossiersForScenario(activeScenario.relatedWeaponIds ?? [])
    : [];
  const allDossiers = Object.values(WEAPON_DOSSIERS);
  const displayed = scenarioDossiers.length > 0 ? scenarioDossiers : allDossiers;

  return (
    <div
      className="fixed inset-0 z-[100000] flex justify-end font-mono"
      style={{ background: 'rgba(2, 6, 12, 0.72)', backdropFilter: 'blur(4px)' }}
      onClick={() => setDossierOpen(false)}
    >
      <div
        className="w-full max-w-md h-full bg-terminal-panel border-l border-terminal-blue/50 shadow-2xl flex flex-col overflow-hidden animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-terminal-border bg-black/50 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2 text-terminal-blue font-black text-xs tracking-widest">
              <Database className="w-4 h-4" />
              {t('dossiersTitle')}
            </div>
            <div className="text-[8.5px] text-terminal-text-faint mt-0.5">
              {t('dossiersSubPrefix')}{' '}
              {plain?.plainTitle ?? (activeScenario ? activeScenario.title : 'Global Registry')}
            </div>
          </div>
          <button
            onClick={() => setDossierOpen(false)}
            className="p-1.5 rounded border border-terminal-border text-terminal-text-dim hover:text-terminal-text hover:border-terminal-blue transition-colors cursor-pointer"
            title="Close Dossier Drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {displayed.map((w) => {
            const isHighAutonomy =
              w.autonomyLevel === 'Fully Autonomous Capability' ||
              w.autonomyLevel === 'Autonomous Terminal Guidance';
            return (
              <div
                key={w.id}
                className="bg-terminal-card border border-terminal-border rounded p-3 space-y-2 hover:border-terminal-blue/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-black text-terminal-text flex items-center gap-1.5">
                      <Crosshair className="w-3.5 h-3.5 text-terminal-blue shrink-0" />
                      {w.name}
                    </div>
                    <div className="text-[9px] text-terminal-text-dim mt-0.5">{w.type}</div>
                  </div>
                  <span
                    className={clsx(
                      'text-[7.5px] font-black px-1.5 py-0.5 rounded border uppercase shrink-0',
                      isHighAutonomy
                        ? 'bg-terminal-red-dim/40 border-terminal-red text-terminal-red'
                        : 'bg-terminal-amber-dim/30 border-terminal-amber text-terminal-amber'
                    )}
                  >
                    {w.autonomyLevel}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[8.5px] bg-black/30 rounded p-2 border border-terminal-border/50">
                  <div>
                    <span className="text-terminal-text-faint block text-[7.5px]">{t('dossierDev')}</span>
                    <span className="text-terminal-text font-bold">{w.developer}</span>
                  </div>
                  <div>
                    <span className="text-terminal-text-faint block text-[7.5px]">{t('dossierOrigin')}</span>
                    <span className="text-terminal-blue font-bold">{w.country}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-terminal-text-faint block text-[7.5px]">
                      {t('dossierStatus')}
                    </span>
                    <span className="text-terminal-amber font-bold">{w.deploymentStatus}</span>
                  </div>
                </div>

                <p className="text-[9.5px] text-terminal-text-dim leading-relaxed">{w.summary}</p>

                <div className="bg-terminal-red-dim/15 border border-terminal-red/40 rounded p-2 text-[8.5px] leading-snug">
                  <div className="flex items-center gap-1 text-terminal-red font-black uppercase text-[8px] mb-0.5">
                    <ShieldAlert className="w-3 h-3 shrink-0" />
                    {t('dossierIhlRisk')}
                  </div>
                  <div className="text-red-100/85">{w.ihlRisk}</div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-terminal-border/40 text-[8.5px]">
                  <span className="flex items-center gap-1 text-terminal-text-faint">
                    <Cpu className="w-3 h-3" />
                    ID: {w.id}
                  </span>
                  <a
                    href={w.dossierUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-terminal-blue hover:text-blue-300 font-bold"
                  >
                    {t('dossierPrimaryLink')} <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-terminal-border bg-black/40 flex items-center justify-between text-[8px] text-terminal-text-faint shrink-0">
          <span>OPEN-SOURCE REGISTRY: LAWS-OPEN-DATASET</span>
          <a
            href="https://aviperera.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-terminal-blue hover:underline flex items-center gap-1"
          >
            aviperera.com <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
