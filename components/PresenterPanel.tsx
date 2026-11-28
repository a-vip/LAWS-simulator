'use client';
import { useEffect, useState } from 'react';
import { useSimulationStore, PHASE_ORDER } from '@/store/simulation';
import { SCENARIO_PRESENTER_NOTES } from '@/lib/scenarioSources';
import { PLAIN_SCENARIO_BRIEFS } from '@/lib/engine/plainBriefs';
import {
  Info,
  HelpCircle,
  ShieldAlert,
  BookOpen,
  X,
  ScanEye,
  BookOpenCheck,
  MessageSquareText,
  Keyboard,
} from 'lucide-react';

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

const DEBRIEF_QUESTIONS = [
  'At which exact step did meaningful human control break down — before the strike, or during the 20-second review?',
  'If an algorithm has an 80–90% confidence score across 100 strikes a week, how many innocent families are guaranteed to be killed?',
  'Under Rome Statute Art. 28 and Geneva AP I Art. 86, who in this chain could actually be prosecuted in court?',
];

export function PresenterPanel() {
  const phase = useSimulationStore((s) => s.phase);
  const activeScenario = useSimulationStore((s) => s.activeScenario);
  const prevPhase = useSimulationStore((s) => s.prevPhase);
  const advancePhase = useSimulationStore((s) => s.advancePhase);
  const togglePaused = useSimulationStore((s) => s.togglePaused);
  const toggleLensMode = useSimulationStore((s) => s.toggleLensMode);
  const toggleAutoPlayMode = useSimulationStore((s) => s.toggleAutoPlayMode);
  const toggleEoirPod = useSimulationStore((s) => s.toggleEoirPod);
  const setProvenanceOpen = useSimulationStore((s) => s.setProvenanceOpen);
  const viewMode = useSimulationStore((s) => s.viewMode);
  const activeModule = useSimulationStore((s) => s.activeModule);

  const [visible, setVisible] = useState(false);

  // Global Conference / Presenter Keyboard Shortcuts (←/→ scrub stages, Space pause, R reality lens, A auto-demo, P presenter)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableElement(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const inSim = activeModule === 'hub' && viewMode !== 'dashboard' && phase !== 'idle';
      if (e.key.toLowerCase() === 'p') {
        setVisible((prev) => !prev);
      } else if (e.key === 'Escape' && visible) {
        setVisible(false);
      } else if (inSim && e.key === 'ArrowLeft') {
        e.preventDefault();
        prevPhase();
      } else if (inSim && e.key === 'ArrowRight') {
        e.preventDefault();
        advancePhase();
      } else if (inSim && e.key === ' ') {
        e.preventDefault();
        togglePaused();
      } else if (inSim && e.key.toLowerCase() === 'r') {
        toggleLensMode();
      } else if (inSim && e.key.toLowerCase() === 'a') {
        toggleAutoPlayMode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, activeModule, viewMode, phase, prevPhase, advancePhase, togglePaused, toggleLensMode, toggleAutoPlayMode]);

  if (!visible) return null;

  const scenarioId = activeScenario?.id ?? 'kabul-2021-ahmadi';
  const notes = SCENARIO_PRESENTER_NOTES[scenarioId] ?? SCENARIO_PRESENTER_NOTES['pattern-of-life'];
  const plain = PLAIN_SCENARIO_BRIEFS[scenarioId];
  const stepNum = Math.max(0, PHASE_ORDER.indexOf(phase));

  return (
    <div className="fixed top-14 left-3 z-[85] max-w-md w-[min(94vw,410px)] max-h-[82vh] overflow-y-auto bg-[#070c16]/95 border border-sky-400/50 text-slate-100 rounded-xl shadow-2xl font-sans text-xs backdrop-blur-xl pointer-events-auto p-4 animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
        <div className="flex items-center gap-1.5 text-sky-300 font-mono font-black tracking-wider text-[10.5px]">
          <BookOpen className="w-3.5 h-3.5" />
          UN BRIEFING &amp; CLASSROOM STAGE CONTROLLER
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[8.5px] bg-sky-500/15 border border-sky-400/40 text-sky-300 px-1.5 py-0.5 rounded">
            KEY: P
          </span>
          <button
            onClick={() => setVisible(false)}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Close presenter panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {/* Stage Quick Triggers */}
        <div className="grid grid-cols-2 gap-1.5 font-mono text-[9.5px]">
          <button
            onClick={toggleEoirPod}
            className="px-2.5 py-2 rounded-lg border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ScanEye className="w-3.5 h-3.5" />
            TOGGLE EO/IR POD
          </button>
          <button
            onClick={() => setProvenanceOpen(true)}
            className="px-2.5 py-2 rounded-lg border border-emerald-400/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            EVIDENCE LEDGER
          </button>
        </div>

        {/* Scenario Executive Talking Points */}
        <div className="bg-sky-950/25 border border-sky-400/25 rounded-lg p-3 space-y-1">
          <div className="font-mono font-bold text-sky-300 text-[9.5px] uppercase tracking-wider">
            {plain?.plainTitle ?? activeScenario?.title ?? 'SCENARIO CONTEXT'} (STEP {stepNum}/11)
          </div>
          <p className="text-[12px] text-slate-200 leading-relaxed">{notes.general}</p>
        </div>

        {/* Doctrine, Legal Gap & Policy Ask */}
        <div className="space-y-2 border-t border-white/10 pt-2.5">
          <div className="flex gap-2">
            <Info className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-mono font-bold text-white block text-[9.5px] uppercase">Targeting Doctrine</span>
              <span className="text-slate-300 text-[11.5px] leading-snug">{notes.doctrine}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <ShieldAlert className="w-3.5 h-3.5 text-terminal-red shrink-0 mt-0.5" />
            <div>
              <span className="font-mono font-bold text-red-400 block text-[9.5px] uppercase">IHL Legal Gap</span>
              <span className="text-slate-300 text-[11.5px] leading-snug">{notes.law}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <HelpCircle className="w-3.5 h-3.5 text-terminal-green shrink-0 mt-0.5" />
            <div>
              <span className="font-mono font-bold text-emerald-400 block text-[9.5px] uppercase">Treaty / Advocacy Ask</span>
              <span className="text-slate-100 text-[11.5px] font-semibold leading-snug">{notes.ask}</span>
            </div>
          </div>
        </div>

        {/* Facilitated Debrief Questions (Empirical Serious-Games Persuasion Best Practice) */}
        <div className="rounded-lg border border-amber-400/30 bg-amber-950/15 p-3 space-y-1.5">
          <div className="font-mono text-[9.5px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
            <MessageSquareText className="w-3.5 h-3.5" />
            FACILITATED DEBRIEF PROMPTS (UN / CLASSROOM)
          </div>
          <ol className="space-y-1.5 text-[11.5px] text-amber-50/90 list-decimal pl-4 leading-snug">
            {DEBRIEF_QUESTIONS.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        </div>

        {/* Keyboard Controls Cheatsheet */}
        <div className="rounded-lg bg-black/40 border border-white/10 px-3 py-2 font-mono text-[9.5px] text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1 text-slate-300 font-bold"><Keyboard className="w-3 h-3" /> KEYS:</span>
          <span><strong className="text-white">←/→</strong> Step</span>
          <span><strong className="text-white">Space</strong> Pause</span>
          <span><strong className="text-white">A</strong> Auto Demo</span>
          <span><strong className="text-white">R</strong> Reality</span>
          <span><strong className="text-white">K</strong> Kiosk</span>
        </div>
      </div>
    </div>
  );
}
