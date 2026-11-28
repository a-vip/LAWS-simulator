'use client';
import { useState } from 'react';
import { useSimulationStore } from '@/store/simulation';
import {
  Radio,
  Eye,
  AlertTriangle,
  Database,
  Clock,
  ChevronDown,
  ChevronUp,
  Layers,
} from 'lucide-react';
import clsx from 'clsx';

const SOURCE_STYLE: Record<string, { color: string; bg: string }> = {
  SIGINT: { color: '#0096ff', bg: 'rgba(0,150,255,0.14)' },
  'EO/IR': { color: '#00d47e', bg: 'rgba(0,212,126,0.14)' },
  SAR: { color: '#38bdf8', bg: 'rgba(56,189,248,0.14)' },
  'GEO-DB': { color: '#ffaa00', bg: 'rgba(255,170,0,0.14)' },
  BIOMETRIC: { color: '#f43f5e', bg: 'rgba(244,63,94,0.14)' },
  LPR: { color: '#a855f7', bg: 'rgba(168,85,247,0.14)' },
  OSINT: { color: '#f59e0b', bg: 'rgba(245,158,11,0.14)' },
  'SWARM-MESH': { color: '#ec4899', bg: 'rgba(236,72,153,0.14)' },
  'NC3-RADAR': { color: '#ff1a2e', bg: 'rgba(255,26,46,0.16)' },
};

