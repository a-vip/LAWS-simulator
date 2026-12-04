'use client';
import { useSimulationStore } from '@/store/simulation';
import { getScenarioProvenance } from '@/lib/engine/choreography';
import { getLocalizedScenarioBrief } from '@/lib/engine/plainBriefs';
import { useLocale, useT } from '@/lib/i18n';
import { X, ShieldCheck, Compass, ExternalLink, AlertCircle, BookOpenCheck } from 'lucide-react';

/**
 * Tier 1 Credibility Upgrade: Epistemological Provenance & Scale Methodology Ledger.
 * Explicitly separates verified OSINT/UN evidence from spatial/temporal modeling
 * so defense attachés, UN diplomats, and legal experts can audit every element.
 */
export function ForensicProvenanceDrawer() {
  const t = useT();
  const locale = useLocale();
  const activeScenario = useSimulationStore((s) => s.activeScenario);
  const provenanceOpen = useSimulationStore((s) => s.provenanceOpen);
  const setProvenanceOpen = useSimulationStore((s) => s.setProvenanceOpen);

  if (!provenanceOpen || !activeScenario) return null;

  const prov = getScenarioProvenance(activeScenario.id);
  const plain = getLocalizedScenarioBrief(activeScenario.id, locale);

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 font-sans"
      onClick={() => setProvenanceOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-2xl border border-white/20 bg-[#070c16] shadow-2xl overflow-hidden animate-fade-in"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-start justify-between gap-3 bg-white/[0.02]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono text-[9.5px] font-black tracking-wider">
                <BookOpenCheck className="w-3 h-3" />
                {t('provTitle')}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300 font-mono text-[9.5px] font-bold">
                {prov.classification}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 font-mono text-[9.5px] font-bold">
                {prov.coordAccuracy}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
              {plain?.plainTitle ?? activeScenario.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              {activeScenario.location.lat.toFixed(5)}°N, {activeScenario.location.lng.toFixed(5)}°E · {activeScenario.theater} ({activeScenario.year})
            </p>
          </div>
          <button
            onClick={() => setProvenanceOpen(false)}
            className="p-1.5 rounded-lg border border-white/15 text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            aria-label="Close evidence ledger"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
          {/* 1. Verified Documentary Record */}
          <section className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-4 space-y-2">
            <div className="flex items-center gap-2 font-mono text-[10.5px] font-black text-emerald-300 tracking-wider uppercase">
              <ShieldCheck className="w-4 h-4" />
              {t('provSec1')}
            </div>
            <ul className="space-y-2 text-[13px] text-slate-100 leading-relaxed">
              {prov.verifiedFacts.map((fact, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold mt-0.5">✓</span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 2. Spatial Scale & Modeled Reconstruction Transparency */}
          <section className="rounded-xl border border-amber-500/30 bg-amber-950/15 p-4 space-y-2">
            <div className="flex items-center gap-2 font-mono text-[10.5px] font-black text-amber-300 tracking-wider uppercase">
              <Compass className="w-4 h-4" />
              {t('provSec2')}
            </div>
            <p className="text-[13px] text-amber-50/95 leading-relaxed">
              {prov.spatialScaleNote}
            </p>
            <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed pt-1">
              {prov.reconstructedElements.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Primary Citations */}
          <section className="space-y-2">
            <div className="font-mono text-[10.5px] font-black text-sky-300 tracking-wider uppercase">
              {t('provSec3')}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {prov.primaryCitations.map((c, idx) => (
                <a
                  key={idx}
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] hover:border-sky-400/40 px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors"
                >
                  <div>
                    <div className="text-[13px] font-semibold text-white">{c.title}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {c.org} · {c.year}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-sky-400 shrink-0" />
                </a>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-white/10 bg-black/40 flex items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>{t('provFooter')}</span>
          <button
            onClick={() => setProvenanceOpen(false)}
            className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-mono text-[10.5px] font-bold cursor-pointer"
          >
            {t('provClose')}
          </button>
        </div>
      </div>
    </div>
  );
}

