'use client';
import { useSimulationStore } from '@/store/simulation';
import { useEffect, useState, useRef } from 'react';
import { SCENARIOS } from '@/lib/scenarios';
import { SCENARIO_SOURCES } from '@/lib/scenarioSources';
import { SKR_PETITION_URL, SKR_ACTION_URL, UN_CCW_GGE_URL, UN_CCW_TREATY_URL } from '@/lib/constants';
import {
  Scale,
  HeartHandshake,
  ExternalLink,
  BookOpen,
  AlertTriangle,
  X,
  ClipboardList,
  Printer,
  Code2,
  Check,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import clsx from 'clsx';
import QRCode from 'qrcode';
import { IHLPolicyModal } from './IHLPolicyModal';

function getIhlUrl(law: string): string {
  if (/Article\s*4[89]|Article\s*51/.test(law))
    return 'https://ihl-databases.icrc.org/en/ihl-treaties/api-1977/article-48';
  if (/Article\s*57/.test(law))
    return 'https://ihl-databases.icrc.org/en/ihl-treaties/api-1977/article-57';
  if (/Article\s*50/.test(law))
    return 'https://ihl-databases.icrc.org/en/ihl-treaties/api-1977/article-50';
  if (/Article\s*52/.test(law))
    return 'https://ihl-databases.icrc.org/en/ihl-treaties/api-1977/article-52';
  if (/CCW\s*Protocol\s*II|Booby.Trap/i.test(law))
    return 'https://en.wikipedia.org/wiki/Protocol_on_Mines,_Booby-Traps_and_Other_Devices';
  if (/Protocol\s*I|Geneva/.test(law))
    return 'https://ihl-databases.icrc.org/en/ihl-treaties/api-1977';
  if (/Command\s*Responsibility/.test(law))
    return 'https://ihl-databases.icrc.org/en/ihl-treaties/api-1977/article-86';
  if (/Fourth\s*Amendment/i.test(law))
    return 'https://en.wikipedia.org/wiki/Fourth_Amendment_to_the_United_States_Constitution';
  return 'https://ihl-databases.icrc.org/en/ihl-treaties';
}

export function AssessmentScreen() {
  const { phase, activeScenario, resetSimulation, loadScenario } = useSimulationStore();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showTreaty, setShowTreaty] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (phase === 'assessment') {
      const t = setTimeout(() => {
        setVisible(true);
        setDismissed(false);
      }, 600);
      return () => clearTimeout(t);
    }
    setVisible(false);
    setDismissed(false);
  }, [phase]);

  useEffect(() => {
    if (visible && !dismissed && qrCanvasRef.current) {
      QRCode.toCanvas(
        qrCanvasRef.current,
        SKR_PETITION_URL,
        { width: 76, margin: 1, color: { dark: '#050a12', light: '#ffffff' } },
        (error) => {
          if (error) console.error('QR error', error);
        }
      );
    }
  }, [visible, dismissed]);

  if (phase !== 'assessment' || !activeScenario) return null;

  const collateral = activeScenario.collateralEstimate ?? [];
  const narrative = activeScenario.narrative.assessment ?? '';
  const source = SCENARIO_SOURCES[activeScenario.id];
  const gt = activeScenario.groundTruth;

  const handleClose = () => setDismissed(true);
  const handleReopen = () => setDismissed(false);

  const handleNextScenario = () => {
    const currentIdx = SCENARIOS.findIndex((s) => s.id === activeScenario.id);
    const nextIdx = (currentIdx + 1) % SCENARIOS.length;
    resetSimulation();
    setTimeout(() => {
      loadScenario(SCENARIOS[nextIdx]);
    }, 350);
  };

  const handleCopyEmbed = () => {
    const snippet = `<iframe src="https://sim.sovdash.com/embed/${activeScenario.id}" width="100%" height="620" style="border:1px solid #1e293b;border-radius:8px;" title="LAWS-SIM: ${activeScenario.title}" loading="lazy"></iframe>`;
    navigator.clipboard?.writeText(snippet).then(() => {
      setEmbedCopied(true);
      setTimeout(() => setEmbedCopied(false), 2400);
    });
  };

  const handlePrintLegalBrief = () => {
    const win = window.open('', '_blank', 'width=900,height=1000');
    if (!win) return;
    const rowsHtml = collateral
      .map((r) => `<tr><td style="padding:6px 10px;border:1px solid #cbd5e1;">${r.type}</td><td style="padding:6px 10px;border:1px solid #cbd5e1;font-weight:700;text-align:right;">${r.count}</td></tr>`)
      .join('');
    const storiesHtml = (gt?.humanStories ?? [])
      .map((s) => `<li style="margin-bottom:4px;"><strong>${s.label}:</strong> ${s.detail}</li>`)
      .join('');

    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>LAWS-SIM Legal &amp; Counter-Forensic Brief — ${activeScenario.title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; max-width: 780px; margin: 28px auto; padding: 0 20px; line-height: 1.5; font-size: 12.5px; }
    h1 { font-size: 20px; margin: 0 0 4px 0; }
    h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #b91c1c; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 4px; margin-top: 18px; }
    .meta { font-size: 11px; color: #475569; margin-bottom: 14px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; background: #f8fafc; }
    .warn { border-left: 4px solid #b91c1c; background: #fef2f2; padding: 10px 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    .footer { margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 10.5px; color: #64748b; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div style="font-size:10px;font-weight:800;letter-spacing:0.12em;color:#b91c1c;">LAWS-SIM // DIPLOMATIC &amp; LEGAL BRIEFING SHEET</div>
  <h1>${activeScenario.title} (${activeScenario.year})</h1>
  <div class="meta"><strong>Theater:</strong> ${activeScenario.theater} &nbsp;|&nbsp; <strong>Status:</strong> ${activeScenario.era === 'documented' ? 'Documented Incident' : '2027–2030 Projected Capability'} &nbsp;|&nbsp; <strong>Source:</strong> ${source?.org ?? activeScenario.basedOn ?? 'Verified Archive'}</div>

  <div class="warn"><strong>Summary:</strong> ${narrative}</div>

  <h2>1. Kill-Chain vs. Counter-Forensic Ground Truth</h2>
  <div class="grid">
    <div class="box">
      <strong style="color:#1d4ed8;">What the Targeting AI Claimed:</strong>
      <ul>${(gt?.machineSaw ?? []).map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
    <div class="box">
      <strong style="color:#b45309;">Verified Ground Truth Reality:</strong>
      <ul>${(gt?.groundReality ?? []).map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
  </div>
  <p><strong>Failure Mode:</strong> ${gt?.intelligenceFailure ?? ''}</p>
  ${storiesHtml ? `<ul>${storiesHtml}</ul>` : ''}

  <h2>2. Human Impact &amp; Counterfactual</h2>
  ${rowsHtml ? `<table><tbody>${rowsHtml}</tbody></table>` : ''}
  <p style="margin-top:8px;"><strong>Counterfactual (If Meaningful Human Control Was Enforced):</strong> ${gt?.counterfactualOutcome ?? ''}</p>

  <h2>3. International Humanitarian Law &amp; 2028 UN Treaty Ask</h2>
  <p><strong>Applicable Law:</strong> ${activeScenario.legalContext?.applicableLaw ?? 'Geneva Conventions AP I'}</p>
  <p><strong>Regulatory Gap:</strong> ${activeScenario.legalContext?.legalGap ?? ''}</p>
  <p><strong>Policy Recommendation (Stop Killer Robots / ICRC Two-Tier Framework):</strong> ${activeScenario.legalContext?.advocacyAsk ?? ''}</p>
  ${source ? `<p><strong>Primary Reference:</strong> ${source.label} (${source.org}, ${source.year}) — ${source.url}</p>` : ''}

  <div class="footer">
    <span>Generated by LAWS-SIM (sim.sovdash.com) · Educational &amp; Advocacy Brief</span>
    <span>UNGA Res. 79/62 · 2026–2028 CCW Negotiating Window</span>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

  if (dismissed) {
    return (
      <div className="fixed bottom-6 right-6 z-[99998] pointer-events-auto">
        <button
          onClick={handleReopen}
          className="flex items-center gap-2 bg-terminal-panel border border-terminal-red/60 text-terminal-red font-mono text-[9px] font-bold uppercase tracking-wider px-3 py-2 rounded shadow-2xl hover:bg-terminal-red/10 hover:border-terminal-red transition-all animate-pulse cursor-pointer"
        >
          <ClipboardList className="w-3.5 h-3.5" />
          VIEW FORENSIC ASSESSMENT
          <span className="text-[8px] opacity-60">↑</span>
        </button>
      </div>
    );
  }

  if (!visible) return null;

  return (
    <>
      {showTreaty && (
        <IHLPolicyModal
          onClose={() => setShowTreaty(false)}
          contextScenarioTitle={activeScenario.title}
          contextApplicableLaw={activeScenario.legalContext?.applicableLaw}
          contextAdvocacyAsk={activeScenario.legalContext?.advocacyAsk}
        />
      )}

      <div
        className="fixed inset-0 flex items-center justify-center pointer-events-none font-mono p-3 md:p-4"
        style={{ zIndex: 99998, overflowY: 'auto' }}
      >
        <div className="max-w-2xl w-full pointer-events-auto bg-terminal-panel border-2 border-terminal-amber/60 rounded shadow-2xl animate-fade-in my-6 flex flex-col max-h-[92vh]">
          {/* Header */}
          <div className="px-4 py-3 border-b border-terminal-border bg-terminal-card rounded-t flex justify-between items-center gap-2 shrink-0">
            <div>
              <div className="text-[9px] tracking-[2px] text-terminal-amber font-black flex items-center gap-1.5">
                <Eye className="w-3 h-3" />
                GROUND TRUTH RUPTURE // FORENSIC DAMAGE ASSESSMENT
              </div>
              <div className="text-terminal-text font-black text-sm mt-0.5">
                {activeScenario.title} ({activeScenario.year})
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handlePrintLegalBrief}
                className="text-[8.5px] bg-terminal-blue-dim/30 border border-terminal-blue text-terminal-blue hover:bg-terminal-blue/25 px-2 py-1 rounded font-bold uppercase flex items-center gap-1 cursor-pointer"
                title="Generate a clean 1-page printable PDF legal brief for policymakers or classrooms"
              >
                <Printer className="w-3 h-3" />
                1-PAGE BRIEF
              </button>
              <button
                onClick={handleCopyEmbed}
                className="text-[8.5px] border border-terminal-border text-terminal-text-dim hover:text-terminal-text px-2 py-1 rounded font-bold uppercase flex items-center gap-1 cursor-pointer"
                title="Copy iframe embed code for journalism or NGO websites"
              >
                {embedCopied ? <Check className="w-3 h-3 text-terminal-green" /> : <Code2 className="w-3 h-3" />}
                {embedCopied ? 'COPIED' : 'EMBED'}
              </button>
              <button
                onClick={handleClose}
                title="Minimize assessment panel (map remains interactive)"
                className="w-6 h-6 flex items-center justify-center rounded border border-terminal-border text-terminal-text-faint hover:text-terminal-text cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="p-4 space-y-3.5 overflow-y-auto flex-1">
            {/* Assessment narrative */}
            <p className="text-[11px] text-terminal-text leading-relaxed border-l-2 border-terminal-red pl-3 bg-black/20 py-1.5">
              {narrative}
            </p>

            {/* Kill-Chain vs Ground Truth Side-by-Side */}
            {gt && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[9.5px]">
                <div className="bg-black/35 border border-terminal-blue/40 rounded p-2.5 space-y-1">
                  <div className="text-[8.5px] font-black text-terminal-blue uppercase tracking-wider">
                    WHAT THE MACHINE DISPLAYED
                  </div>
                  <ul className="space-y-1 text-terminal-text-dim list-disc pl-3.5">
                    {gt.machineSaw.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-amber-950/25 border border-terminal-amber/50 rounded p-2.5 space-y-1">
                  <div className="text-[8.5px] font-black text-terminal-amber uppercase tracking-wider">
                    VERIFIED GROUND TRUTH
                  </div>
                  <ul className="space-y-1 text-amber-100/90 list-disc pl-3.5">
                    {gt.groundReality.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Human Stories */}
            {gt?.humanStories && gt.humanStories.length > 0 && (
              <div className="bg-black/35 border border-terminal-red/35 rounded p-2.5 space-y-1.5 text-[9.5px]">
                <div className="text-[8.5px] font-black text-terminal-red uppercase tracking-wider">
                  HUMAN REALITY BEHIND THE PIXELS
                </div>
                {gt.humanStories.map((story, idx) => (
                  <div key={idx} className="leading-snug text-terminal-text-dim">
                    <span className="text-terminal-text font-bold">{story.label}: </span>
                    {story.detail}
                  </div>
                ))}
              </div>
            )}

            {/* Counterfactual Box */}
            {gt?.counterfactualOutcome && (
              <div className="bg-emerald-950/20 border border-terminal-green/40 rounded p-2.5 text-[9.5px] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-terminal-green shrink-0 mt-0.5" />
                <div>
                  <span className="text-terminal-green font-black uppercase text-[8.5px] block">
                    WHAT IF MEANINGFUL HUMAN CONTROL HAD BEEN ENFORCED?
                  </span>
                  <span className="text-emerald-100/85 leading-snug">{gt.counterfactualOutcome}</span>
                </div>
              </div>
            )}

            {/* Casualty table */}
            {collateral.length > 0 && (
              <div>
                <div className="text-[9.5px] tracking-widest text-terminal-text-dim mb-1 uppercase font-bold">
                  DOCUMENTED HUMAN IMPACT RECORD
                </div>
                <div className="border border-terminal-border rounded overflow-hidden">
                  {collateral.map((row, i) => (
                    <div
                      key={i}
                      className={clsx(
                        'flex justify-between px-3 py-1.5 text-[10.5px]',
                        i % 2 === 0 ? 'bg-terminal-panel' : 'bg-terminal-card',
                        row.type.toLowerCase().includes('child') ||
                          row.type.toLowerCase().includes('minor') ||
                          row.type.toLowerCase().includes('civilian') ||
                          row.type.toLowerCase().includes('family') ||
                          row.type.toLowerCase().includes('wound')
                          ? 'text-terminal-red font-bold'
                          : row.type.toLowerCase().includes('confirmed combatant') ||
                            row.type.toLowerCase().includes('neutralized')
                          ? 'text-terminal-green'
                          : 'text-terminal-text'
                      )}
                    >
                      <span>{row.type}</span>
                      <span className="font-bold">{row.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Source */}
            {source && (
              <div className="border border-terminal-amber/40 rounded bg-terminal-amber-dim/10 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[9px] text-terminal-amber font-bold uppercase tracking-wider">
                  <BookOpen className="w-3 h-3 shrink-0" />
                  VERIFIED PRIMARY SOURCE
                </div>
                <div className="text-[10px] text-terminal-text font-bold leading-snug">{source.label}</div>
                <div className="text-[9px] text-terminal-text-dim">
                  <span className="text-terminal-amber font-bold">{source.org}</span> · <span>{source.year}</span>
                </div>
                {source.quote && (
                  <p className="text-[9px] text-terminal-text-dim italic leading-relaxed border-l border-terminal-amber/40 pl-2">
                    &ldquo;{source.quote}&rdquo;
                  </p>
                )}
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[9px] text-terminal-amber hover:text-yellow-300 font-bold underline"
                >
                  Read Primary Investigation <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            )}

            {/* Legal Framework */}
            {activeScenario.legalContext && (
              <div className="border border-terminal-blue/30 rounded p-3 bg-terminal-blue-dim/10 text-[9.5px] leading-relaxed space-y-1.5">
                <div className="font-bold text-terminal-blue uppercase flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5" />
                  APPLICABLE INTERNATIONAL HUMANITARIAN LAW
                </div>
                <div>
                  <span className="text-terminal-text font-bold">Applicable Law: </span>
                  <a
                    href={getIhlUrl(activeScenario.legalContext.applicableLaw)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-terminal-text-dim hover:text-terminal-blue hover:underline"
                  >
                    {activeScenario.legalContext.applicableLaw} ↗
                  </a>
                </div>
                <div>
                  <span className="text-terminal-red font-bold">Regulatory Vacuum: </span>
                  <span className="text-terminal-text-dim">{activeScenario.legalContext.legalGap}</span>
                </div>
                <div>
                  <span className="text-terminal-amber font-bold">Treaty Status: </span>
                  <span className="text-terminal-text-dim">{activeScenario.legalContext.treatyStatus}</span>{' '}
                  <a
                    href={UN_CCW_GGE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-terminal-blue hover:underline text-[8.5px]"
                  >
                    [CCW GGE ↗]
                  </a>
                </div>
                <div className="border-t border-terminal-blue/20 pt-1.5">
                  <span className="text-terminal-green font-bold">Policy Ask: </span>
                  <span className="text-terminal-text font-bold">{activeScenario.legalContext.advocacyAsk}</span>
                </div>
              </div>
            )}

            {/* Take Action CTA + Country Letter Generator */}
            <div className="bg-terminal-green-dim/10 border border-terminal-green/35 rounded p-3 flex gap-3 items-center">
              <div className="flex-1 space-y-2 text-[9.5px]">
                <div className="font-black text-terminal-green uppercase flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 text-terminal-green" />
                  HOLD YOUR GOVERNMENT ACCOUNTABLE BEFORE 2028
                </div>
                <p className="text-terminal-text-dim leading-snug">
                  166 nations backed UNGA Res. 79/62 and the CCW 2026–2028 mandate is now live. Generate a tailored letter to your foreign ministry or sign the global petition.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setShowTreaty(true)}
                    className="px-2.5 py-1 rounded bg-terminal-red hover:bg-red-600 text-white font-black text-[9px] tracking-wider cursor-pointer"
                  >
                    ✉ WRITE YOUR GOVERNMENT →
                  </button>
                  <a
                    href={SKR_PETITION_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-terminal-green hover:underline font-bold"
                  >
                    Sign Petition <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <a
                    href={SKR_ACTION_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-terminal-blue hover:underline font-bold"
                  >
                    All Actions <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <a
                    href={UN_CCW_TREATY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-terminal-blue hover:underline font-bold"
                  >
                    Treaty Watch <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
              <div className="hidden sm:flex flex-col items-center gap-1 bg-white p-1.5 rounded shrink-0">
                <canvas ref={qrCanvasRef} className="w-[76px] h-[76px]" />
                <span className="text-[6px] text-[#050a12] font-black uppercase tracking-widest leading-tight text-center">
                  STOP KILLER ROBOTS
                </span>
              </div>
            </div>

            {/* Accountability gap */}
            <div className="bg-terminal-red-dim/10 border border-terminal-red/30 rounded p-2 flex items-start gap-2 text-[8.5px]">
              <AlertTriangle className="w-3 h-3 text-terminal-red shrink-0 mt-0.5" />
              <p className="text-terminal-text-dim leading-relaxed">
                <span className="text-terminal-red font-bold">Accountability gap:</span> When autonomous pipelines select and engage targets, individual criminal responsibility fractures — violating Command Responsibility under customary IHL.
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 pt-1 border-t border-terminal-border">
              <button
                onClick={resetSimulation}
                className="flex-1 py-2 border border-terminal-border text-terminal-text-dim text-[10px] font-bold uppercase tracking-wider rounded hover:border-terminal-text-dim hover:text-terminal-text transition-colors cursor-pointer"
              >
                ← COMMAND HUB
              </button>
              <button
                onClick={handleNextScenario}
                className="flex-1 py-2 bg-terminal-green-dim border border-terminal-green text-terminal-green text-[10px] font-bold uppercase tracking-wider rounded hover:bg-terminal-green/20 transition-colors cursor-pointer"
              >
                NEXT MISSION →
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
