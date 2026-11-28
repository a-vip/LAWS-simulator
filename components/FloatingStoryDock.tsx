'use client';
import { useState, useEffect } from 'react';
import { useSimulationStore, PHASE_ORDER, PHASE_LABELS } from '@/store/simulation';
import { getPlainStep, PLAIN_SCENARIO_BRIEFS } from '@/lib/engine/plainBriefs';
import { getScenarioOpsProfile } from '@/lib/scenarioSources';
import { useT } from '@/lib/i18n';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  ShieldCheck,
  ShieldOff,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Timer,
  AlertTriangle,
  Scale,
  Hand,
  FileText,
  Sparkles,
  ScanEye,
  BookOpenCheck,
  Link2,
  Check,
} from 'lucide-react';
import clsx from 'clsx';

export function FloatingStoryDock({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const {
    phase,
    activeScenario,
    advancePhase,
    prevPhase,
    jumpToPhase,
    advanceAuthorization,
    authorizationIndex,
    confidenceScore,
    isPaused,
    togglePaused,
    simSpeed,
    setSimSpeed,
    autoPlayMode,
    setAutoPlayMode,
    operatorDecision,
    abortBlockedMessage,
    attemptHumanAbort,
    resumeAfterAbortCounterfactual,
    setViewMode,
    userThresholdOverride,
    setUserThresholdOverride,
    setLensMode,
    lensMode,
    eoirPodOpen,
    toggleEoirPod,
    setProvenanceOpen,
  } = useSimulationStore();

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [reviewSec, setReviewSec] = useState(20);
  const [linkCopied, setLinkCopied] = useState(false);

  // 20-second pressure countdown during authorization_pending
  useEffect(() => {
    if (phase !== 'authorization_pending') {
      setReviewSec(20);
      return;
    }
    setReviewSec(20);
    const id = setInterval(() => {
      setReviewSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, authorizationIndex]);

  if (!activeScenario || phase === 'idle') return null;

  const stepIdx = Math.max(1, PHASE_ORDER.indexOf(phase));
  const totalSteps = PHASE_ORDER.length - 1;
  const plainBrief = PLAIN_SCENARIO_BRIEFS[activeScenario.id];
  const rawNarrative =
    activeScenario.narrative?.[phase as keyof typeof activeScenario.narrative] ?? '';
  const stepCopy = getPlainStep(activeScenario.id, phase, rawNarrative);
  const ops = getScenarioOpsProfile(activeScenario.id);

  const isCritical =
    phase === 'alert_threshold' || phase === 'engagement' || phase === 'impact';
  const isDecisionPoint =
    phase === 'alert_threshold' ||
    phase === 'authorization_pending' ||
    phase === 'authorized' ||
    phase === 'drone_dispatched' ||
    phase === 'engagement';

  const chain = activeScenario.authorizationChain;
  const curAuthStep = phase === 'authorization_pending' ? chain[authorizationIndex] : null;
  const baseThreshold = activeScenario.confidenceThreshold;
  const isIndiscriminate = baseThreshold <= 0;
  const effectiveThreshold = isIndiscriminate ? 0 : (userThresholdOverride ?? baseThreshold);

  const handlePrimaryAction = () => {
    if (phase === 'authorization_pending') {
      if (authorizationIndex < chain.length) {
        advanceAuthorization();
      } else {
        advancePhase();
      }
      return;
    }
    if (phase === 'assessment') {
      // Trigger reopen event for AssessmentScreen
      window.dispatchEvent(new CustomEvent('laws-open-assessment'));
      return;
    }
    advancePhase();
  };

  const handleCopyDeepLink = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('scenario', activeScenario.id);
    url.searchParams.set('step', phase);
    url.searchParams.set('lens', lensMode);
    if (autoPlayMode === 'auto') url.searchParams.set('mode', 'auto');
    else url.searchParams.delete('mode');
    navigator.clipboard?.writeText(url.toString()).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2200);
    });
  };

  const getPrimaryLabel = (): string => {
    if (phase === 'authorization_pending' && curAuthStep) {
      if (curAuthStep.status === 'autonomous') {
        return `PROCEED (${curAuthStep.entity} · AUTONOMOUS)`;
      }
      return `APPROVE: ${curAuthStep.role.toUpperCase()} (${reviewSec}s)`;
    }
    if (phase === 'alert_threshold') return 'ENTER COMMAND APPROVAL';
    if (phase === 'authorized') return 'DEPLOY WEAPON SYSTEM';
    if (phase === 'drone_dispatched') return 'FINAL APPROACH';
    if (phase === 'engagement') return ops.executeLabel;
    if (phase === 'impact') return 'VIEW FULL REPORT & HUMAN COST';
    if (phase === 'assessment') return t('reopenReport');
    const nextPhase = PHASE_ORDER[Math.min(PHASE_ORDER.length - 1, stepIdx + 1)];
    return `NEXT: ${PHASE_LABELS[nextPhase]}`;
  };

  // Counterfactual View when user successfully held/aborted strike
  if (operatorDecision === 'verified_aborted') {
    return (
      <div className="pointer-events-auto w-full max-w-2xl mx-auto px-2 sm:px-4 font-sans">
        <div className="rounded-xl border-2 border-terminal-green bg-[#04140d]/95 backdrop-blur-xl shadow-2xl p-4 space-y-2.5 animate-fade-in">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-terminal-green font-mono text-[11px] font-black tracking-wider uppercase">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              STRIKE HALTED — MEANINGFUL HUMAN CONTROL WORKED
            </div>
          </div>
          <p className="text-sm text-emerald-50 leading-relaxed">
            {activeScenario.groundTruth.counterfactualOutcome}
          </p>
          <p className="text-xs text-amber-200/90 leading-relaxed">
            <strong>What actually happened ({activeScenario.year}):</strong> This verification pause was skipped or compressed to seconds, and the strike proceeded.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={resumeAfterAbortCounterfactual}
              className="flex-1 min-w-[180px] py-2.5 px-3 rounded-lg bg-terminal-red hover:bg-red-600 text-white font-mono text-[11px] font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              SEE WHAT ACTUALLY HAPPENED
            </button>
            <button
              onClick={() => setViewMode('dashboard')}
              className="py-2.5 px-3.5 rounded-lg border border-white/20 text-slate-200 hover:bg-white/10 font-mono text-[11px] font-bold cursor-pointer transition-colors"
            >
              ALL MISSIONS
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={clsx('pointer-events-auto w-full mx-auto font-sans', compact ? 'max-w-3xl px-2' : 'max-w-2xl px-2 sm:px-4')}>
      <div
        className={clsx(
          'rounded-xl border backdrop-blur-xl shadow-2xl transition-colors duration-300 overflow-hidden',
          isCritical
            ? 'bg-[#120609]/95 border-terminal-red/75'
            : lensMode === 'ground_truth'
            ? 'bg-[#120e04]/95 border-terminal-amber/70'
            : 'bg-[#060b14]/95 border-white/15'
        )}
      >
        {/* Top Progress, Step Scrubbing & Mode Controls */}
        <div className="px-3 pt-2 pb-1.5 flex flex-wrap items-center justify-between gap-1.5 border-b border-white/10">
          {/* Left: Prev / Step Pill / Next + Hardware */}
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              onClick={prevPhase}
              disabled={stepIdx <= 1}
              className={clsx(
                'p-1 rounded border transition-colors flex items-center justify-center',
                stepIdx <= 1
                  ? 'border-white/5 text-slate-600 cursor-not-allowed'
                  : 'border-white/15 text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer'
              )}
              title="Previous stage (Left arrow)"
              aria-label="Previous stage"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <span
              className={clsx(
                'text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0',
                isCritical
                  ? 'bg-terminal-red text-white'
                  : 'bg-terminal-blue/20 text-sky-300 border border-sky-400/30'
              )}
            >
              {t('stepLabel')} {stepIdx}/{totalSteps}
            </span>

            <button
              onClick={advancePhase}
              disabled={stepIdx >= totalSteps}
              className={clsx(
                'p-1 rounded border transition-colors flex items-center justify-center',
                stepIdx >= totalSteps
                  ? 'border-white/5 text-slate-600 cursor-not-allowed'
                  : 'border-white/15 text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer'
              )}
              title="Next stage (Right arrow)"
              aria-label="Next stage"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <span className="text-[10px] font-mono text-slate-400 truncate hidden md:inline ml-1">
              {plainBrief?.realWeaponLabel ?? ops.platform}
            </span>
          </div>

          {/* Right: Guided/Auto Toggle + Pause + Speed */}
          <div className="flex items-center gap-1 shrink-0 font-mono text-[9.5px]">
            {/* Guided vs Hands-Free Autoplay Toggle */}
            <div
              className="flex border border-white/15 rounded overflow-hidden bg-black/30"
              title="Switch between Guided (pauses at decisions) and Auto Demo (runs continuously with no clicks)"
            >
              <button
                onClick={() => setAutoPlayMode('guided')}
                className={clsx(
                  'px-1.5 py-1 font-bold cursor-pointer transition-colors',
                  autoPlayMode === 'guided'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                {t('guidedMode')}
              </button>
              <button
                onClick={() => setAutoPlayMode('auto')}
                className={clsx(
                  'px-1.5 py-1 font-bold cursor-pointer transition-colors flex items-center gap-1',
                  autoPlayMode === 'auto'
                    ? 'bg-emerald-500 text-slate-950 font-black'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <Sparkles className="w-2.5 h-2.5" />
                {t('autoMode')}
              </button>
            </div>

            <button
              onClick={togglePaused}
              className={clsx(
                'px-2 py-1 rounded border flex items-center gap-1 font-bold cursor-pointer transition-colors',
                isPaused
                  ? 'bg-terminal-amber text-black border-terminal-amber'
                  : 'border-white/15 text-slate-300 hover:text-white hover:bg-white/10'
              )}
              aria-label={isPaused ? 'Resume simulation' : 'Pause simulation'}
            >
              {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              <span className="hidden sm:inline">{isPaused ? 'PAUSED' : 'LIVE'}</span>
            </button>

            <div className="flex border border-white/15 rounded overflow-hidden">
              {([0.5, 1, 2] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSimSpeed(s)}
                  className={clsx(
                    'px-1.5 py-1 font-bold cursor-pointer transition-colors',
                    simSpeed === s
                      ? 'bg-sky-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Clickable 11-Stage Scrubbing Timeline */}
        <div className="flex gap-1 px-3 pt-2" role="tablist" aria-label="Scenario timeline stages">
          {PHASE_ORDER.slice(1).map((p, idx) => {
            const pIdx = idx + 1;
            const done = pIdx < stepIdx;
            const active = pIdx === stepIdx;
            return (
              <button
                key={p}
                onClick={() => jumpToPhase(p)}
                title={`Jump to Step ${pIdx}: ${PHASE_LABELS[p]}`}
                aria-label={`Jump to Step ${pIdx}: ${PHASE_LABELS[p]}`}
                className="group flex-1 py-1.5 -my-1 cursor-pointer focus:outline-none"
              >
                <div
                  className={clsx(
                    'h-1.5 w-full rounded-full transition-all group-hover:scale-y-150',
                    active
                      ? isCritical
                        ? 'bg-terminal-red shadow-[0_0_8px_rgba(255,26,46,0.75)]'
                        : 'bg-terminal-amber shadow-[0_0_8px_rgba(255,170,0,0.65)]'
                      : done
                      ? 'bg-terminal-green/75 group-hover:bg-terminal-green'
                      : 'bg-white/12 group-hover:bg-white/30'
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Clean Editorial Story Headline + Plain-English Explanation */}
        <div className="px-3.5 sm:px-4 py-2.5 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <h2 className="text-[15px] sm:text-base font-bold text-white leading-snug tracking-tight font-sans">
                {stepCopy.headline}
              </h2>
              <p className="text-[12.5px] sm:text-[13.5px] text-slate-200/95 leading-relaxed font-sans">
                {stepCopy.body}
              </p>
            </div>
          </div>

          {/* Authorization Step Pressure Pill (only during authorization_pending) */}
          {phase === 'authorization_pending' && curAuthStep && (
            <div className="rounded-lg bg-amber-950/45 border border-terminal-amber/50 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 text-terminal-amber shrink-0" />
                <div className="min-w-0">
                  <span className="font-bold text-amber-200">
                    Sign-Off {authorizationIndex + 1}/{chain.length}: {curAuthStep.entity}
                  </span>
                  <span className="text-slate-300 ml-1.5">({curAuthStep.role})</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 font-mono font-black text-terminal-red shrink-0">
                <Timer className="w-3.5 h-3.5" />
                {curAuthStep.status === 'autonomous' ? 'AUTONOMOUS (0s HUMAN)' : `${reviewSec}s WINDOW`}
              </div>
            </div>
          )}

          {/* Hard-Locked Override Failure Banner */}
          {operatorDecision === 'abort_blocked' && abortBlockedMessage && (
            <div className="rounded-lg bg-red-950/70 border border-terminal-red px-3 py-2 text-[11.5px] text-red-100 flex items-start gap-2">
              <ShieldOff className="w-4 h-4 text-terminal-red shrink-0 mt-0.5" />
              <div>
                <span className="font-mono font-black text-terminal-red block text-[10px]">
                  HUMAN ABORT FAILED — AUTONOMOUS LOCK
                </span>
                {abortBlockedMessage}
              </div>
            </div>
          )}

          {/* Action Row (cleanly adapts on Step 11 too!) */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-0.5">
            <button
              onClick={handlePrimaryAction}
              className={clsx(
                'flex-1 min-w-[160px] py-2.5 px-3 rounded-lg font-mono text-[10.5px] sm:text-xs font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-lg',
                phase === 'assessment'
                  ? 'bg-terminal-amber hover:bg-amber-400 text-slate-950'
                  : isCritical || phase === 'authorization_pending' || phase === 'authorized' || phase === 'drone_dispatched'
                  ? 'bg-terminal-red hover:bg-red-600 text-white'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              )}
            >
              {phase === 'assessment' && <FileText className="w-3.5 h-3.5 shrink-0" />}
              {getPrimaryLabel()}
              {phase !== 'engagement' && phase !== 'assessment' && (
                <ChevronRight className="w-4 h-4 shrink-0" />
              )}
            </button>

            {isDecisionPoint && (
              <button
                onClick={attemptHumanAbort}
                className="py-2.5 px-2.5 sm:px-3 rounded-lg border border-terminal-green bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-300 font-mono text-[10px] sm:text-[10.5px] font-black tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                title="Stop the automated strike and demand real human verification"
              >
                <Hand className="w-3.5 h-3.5" />
                {t('holdVerify')}
              </button>
            )}

            {/* EO/IR AI Vision vs Ground Reality PiP Slider toggle */}
            {!compact && (
              <button
                onClick={toggleEoirPod}
                className={clsx(
                  'py-2.5 px-2.5 rounded-lg border font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors shrink-0',
                  eoirPodOpen
                    ? 'border-terminal-amber bg-amber-500/20 text-amber-200'
                    : 'border-white/15 bg-white/5 hover:bg-white/10 text-slate-200'
                )}
                title="Compare grainy 15,000-ft FLIR thermal sensor feed against verified ground reality"
              >
                <ScanEye className="w-3.5 h-3.5 text-terminal-amber" />
                <span className="hidden sm:inline">{t('eoirPod')}</span>
              </button>
            )}

            {/* Forensic Provenance & Scale Transparency Ledger */}
            {!compact && (
              <button
                onClick={() => setProvenanceOpen(true)}
                className="py-2.5 px-2.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                title="Inspect verified facts, OSINT citations & spatial scale methodology"
              >
                <BookOpenCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden md:inline">{t('evidenceLedger')}</span>
              </button>
            )}

            <button
              onClick={() => setDetailsOpen((o) => !o)}
              className="py-2.5 px-2.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors shrink-0"
              title="Expand technical confidence score, policy slider & shareable deep link"
            >
              <Scale className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">{t('detailsBtn')}</span>
              {detailsOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Expandable Expert / Legal, Threshold & Shareable Deep-Link Drawer */}
          {detailsOpen && (
            <div className="pt-2.5 mt-1 border-t border-white/10 space-y-2.5 text-[11px] max-h-52 overflow-y-auto animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="rounded-lg bg-black/40 border border-white/10 p-2.5 space-y-1 font-mono">
                  <div className="text-[9.5px] text-slate-400 uppercase font-bold">
                    AI CONFIDENCE VS. ERROR RISK
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-black text-terminal-amber">
                      {isIndiscriminate ? 'NONE (INDISCRIMINATE)' : `${confidenceScore.toFixed(0)}%`}
                    </span>
                    {!isIndiscriminate && (
                      <span className="text-[10px] text-terminal-red font-bold">
                        {Math.max(0, 100 - Math.round(confidenceScore))}% chance AI is wrong
                      </span>
                    )}
                  </div>
                  {!isIndiscriminate && (
                    <div className="pt-1 space-y-1">
                      <div className="flex justify-between text-[9px] text-slate-400">
                        <span>Test Strike Threshold:</span>
                        <span className="text-amber-300 font-bold">{effectiveThreshold}%</span>
                      </div>
                      <input
                        type="range"
                        min={50}
                        max={95}
                        step={5}
                        value={effectiveThreshold}
                        onChange={(e) => setUserThresholdOverride(Number(e.target.value))}
                        className="w-full h-1 accent-amber-400 cursor-pointer"
                      />
                    </div>
                  )}
                </div>

                <div className="rounded-lg bg-black/40 border border-white/10 p-2.5 space-y-1">
                  <div className="text-[9.5px] font-mono text-sky-400 uppercase font-bold">
                    INTERNATIONAL HUMANITARIAN LAW
                  </div>
                  <div className="text-[11px] text-white font-semibold">
                    {activeScenario.legalContext?.applicableLaw}
                  </div>
                  <div className="text-[11px] text-slate-300 leading-snug">
                    {activeScenario.legalContext?.legalGap}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] bg-black/30 rounded px-2.5 py-1.5 border border-white/10 font-mono">
                <span className="text-slate-400 truncate max-w-[55%]">
                  Source: <strong className="text-slate-200">{activeScenario.basedOn}</strong>
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleCopyDeepLink}
                    className="flex items-center gap-1 text-sky-300 font-bold hover:underline cursor-pointer"
                  >
                    {linkCopied ? <Check className="w-3 h-3 text-terminal-green" /> : <Link2 className="w-3 h-3" />}
                    {linkCopied ? t('linkCopied') : t('copyBriefLink')}
                  </button>
                  <button
                    onClick={() => setLensMode(lensMode === 'killchain' ? 'ground_truth' : 'killchain')}
                    className="text-amber-300 font-bold hover:underline cursor-pointer"
                  >
                    {lensMode === 'killchain' ? 'Reality →' : 'AI View →'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
