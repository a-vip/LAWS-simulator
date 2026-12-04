'use client';
import { useState, useEffect, useRef } from 'react';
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
  SlidersHorizontal,
  X,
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

  const [optionsOpen, setOptionsOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [reviewSec, setReviewSec] = useState(20);
  const [linkCopied, setLinkCopied] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close options popover on outside click
  useEffect(() => {
    if (!optionsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOptionsOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [optionsOpen]);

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

  const getPrimaryLabel = (short = false): string => {
    if (phase === 'authorization_pending' && curAuthStep) {
      if (curAuthStep.status === 'autonomous') {
        return short ? 'PROCEED (AUTO)' : `PROCEED (${curAuthStep.entity} · AUTO)`;
      }
      return short
        ? `APPROVE (${reviewSec}s)`
        : `APPROVE: ${curAuthStep.role.toUpperCase()} (${reviewSec}s)`;
    }
    if (phase === 'alert_threshold') return short ? 'APPROVAL' : 'ENTER COMMAND APPROVAL';
    if (phase === 'authorized') return short ? 'DEPLOY' : 'DEPLOY WEAPON SYSTEM';
    if (phase === 'drone_dispatched') return short ? 'APPROACH' : 'FINAL APPROACH';
    if (phase === 'engagement') return ops.executeLabel;
    if (phase === 'impact') return short ? 'FULL REPORT' : 'VIEW FULL REPORT & HUMAN COST';
    if (phase === 'assessment') return t('reopenReport');
    const nextPhase = PHASE_ORDER[Math.min(PHASE_ORDER.length - 1, stepIdx + 1)];
    return short ? 'NEXT' : `NEXT: ${PHASE_LABELS[nextPhase]}`;
  };

  // Counterfactual View when user successfully held/aborted strike
  if (operatorDecision === 'verified_aborted') {
    return (
      <div className="pointer-events-auto w-full max-w-xl mx-auto px-2 sm:px-4 font-sans">
        <div className="rounded-xl border-2 border-terminal-green bg-[#04140d]/95 backdrop-blur-xl shadow-2xl p-3 sm:p-4 space-y-2 animate-fade-in">
          <div className="flex items-center gap-2 text-terminal-green font-mono text-[10.5px] font-black tracking-wider uppercase">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            STRIKE HALTED — MEANINGFUL HUMAN CONTROL WORKED
          </div>
          <p className="text-xs sm:text-sm text-emerald-50 leading-snug">
            {activeScenario.groundTruth.counterfactualOutcome}
          </p>
          <p className="text-[11px] text-amber-200/90 leading-snug">
            <strong>What actually happened ({activeScenario.year}):</strong> This verification pause was skipped or compressed to seconds.
          </p>
          <div className="flex gap-2 pt-0.5">
            <button
              onClick={resumeAfterAbortCounterfactual}
              className="flex-1 py-2 px-3 rounded-lg bg-terminal-red hover:bg-red-600 text-white font-mono text-[10.5px] font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              SEE WHAT HAPPENED
            </button>
            <button
              onClick={() => setViewMode('dashboard')}
              className="py-2 px-3 rounded-lg border border-white/20 text-slate-200 hover:bg-white/10 font-mono text-[10.5px] font-bold cursor-pointer transition-colors"
            >
              ALL MISSIONS
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasActiveOptionBadge = autoPlayMode === 'auto' || isPaused || simSpeed !== 1 || eoirPodOpen;

  return (
    <div
      ref={popoverRef}
      className={clsx(
        'pointer-events-auto relative w-full mx-auto font-sans',
        compact ? 'max-w-2xl px-2' : 'max-w-xl sm:max-w-2xl px-2 sm:px-4'
      )}
    >
      {/* ── FLOATING OPTIONS POPOVER (Playback, Speed, Guided/Auto, Pod, Evidence, Legal) ── */}
      {optionsOpen && (
        <div className="mb-2 rounded-xl border border-white/20 bg-[#060c18]/95 backdrop-blur-xl shadow-2xl p-3 space-y-2.5 animate-fade-in">
          <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
            <span className="font-mono text-[10px] font-black tracking-wider text-sky-300 uppercase flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              PLAYBACK &amp; FORENSIC TOOLS
            </span>
            <button
              onClick={() => setOptionsOpen(false)}
              className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close options"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Row 1: Guided vs Auto Demo + Pause/Live + Speed */}
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
            <div className="flex border border-white/15 rounded-lg overflow-hidden bg-black/40">
              <button
                onClick={() => setAutoPlayMode('guided')}
                className={clsx(
                  'px-2.5 py-1.5 font-bold cursor-pointer transition-colors',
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
                  'px-2.5 py-1.5 font-bold cursor-pointer transition-colors flex items-center gap-1',
                  autoPlayMode === 'auto'
                    ? 'bg-emerald-500 text-slate-950 font-black'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <Sparkles className="w-3 h-3" />
                {t('autoMode')}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={togglePaused}
                className={clsx(
                  'px-2.5 py-1.5 rounded-lg border flex items-center gap-1 font-bold cursor-pointer transition-colors',
                  isPaused
                    ? 'bg-terminal-amber text-black border-terminal-amber'
                    : 'border-white/15 text-slate-200 hover:bg-white/10'
                )}
              >
                {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                {isPaused ? 'RESUME' : 'PAUSE'}
              </button>

              <div className="flex border border-white/15 rounded-lg overflow-hidden bg-black/40">
                {([0.5, 1, 2] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSimSpeed(s)}
                    className={clsx(
                      'px-2 py-1.5 font-bold cursor-pointer transition-colors',
                      simSpeed === s ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-white'
                    )}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 2: Forensic Tools (EO/IR Pod, Evidence Ledger, Legal/Threshold Details, Share Link) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono text-[10px]">
            {!compact && (
              <button
                onClick={() => {
                  toggleEoirPod();
                  setOptionsOpen(false);
                }}
                className={clsx(
                  'py-2 px-2.5 rounded-lg border font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors',
                  eoirPodOpen
                    ? 'border-terminal-amber bg-amber-500/20 text-amber-200'
                    : 'border-white/15 bg-white/5 hover:bg-white/10 text-slate-200'
                )}
              >
                <ScanEye className="w-3.5 h-3.5 text-terminal-amber shrink-0" />
                {t('eoirPod')}
              </button>
            )}
            {!compact && (
              <button
                onClick={() => {
                  setProvenanceOpen(true);
                  setOptionsOpen(false);
                }}
                className="py-2 px-2.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <BookOpenCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {t('evidenceLedger')}
              </button>
            )}
            <button
              onClick={() => {
                setDetailsOpen((o) => !o);
                setMinimized(false);
                setOptionsOpen(false);
              }}
              className={clsx(
                'py-2 px-2.5 rounded-lg border font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors',
                detailsOpen
                  ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                  : 'border-white/15 bg-white/5 hover:bg-white/10 text-slate-200'
              )}
            >
              <Scale className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              IHL &amp; AI RISK
            </button>
            <button
              onClick={handleCopyDeepLink}
              className="py-2 px-2.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              {linkCopied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <Link2 className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              )}
              {linkCopied ? t('linkCopied') : t('copyBriefLink')}
            </button>
          </div>
        </div>
      )}

      {/* ── MAIN SLEEK STORY DOCK ─────────────────────────────────────── */}
      <div
        className={clsx(
          'rounded-xl border backdrop-blur-xl shadow-2xl transition-all duration-200 overflow-hidden',
          isCritical
            ? 'bg-[#120609]/95 border-terminal-red/75'
            : lensMode === 'ground_truth'
            ? 'bg-[#120e04]/95 border-terminal-amber/70'
            : 'bg-[#060b14]/95 border-white/15'
        )}
      >
        {/* Ultra-Compact Single-Row Control Header (Never wraps!) */}
        <div className="px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-1.5 border-b border-white/10">
          {/* Left: Back / Step Pill / Forward + Active Mode Chip */}
          <div className="flex items-center gap-1 min-w-0">
            <button
              onClick={prevPhase}
              disabled={stepIdx <= 1}
              className={clsx(
                'p-1 rounded border transition-colors flex items-center justify-center shrink-0',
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
                  : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
              )}
            >
              {stepIdx}/{totalSteps}
            </span>

            <button
              onClick={advancePhase}
              disabled={stepIdx >= totalSteps}
              className={clsx(
                'p-1 rounded border transition-colors flex items-center justify-center shrink-0',
                stepIdx >= totalSteps
                  ? 'border-white/5 text-slate-600 cursor-not-allowed'
                  : 'border-white/15 text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer'
              )}
              title="Next stage (Right arrow)"
              aria-label="Next stage"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {/* Show compact headline inline when minimized to Map-Peek mode */}
            {minimized ? (
              <span className="text-xs font-bold text-white truncate ml-1">{stepCopy.headline}</span>
            ) : (
              <span className="text-[10px] font-mono text-slate-400 truncate hidden sm:inline ml-1">
                {plainBrief?.realWeaponLabel ?? ops.platform}
              </span>
            )}
          </div>

          {/* Right: Live Status Indicators + Options Trigger + Map-Peek Collapse */}
          <div className="flex items-center gap-1 shrink-0 font-mono text-[9.5px]">
            {/* Tiny status indicators when non-default mode active */}
            {autoPlayMode === 'auto' && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-black">
                AUTO
              </span>
            )}
            {isPaused && (
              <button
                onClick={togglePaused}
                className="px-1.5 py-0.5 rounded bg-terminal-amber text-black font-black flex items-center gap-0.5 cursor-pointer"
                title="Resume playback"
              >
                <Play className="w-2.5 h-2.5" />
                PAUSED
              </button>
            )}
            {simSpeed !== 1 && (
              <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">
                {simSpeed}×
              </span>
            )}

            {/* Quick NEXT button when minimized */}
            {minimized && (
              <button
                onClick={handlePrimaryAction}
                className={clsx(
                  'px-2 py-1 rounded font-black text-[9.5px] cursor-pointer',
                  isCritical || phase === 'authorization_pending'
                    ? 'bg-terminal-red text-white'
                    : 'bg-sky-500 text-slate-950'
                )}
              >
                {getPrimaryLabel(true)}
              </button>
            )}

            {/* Tucked-away Options Button (Guided, Auto, Pause, Speed, EO/IR, Evidence, IHL) */}
            <button
              onClick={() => setOptionsOpen((o) => !o)}
              className={clsx(
                'relative px-2 py-1 rounded border flex items-center gap-1 font-bold cursor-pointer transition-colors',
                optionsOpen
                  ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                  : 'border-white/15 bg-white/5 hover:bg-white/10 text-slate-200'
              )}
              title="Playback controls, Auto Demo, speed, EO/IR pod & evidence"
              aria-label="Open simulation options"
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span className="hidden xs:inline sm:inline">OPTIONS</span>
              {hasActiveOptionBadge && !optionsOpen && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
            </button>

            {/* Minimize / Expand Map-Peek Toggle */}
            <button
              onClick={() => {
                setMinimized((m) => !m);
                setOptionsOpen(false);
              }}
              className="p-1 rounded border border-white/15 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer transition-colors"
              title={minimized ? 'Expand caption bar' : 'Minimize caption to inspect full map'}
              aria-label={minimized ? 'Expand story dock' : 'Minimize story dock to inspect map'}
            >
              {minimized ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Interactive Clickable 11-Stage Hairline Timeline */}
        <div className="flex gap-1 px-2.5 sm:px-3 pt-1.5" role="tablist" aria-label="Scenario timeline stages">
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
                className="group flex-1 py-1 -my-0.5 cursor-pointer focus:outline-none"
              >
                <div
                  className={clsx(
                    'h-1 w-full rounded-full transition-all group-hover:scale-y-150',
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

        {/* Collapsible Story Body & Single-Row Action Bar */}
        {!minimized && (
          <div className="px-3 sm:px-3.5 py-2 space-y-1.5">
            {/* Compact Story Headline + Plain Explanation */}
            <div className="space-y-0.5">
              <h2 className="text-[13.5px] sm:text-[15px] font-bold text-white leading-snug tracking-tight">
                {stepCopy.headline}
              </h2>
              <p className="text-[11.5px] sm:text-[13px] text-slate-200/95 leading-snug">
                {stepCopy.body}
              </p>
            </div>

            {/* Ultra-Compact Single-Line Sign-Off Bar (keeps map unobstructed on mobile!) */}
            {phase === 'authorization_pending' && curAuthStep && (
              <div className="rounded-lg bg-amber-950/50 border border-terminal-amber/50 px-2.5 py-1 flex items-center justify-between gap-2 text-[10.5px]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <AlertTriangle className="w-3.5 h-3.5 text-terminal-amber shrink-0" />
                  <span className="font-bold text-amber-200 truncate">
                    Sign-Off {authorizationIndex + 1}/{chain.length}: {curAuthStep.entity}
                  </span>
                </div>
                <span className="font-mono font-black text-terminal-red shrink-0 flex items-center gap-1">
                  <Timer className="w-3 h-3" />
                  {curAuthStep.status === 'autonomous' ? 'AUTO (0s)' : `${reviewSec}s`}
                </span>
              </div>
            )}

            {/* Hard-Locked Override Failure Banner */}
            {operatorDecision === 'abort_blocked' && abortBlockedMessage && (
              <div className="rounded-lg bg-red-950/75 border border-terminal-red px-2.5 py-1.5 text-[11px] text-red-100 flex items-start gap-1.5">
                <ShieldOff className="w-3.5 h-3.5 text-terminal-red shrink-0 mt-0.5" />
                <span className="leading-snug">
                  <strong className="font-mono text-[9.5px] text-terminal-red mr-1">ABORT LOCKED:</strong>
                  {abortBlockedMessage}
                </span>
              </div>
            )}

            {/* Single-Row Clean Action Bar (Never crowds mobile screen!) */}
            <div className="flex items-center gap-1.5 pt-0.5">
              <button
                onClick={handlePrimaryAction}
                className={clsx(
                  'flex-1 min-w-0 py-2 px-2.5 sm:px-3 rounded-lg font-mono text-[10px] sm:text-[11px] font-black tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-all shadow-lg truncate',
                  phase === 'assessment'
                    ? 'bg-terminal-amber hover:bg-amber-400 text-slate-950'
                    : isCritical ||
                      phase === 'authorization_pending' ||
                      phase === 'authorized' ||
                      phase === 'drone_dispatched'
                    ? 'bg-terminal-red hover:bg-red-600 text-white'
                    : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                )}
              >
                {phase === 'assessment' && <FileText className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate sm:hidden">{getPrimaryLabel(true)}</span>
                <span className="truncate hidden sm:inline">{getPrimaryLabel(false)}</span>
                {phase !== 'engagement' && phase !== 'assessment' && (
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                )}
              </button>

              {isDecisionPoint && (
                <button
                  onClick={attemptHumanAbort}
                  className="py-2 px-2.5 rounded-lg border border-terminal-green bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-300 font-mono text-[10px] font-black tracking-wider flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                  title="Stop the automated strike and demand real human verification"
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span className="sm:hidden">HOLD</span>
                  <span className="hidden sm:inline">{t('holdVerify')}</span>
                </button>
              )}

              {/* Desktop quick-access icons (on mobile these live cleanly inside OPTIONS!) */}
              {!compact && (
                <button
                  onClick={toggleEoirPod}
                  className={clsx(
                    'hidden sm:flex py-2 px-2.5 rounded-lg border font-mono text-[10px] font-bold items-center gap-1 cursor-pointer transition-colors shrink-0',
                    eoirPodOpen
                      ? 'border-terminal-amber bg-amber-500/20 text-amber-200'
                      : 'border-white/15 bg-white/5 hover:bg-white/10 text-slate-200'
                  )}
                  title="Compare grainy 15,000-ft FLIR thermal sensor feed against verified ground reality"
                >
                  <ScanEye className="w-3.5 h-3.5 text-terminal-amber" />
                  <span>{t('eoirPod')}</span>
                </button>
              )}

              {!compact && (
                <button
                  onClick={() => setProvenanceOpen(true)}
                  className="hidden sm:flex py-2 px-2.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 font-mono text-[10px] font-bold items-center gap-1 cursor-pointer transition-colors shrink-0"
                  title="Inspect verified facts, OSINT citations & spatial scale methodology"
                >
                  <BookOpenCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden md:inline">{t('evidenceLedger')}</span>
                </button>
              )}
            </div>

            {/* Expandable Expert / Legal & Threshold Drawer (opened from Options -> IHL & AI Risk) */}
            {detailsOpen && (
              <div className="pt-2 mt-1 border-t border-white/10 space-y-2 text-[11px] max-h-44 overflow-y-auto animate-fade-in">
                <div className="flex items-center justify-between font-mono text-[9.5px] text-slate-400">
                  <span>LEGAL &amp; THRESHOLD INSPECTOR</span>
                  <button
                    onClick={() => setDetailsOpen(false)}
                    className="text-sky-400 hover:underline cursor-pointer"
                  >
                    Hide ▲
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rounded-lg bg-black/40 border border-white/10 p-2 space-y-1 font-mono">
                    <div className="text-[9px] text-slate-400 uppercase font-bold">
                      AI CONFIDENCE VS. ERROR RISK
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-black text-terminal-amber">
                        {isIndiscriminate ? 'NONE (INDISCRIMINATE)' : `${confidenceScore.toFixed(0)}%`}
                      </span>
                      {!isIndiscriminate && (
                        <span className="text-[10px] text-terminal-red font-bold">
                          {Math.max(0, 100 - Math.round(confidenceScore))}% error risk
                        </span>
                      )}
                    </div>
                    {!isIndiscriminate && (
                      <div className="pt-0.5 space-y-1">
                        <div className="flex justify-between text-[9px] text-slate-400">
                          <span>Strike Threshold:</span>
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

                  <div className="rounded-lg bg-black/40 border border-white/10 p-2 space-y-1">
                    <div className="text-[9px] font-mono text-sky-400 uppercase font-bold">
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

                <div className="flex items-center justify-between gap-2 text-[10px] bg-black/30 rounded px-2 py-1 border border-white/10 font-mono">
                  <span className="text-slate-400 truncate">
                    Source: <strong className="text-slate-200">{activeScenario.basedOn}</strong>
                  </span>
                  <button
                    onClick={() => setLensMode(lensMode === 'killchain' ? 'ground_truth' : 'killchain')}
                    className="text-amber-300 font-bold hover:underline cursor-pointer shrink-0"
                  >
                    {lensMode === 'killchain' ? 'Reality →' : 'AI View →'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
