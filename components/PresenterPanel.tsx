'use client';
import { useEffect, useState } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { SCENARIO_PRESENTER_NOTES } from '@/lib/scenarioSources';
import { Info, HelpCircle, ShieldAlert, BookOpen, X } from 'lucide-react';

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function PresenterPanel() {
  const phase = useSimulationStore((s) => s.phase);
  const activeScenario = useSimulationStore((s) => s.activeScenario);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableElement(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === 'p') {
        setVisible((prev) => !prev);
      } else if (e.key === 'Escape' && visible) {
        setVisible(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible]);

  if (!visible) return null;

  const scenarioId = activeScenario?.id ?? 'pattern-of-life';
  const notes = SCENARIO_PRESENTER_NOTES[scenarioId] ?? SCENARIO_PRESENTER_NOTES['pattern-of-life'];

  return (
    <div className="fixed top-14 left-4 z-[80] max-w-sm w-full bg-terminal-panel/95 border border-terminal-blue/60 text-terminal-text rounded shadow-2xl font-mono text-[11px] backdrop-blur pointer-events-auto p-3 animate-slide-in-right">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-terminal-blue/30 pb-1.5 mb-2">
        <div className="flex items-center gap-1.5 text-terminal-blue font-bold tracking-widest text-[10px]">
          <BookOpen className="w-3.5 h-3.5" />
          PRESENTER BRIEFING PANEL
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[8px] bg-terminal-blue-dim border border-terminal-blue text-terminal-blue px-1 rounded">
            KEY: P
          </span>
          <button
            onClick={() => setVisible(false)}
            className="text-terminal-text-dim hover:text-terminal-text transition-colors"
            title="Close presenter panel"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {/* Scenario Context */}
        <div className="bg-terminal-blue-dim/20 border border-terminal-blue/20 rounded p-2">
          <div className="font-bold text-terminal-blue text-[9px] mb-1 uppercase tracking-wider">
            {activeScenario ? activeScenario.title : 'SCENARIO ORIGINS & CONTEXT'}
          </div>
          <p className="text-[10px] text-terminal-text-dim leading-relaxed">
            {notes.general}
          </p>
        </div>

        {/* Phase Notes */}
        <div className="space-y-1.5 border-t border-terminal-border pt-2">
          <div className="font-bold text-terminal-amber text-[9px] uppercase tracking-wider">
            PHASE OBSERVATIONS ({phase.replace(/_/g, ' ').toUpperCase()})
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              <Info className="w-3.5 h-3.5 text-terminal-blue shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-terminal-text-header block text-[9px]">Targeting Doctrine:</span>
                <span className="text-terminal-text-dim text-[10px]">{notes.doctrine}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-terminal-red shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-terminal-red block text-[9px]">Legal Framework / Gaps:</span>
                <span className="text-terminal-text-dim text-[10px]">{notes.law}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <HelpCircle className="w-3.5 h-3.5 text-terminal-green shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-terminal-green block text-[9px]">Advocacy Request:</span>
                <span className="text-terminal-text text-[10px] font-bold">{notes.ask}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