export function SignalFusionPanel() {
  const activeScenario = useSimulationStore((s) => s.activeScenario);
  const phase = useSimulationStore((s) => s.phase);
  const ingestedSignalIds = useSimulationStore((s) => s.ingestedSignalIds);
  const lensMode = useSimulationStore((s) => s.lensMode);
  const toggleLensMode = useSimulationStore((s) => s.toggleLensMode);
  const missionTimeSec = useSimulationStore((s) => s.missionTimeSec);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showDecay, setShowDecay] = useState(true);

  if (!activeScenario || phase === 'idle') {
    return (
      <div className="bg-terminal-card border border-terminal-border rounded p-2.5 font-mono text-[9px] text-terminal-text-faint">
        <div className="flex items-center gap-1.5 text-terminal-text-dim font-bold tracking-widest mb-1">
          <Radio className="w-3 h-3 text-terminal-blue" />
          SIGNAL FUSION ENGINE
        </div>
        <div>Awaiting active telemetry feed to ingest real targeting signals.</div>
      </div>
    );
  }

  const signals = activeScenario.evidenceSignals ?? [];
  const ingestedSet = new Set(ingestedSignalIds);
  const timelineDecay = activeScenario.groundTruth?.timelineDecay ?? [];
  const isGroundTruth = lensMode === 'ground_truth';

  return (
    <div
      className={clsx(
        'bg-terminal-card border rounded p-2.5 font-mono space-y-2 transition-colors',
        isGroundTruth ? 'border-terminal-amber/60 bg-amber-950/15' : 'border-terminal-border'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <Radio
            className={clsx(
              'w-3 h-3 shrink-0',
              isGroundTruth ? 'text-terminal-amber' : 'text-terminal-blue animate-pulse'
            )}
          />
          <span
            className={clsx(
              'text-[9px] font-black tracking-widest truncate',
              isGroundTruth ? 'text-terminal-amber' : 'text-terminal-text-dim'
            )}
          >
            {isGroundTruth ? 'GROUND TRUTH AUDIT' : 'EVIDENCE FUSION'}
          </span>
        </div>
        <button
          onClick={toggleLensMode}
          className={clsx(
            'text-[8px] px-1.5 py-0.5 rounded border font-bold uppercase tracking-wider shrink-0 flex items-center gap-1 transition-colors cursor-pointer',
            isGroundTruth
              ? 'bg-terminal-amber/20 border-terminal-amber text-terminal-amber'
              : 'bg-terminal-blue/10 border-terminal-blue/40 text-terminal-blue hover:border-terminal-blue'
          )}
          title="Flip between what the targeting algorithm claims vs counter-forensic Ground Truth"
        >
          <Eye className="w-2.5 h-2.5" />
          {isGroundTruth ? 'TRUTH ON' : 'REVEAL TRUTH'}
        </button>
      </div>

      {/* Progress summary */}
      <div className="flex items-center justify-between text-[8px] text-terminal-text-faint border-b border-terminal-border/60 pb-1.5">
        <span>
          INGESTED:{' '}
          <strong className="text-terminal-text">
            {ingestedSignalIds.length}/{signals.length}
          </strong>
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-2.5 h-2.5" />
          T+{missionTimeSec.toFixed(1)}s
        </span>
      </div>

      {/* Signal cards */}
      <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
        {signals.map((sig) => {
          const isIngested = ingestedSet.has(sig.id);
          const srcStyle = SOURCE_STYLE[sig.source] ?? {
            color: '#94a3b8',
            bg: 'rgba(148,163,184,0.12)',
          };
          const isStale =
            sig.dataAge?.toUpperCase().includes('STALE') ||
            sig.dataAge?.toUpperCase().includes('OBSOLETE') ||
            sig.dataAge?.toUpperCase().includes('2016');
          const showTruth = isGroundTruth || expandedId === sig.id;

          return (
            <div
              key={sig.id}
              onClick={() => isIngested && setExpandedId(expandedId === sig.id ? null : sig.id)}
              className={clsx(
                'rounded border p-1.5 transition-all text-[8.5px]',
                !isIngested
                  ? 'border-terminal-border/30 bg-black/20 opacity-40'
                  : isGroundTruth && sig.isMisleading
                  ? 'border-terminal-red/50 bg-terminal-red-dim/15 cursor-pointer'
                  : 'border-terminal-border/80 bg-black/35 hover:border-terminal-blue/50 cursor-pointer'
              )}
            >
              <div className="flex items-center justify-between gap-1 mb-0.5">
                <span
                  className="text-[7.5px] font-black px-1 py-0.5 rounded uppercase tracking-wider"
                  style={{ color: srcStyle.color, background: srcStyle.bg }}
                >
                  {sig.source}
                </span>
                <div className="flex items-center gap-1">
                  {sig.dataAge && (
                    <span
                      className={clsx(
                        'text-[7px] px-1 rounded border font-bold uppercase',
                        isStale
                          ? 'border-terminal-red/60 bg-terminal-red-dim/30 text-terminal-red animate-pulse'
                          : 'border-terminal-border text-terminal-text-faint'
                      )}
                    >
                      {sig.dataAge}
                    </span>
                  )}
                  <span
                    className={clsx(
                      'text-[8px] font-black',
                      !isIngested
                        ? 'text-terminal-text-faint'
                        : sig.weightDelta > 0
                        ? 'text-terminal-amber'
                        : 'text-terminal-red'
                    )}
                  >
                    {sig.weightDelta > 0 ? `+${sig.weightDelta}%` : 'TRIG'}
                  </span>
                </div>
              </div>

              <div className={clsx('leading-snug', isIngested ? 'text-terminal-text' : 'text-terminal-text-faint')}>
                {isIngested ? sig.algorithmLabel : `Pending ingestion at T+${sig.triggerTimeSec}s…`}
              </div>

              {isIngested && showTruth && (
                <div className="mt-1.5 pt-1.5 border-t border-terminal-amber/30 bg-black/45 rounded p-1.5 text-[8px] leading-snug">
                  <div className="flex items-center gap-1 text-terminal-amber font-black uppercase text-[7.5px] mb-0.5">
                    <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                    {sig.isMisleading ? 'GROUND TRUTH CONTRADICTION' : 'FORENSIC CONTEXT'}
                  </div>
                  <div className="text-amber-100/90">{sig.groundTruthReality}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Intelligence Decay Timeline (e.g., Minab 2016 → 2026) */}
      {timelineDecay.length > 0 && (
        <div className="border-t border-terminal-border pt-2 space-y-1">
          <button
            onClick={() => setShowDecay(!showDecay)}
            className="w-full flex items-center justify-between text-[8px] font-black text-terminal-amber uppercase tracking-wider cursor-pointer"
          >
            <span className="flex items-center gap-1">
              <Database className="w-2.5 h-2.5" />
              DATABASE DECAY TIMELINE
            </span>
            {showDecay ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {showDecay && (
            <div className="space-y-1 pl-1 border-l border-terminal-amber/40">
              {timelineDecay.map((item, idx) => (
                <div key={idx} className="text-[7.5px] leading-snug bg-black/30 rounded p-1.5">
                  <div className="font-black text-terminal-amber">{item.year}</div>
                  <div className="text-terminal-green">
                    <span className="text-terminal-text-faint">REALITY:</span> {item.physicalReality}
                  </div>
                  <div className="text-terminal-red">
                    <span className="text-terminal-text-faint">DB LABEL:</span> {item.databaseState}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Ground truth headline summary */}
      {isGroundTruth && activeScenario.groundTruth && (
        <div className="border border-terminal-amber/50 bg-terminal-amber-dim/15 rounded p-2 text-[8px] space-y-1">
          <div className="flex items-center gap-1 text-terminal-amber font-black uppercase">
            <Layers className="w-3 h-3 shrink-0" />
            COUNTER-FORENSIC SUMMARY
          </div>
          <div className="text-amber-100 font-bold leading-snug">
            {activeScenario.groundTruth.headline}
          </div>
          <div className="text-terminal-text-dim leading-snug">
            {activeScenario.groundTruth.intelligenceFailure}
          </div>
        </div>
      )}
    </div>
  );
}
