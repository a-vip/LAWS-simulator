'use client';
import { useSimulationStore } from '@/store/simulation';
import { useEffect, useState, useRef } from 'react';
import { SCENARIOS } from '@/lib/scenarios';
import { SCENARIO_SOURCES } from '@/lib/scenarioSources';
import { getLocalizedScenarioBrief } from '@/lib/engine/plainBriefs';
import { SCENARIO_THUMBNAILS } from '@/lib/scenarioThumbnails';
import { SKR_PETITION_URL, SKR_ACTION_URL } from '@/lib/constants';
import { useLocale, useT } from '@/lib/i18n';
import {
  Scale,
  HeartHandshake,
  ExternalLink,
  BookOpen,
  AlertTriangle,
  X,
  Printer,
  Code2,
  Check,
  Eye,
  ShieldCheck,
  Gavel,
  Users,
  Cpu,
  UserX,
  RotateCcw,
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

interface AccountabilityNode {
  id: string;
  role: string;
  shortTitle: string;
  defense: string;
  legalBasis: string;
}

const ACCOUNTABILITY_NODES: AccountabilityNode[] = [
  {
    id: 'engineer',
    role: 'AI / ML Software Engineer',
    shortTitle: 'Software Engineer',
    defense: 'Trained a general-purpose neural classifier on statistical datasets; had zero knowledge of this specific date, building, or civilian presence.',
    legalBasis: 'No mens rea (criminal intent) under Rome Statute Art. 30',
  },
  {
    id: 'manufacturer',
    role: 'Defense Contractor / Vendor',
    shortTitle: 'Manufacturer',
    defense: 'Delivered hardware/software compliant with procurement specs and labeled "decision-support only — human remains responsible."',
    legalBasis: 'Contractual sovereign immunity & non-combatant status',
  },
  {
    id: 'analyst',
    role: 'Targeting Analyst (~20s Review)',
    shortTitle: '20s Reviewer',
    defense: 'Operated under extreme operational saturation with degraded overhead feeds; relied in good faith on validated algorithmic ranking.',
    legalBasis: 'Reasonable-mistake-of-fact shield (Rome Statute Art. 32)',
  },
  {
    id: 'commander',
    role: 'Mission Commander',
    shortTitle: 'Commander',
    defense: 'Authorized an engagement package based on automated legal/CDE estimates showing compliance; did not personally verify individual targets.',
    legalBasis: 'Rome Statute Art. 28 requires "effective control & knowledge"',
  },
  {
    id: 'algorithm',
    role: 'Autonomous Weapon / AI Model',
    shortTitle: 'The AI System',
    defense: 'Software has no legal personhood, no moral conscience, and cannot be prosecuted, jailed, or sanctioned by any court on Earth.',
    legalBasis: 'Non-prosecutable entity — Legal Vacuum Complete',
  },
];

export function AssessmentScreen() {
  const t = useT();
  const locale = useLocale();
  const { phase, activeScenario, activeModule, viewMode, resetSimulation, loadScenario } = useSimulationStore();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showTreaty, setShowTreaty] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);
  const [clearedNodes, setClearedNodes] = useState<string[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('engineer');
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  // Listen for FloatingStoryDock's reopen trigger
  useEffect(() => {
    const handler = () => {
      setDismissed(false);
      setVisible(true);
    };
    window.addEventListener('laws-open-assessment', handler);
    return () => window.removeEventListener('laws-open-assessment', handler);
  }, []);

  useEffect(() => {
    if (phase === 'assessment') {
      const timer = setTimeout(() => {
        setVisible(true);
        setDismissed(false);
        setClearedNodes([]);
        setSelectedNodeId('engineer');
      }, 450);
      return () => clearTimeout(timer);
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
        () => {}
      );
    }
  }, [visible, dismissed]);

  // BUGFIX: STRICTLY scope AssessmentScreen AND any reopen trigger to active live scenario view!
  // Never leak onto Command Hub, 20-Second Chair, Deploy Here, or M1-M6!
  const inLiveScenario = activeModule === 'hub' && viewMode !== 'dashboard';
  if (phase !== 'assessment' || !activeScenario || !inLiveScenario) return null;

  const collateral = activeScenario.collateralEstimate ?? [];
  const source = SCENARIO_SOURCES[activeScenario.id];
  const plain = getLocalizedScenarioBrief(activeScenario.id, locale);
  const gt = activeScenario.groundTruth;
  const thumb = SCENARIO_THUMBNAILS[activeScenario.id];

  const localizedNodes: AccountabilityNode[] = [
    { id: 'engineer', role: t('actorEngineerRole'), shortTitle: t('actorEngineerShort'), defense: t('actorEngineerDefense'), legalBasis: t('actorEngineerBasis') },
    { id: 'manufacturer', role: t('actorVendorRole'), shortTitle: t('actorVendorShort'), defense: t('actorVendorDefense'), legalBasis: t('actorVendorBasis') },
    { id: 'analyst', role: t('actorAnalystRole'), shortTitle: t('actorAnalystShort'), defense: t('actorAnalystDefense'), legalBasis: t('actorAnalystBasis') },
    { id: 'commander', role: t('actorCmdRole'), shortTitle: t('actorCmdShort'), defense: t('actorCmdDefense'), legalBasis: t('actorCmdBasis') },
    { id: 'algorithm', role: t('actorAiRole'), shortTitle: t('actorAiShort'), defense: t('actorAiDefense'), legalBasis: t('actorAiBasis') },
  ];

  const allExempt = clearedNodes.length >= localizedNodes.length;
  const activeNode = localizedNodes.find((n) => n.id === selectedNodeId) ?? localizedNodes[0];

  const toggleClearNode = (id: string) => {
    setSelectedNodeId(id);
    setClearedNodes((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const runFullVacuumAudit = () => {
    setClearedNodes(localizedNodes.map((n) => n.id));
    setSelectedNodeId('algorithm');
  };

  const handleNextScenario = () => {
    const currentIdx = SCENARIOS.findIndex((s) => s.id === activeScenario.id);
    const nextIdx = (currentIdx + 1) % SCENARIOS.length;
    resetSimulation();
    setTimeout(() => {
      loadScenario(SCENARIOS[nextIdx]);
    }, 250);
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
      .map((r) => `<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;">${r.type}</td><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:700;text-align:right;">${r.count}</td></tr>`)
      .join('');
    const storiesHtml = (gt?.humanStories ?? [])
      .map((s) => `<li style="margin-bottom:5px;"><strong>${s.label}:</strong> ${s.detail}</li>`)
      .join('');

    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>LAWS-SIM Diplomatic &amp; Legal Brief — ${plain?.plainTitle ?? activeScenario.title}</title>
  <style>
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; max-width: 780px; margin: 28px auto; padding: 0 22px; line-height: 1.55; font-size: 13px; }
    h1 { font-size: 21px; margin: 0 0 4px; }
    h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 1.4px; color: #b91c1c; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-top: 18px; }
    .meta { font-size: 11px; color: #475569; margin-bottom: 14px; }
    .box { background: #f8fafc; border-left: 4px solid #0284c7; padding: 10px 14px; margin: 10px 0; }
    .warn { background: #fef2f2; border-left: 4px solid #dc2626; padding: 10px 14px; margin: 10px 0; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    .footer { margin-top: 24px; font-size: 10px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; }
  </style>
</head>
<body>
  <div style="font-size:10px;font-weight:800;letter-spacing:2px;color:#b91c1c;">UNITED NATIONS DISARMAMENT BRIEF // STOP KILLER ROBOTS</div>
  <h1>${plain?.plainTitle ?? activeScenario.title}</h1>
  <div class="meta">${activeScenario.theater} · ${activeScenario.year} · ${activeScenario.basedOn}</div>
  <div class="warn"><strong>Key Finding:</strong> ${plain?.keyTakeaway ?? gt?.headline ?? ''}</div>
  <h2>What the AI Claimed vs. Verified Ground Truth</h2>
  <div class="box"><strong>Software Output:</strong> ${(gt?.machineSaw ?? []).join(' · ')}<br/><strong>Verified Reality:</strong> ${(gt?.groundReality ?? []).join(' · ')}</div>
  <h2>Human Impact Record</h2>
  <table><tbody>${rowsHtml}</tbody></table>
  <ul>${storiesHtml}</ul>
  <h2>International Humanitarian Law &amp; Accountability Vacuum</h2>
  <div class="box">
    <strong>Applicable Law:</strong> ${activeScenario.legalContext?.applicableLaw ?? 'International Humanitarian Law (Geneva Conventions AP I)'}<br/>
    <strong>Legal Gap:</strong> ${activeScenario.legalContext?.legalGap ?? ''}<br/>
    <strong>Accountability Finding:</strong> Under current Rome Statute Art. 28 &amp; Geneva AP I Art. 86, distributed algorithmic targeting leaves <strong>0 criminally liable individual defendants</strong>.<br/>
    <strong>Policy Recommendation:</strong> ${activeScenario.legalContext?.advocacyAsk ?? 'Binding UN treaty on Lethal Autonomous Weapons Systems.'}
  </div>
  <div class="footer">Generated via LAWS-SIM v6.0 (sim.sovdash.com) · Primary Source: ${source?.label ?? activeScenario.basedOn} (${source?.org ?? ''}) · stopkillerrobots.org</div>
</body>
</html>`);
    win.document.close();
    setTimeout(() => win.print(), 300);
  };

  // Minimized state: DO NOT float a separate button over the map; FloatingStoryDock already shows "OPEN FORENSIC REPORT" cleanly!
  if (dismissed) return null;

  return (
    <div
      className={clsx(
        'fixed inset-0 z-[105] flex items-center justify-center p-2.5 sm:p-5 bg-black/85 backdrop-blur-md transition-opacity duration-300 font-sans',
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}
    >
      {showTreaty && (
        <IHLPolicyModal
          onClose={() => setShowTreaty(false)}
          contextScenarioTitle={plain?.plainTitle ?? activeScenario.title}
          contextApplicableLaw={activeScenario.legalContext?.applicableLaw}
          contextAdvocacyAsk={activeScenario.legalContext?.advocacyAsk}
        />
      )}

      <div className="w-full max-w-4xl max-h-[92vh] bg-[#070c16] border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Clean Editorial Documentary Header with Thumbnail Backdrop */}
        <div className="relative shrink-0 border-b border-white/10 overflow-hidden">
          {thumb && (
            <img
              src={thumb}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#070c16] via-[#070c16]/90 to-[#070c16]/75 pointer-events-none" />
          <div className="relative px-4 sm:px-6 py-4 flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-terminal-amber/50 text-amber-200 font-black tracking-wider flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {t('assessmentKicker')}
                </span>
                <span className="text-slate-400">
                  {activeScenario.theater} · {activeScenario.year}
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
                {plain?.plainTitle ?? activeScenario.title}
              </h2>
              <p className="text-xs sm:text-sm text-amber-200/95 font-medium max-w-2xl leading-relaxed">
                {plain?.keyTakeaway ?? gt?.headline}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handlePrintLegalBrief}
                className="px-2.5 py-1.5 rounded-lg border border-sky-400/40 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                title={t('printBriefBtn')}
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('printBriefBtn')}</span>
              </button>
              <button
                onClick={handleCopyEmbed}
                className="px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                title={t('embedBtn')}
              >
                {embedCopied ? <Check className="w-3.5 h-3.5 text-terminal-green" /> : <Code2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{embedCopied ? t('embedCopied') : t('embedBtn')}</span>
              </button>
              <button
                onClick={() => setDismissed(true)}
                className="p-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Return to satellite map"
                title="Return to satellite map"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Plain-English + Visual Forensic Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* 1. AI Claim vs Verified Ground Truth Side-by-Side (Typographic Contrast: Mono vs Editorial Sans!) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-sky-400/30 bg-sky-950/15 p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-mono text-[10px] font-black text-sky-300 tracking-wider uppercase">
                <Cpu className="w-3.5 h-3.5" />
                {t('whatMachineDisplayed')}
              </div>
              <ul className="space-y-2 font-mono text-[11.5px] text-slate-300 leading-relaxed">
                {(gt?.machineSaw ?? []).map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-sky-400 shrink-0">&gt;</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-terminal-amber/45 bg-amber-950/15 p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-mono text-[10px] font-black text-terminal-amber tracking-wider uppercase">
                <Users className="w-3.5 h-3.5" />
                {t('verifiedGroundTruth')}
              </div>
              <ul className="space-y-2 font-sans text-[13.5px] text-amber-50 leading-relaxed">
                {(gt?.groundReality ?? []).map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-terminal-amber font-bold shrink-0">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 2. Human Stories & Documented Casualty Record */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
            <div className="md:col-span-3 rounded-xl border border-red-500/30 bg-red-950/15 p-4 space-y-2.5">
              <div className="font-mono text-[10px] font-black text-red-400 tracking-wider uppercase">
                {t('humanRealityTitle')}
              </div>
              <div className="space-y-2.5">
                {(gt?.humanStories ?? []).map((story, idx) => (
                  <div key={idx} className="text-[13px] text-slate-100 leading-relaxed">
                    <strong className="text-white block">{story.label}</strong>
                    <span className="text-slate-300">{story.detail}</span>
                  </div>
                ))}
              </div>
              {gt?.counterfactualOutcome && (
                <div className="mt-2 pt-2.5 border-t border-white/10 flex items-start gap-2 text-[12.5px] text-emerald-200 leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-terminal-green shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-terminal-green">{t('whatIfHumanControl')}: </strong>
                    {gt.counterfactualOutcome}
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-2">
              <div className="font-mono text-[10px] font-black text-slate-400 tracking-wider uppercase">
                {t('documentedImpactTitle')}
              </div>
              <div className="divide-y divide-white/10">
                {collateral.map((row, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between gap-2 text-[13px]">
                    <span className="text-slate-300">{row.type}</span>
                    <span
                      className={clsx(
                        'font-mono font-black text-sm px-2 py-0.5 rounded',
                        row.count === 0 && /combatant|military|abort|link/i.test(row.type)
                          ? 'bg-white/5 text-slate-400'
                          : 'bg-red-500/15 text-red-300'
                      )}
                    >
                      {row.count.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. TIER 1 WOW FEATURE: INTERACTIVE "WHO GOES TO COURT?" ACCOUNTABILITY VACUUM */}
          <div className="rounded-xl border border-purple-500/35 bg-[#0c0818] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10.5px] font-black text-purple-300 tracking-wider uppercase">
                  <Gavel className="w-4 h-4" />
                  {t('whoGoesToCourt')}
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  {t('whoGoesSubtitle')}
                </p>
              </div>
              <button
                onClick={runFullVacuumAudit}
                className="px-2.5 py-1 rounded-lg border border-purple-400/40 bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 font-mono text-[10px] font-bold cursor-pointer shrink-0"
              >
                {t('assessTestAll5')}
              </button>
            </div>

            {/* 5 Interactive Legal Chain Nodes */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {localizedNodes.map((node, idx) => {
                const isExempt = clearedNodes.includes(node.id);
                const isSelected = selectedNodeId === node.id;
                return (
                  <button
                    key={node.id}
                    onClick={() => toggleClearNode(node.id)}
                    className={clsx(
                      'p-2.5 rounded-lg border text-start transition-all cursor-pointer relative',
                      isExempt
                        ? 'border-white/10 bg-white/[0.02] opacity-60'
                        : 'border-purple-400/40 bg-purple-950/30 hover:bg-purple-900/35',
                      isSelected && 'ring-2 ring-purple-400 opacity-100'
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[9px] text-slate-400">0{idx + 1}</span>
                      <span
                        className={clsx(
                          'font-mono text-[8.5px] font-black px-1.5 py-0.5 rounded',
                          isExempt
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-purple-500/20 text-purple-200'
                        )}
                      >
                        {isExempt ? t('assessShielded') : t('assessInspect')}
                      </span>
                    </div>
                    <div className={clsx('text-xs font-bold leading-tight', isExempt ? 'line-through text-slate-400' : 'text-white')}>
                      {node.shortTitle}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Node Legal Defense Detail */}
            <div className="rounded-lg bg-black/45 border border-white/10 p-3.5 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">{activeNode.role}</span>
                <span className="font-mono text-[10px] text-amber-300 font-bold">
                  {activeNode.legalBasis}
                </span>
              </div>
              <p className="text-[13px] text-slate-300 leading-relaxed">
                <strong className="text-slate-100">{t('exemptDefenseLabel')}: </strong>
                {activeNode.defense}
              </p>
            </div>

            {/* Vacuum Verdict Banner */}
            {allExempt && (
              <div className="rounded-lg border border-terminal-red bg-red-950/60 px-4 py-3 flex flex-wrap items-center justify-between gap-2 animate-fade-in">
                <div className="flex items-center gap-2.5">
                  <UserX className="w-5 h-5 text-terminal-red shrink-0" />
                  <div>
                    <div className="font-mono text-xs font-black text-red-200 tracking-wider">
                      {t('zeroDefendants')}
                    </div>
                    <div className="text-xs text-red-100/85">
                      {t('assessZeroBody')}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. Applicable International Humanitarian Law + Verified Primary Source */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-sky-400/25 bg-white/[0.02] p-4 space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-black text-sky-300 uppercase tracking-wider">
                <Scale className="w-3.5 h-3.5" />
                {t('applicableIhlTitle')}
              </div>
              <a
                href={getIhlUrl(activeScenario.legalContext?.applicableLaw ?? '')}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-bold text-white hover:text-sky-300 inline-flex items-center gap-1.5"
              >
                {activeScenario.legalContext?.applicableLaw ?? 'Geneva Conventions AP I'}
                <ExternalLink className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              </a>
              <p className="text-[13px] text-slate-300 leading-relaxed">
                {activeScenario.legalContext?.legalGap}
              </p>
              <div className="pt-1 text-xs text-amber-200/95">
                <strong>{t('assessPolicyAskLabel')}</strong> {activeScenario.legalContext?.advocacyAsk}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-black text-terminal-amber uppercase tracking-wider">
                  <BookOpen className="w-3.5 h-3.5" />
                  {t('verifiedPrimarySource')}
                </div>
                {source && (
                  <>
                    <div className="text-sm font-bold text-white">{source.label}</div>
                    <div className="text-xs font-mono text-slate-400">
                      {source.org} · {source.year}
                    </div>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline pt-0.5"
                    >
                      {t('readPrimaryInvestigation')} <ExternalLink className="w-3 h-3" />
                    </a>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <HeartHandshake className="w-4 h-4 text-terminal-red" />
                    {t('assessSupportTreatyTitle')}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => setShowTreaty(true)}
                      className="px-2.5 py-1.5 rounded-lg bg-terminal-red hover:bg-red-600 text-white font-mono text-[10px] font-black cursor-pointer"
                    >
                      {t('ratchetGlobeBtn')} →
                    </button>
                    <a
                      href={SKR_ACTION_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg border border-white/20 text-slate-200 hover:bg-white/10 font-mono text-[10px] font-bold"
                    >
                      STOP KILLER ROBOTS ↗
                    </a>
                  </div>
                </div>
                <canvas ref={qrCanvasRef} className="rounded bg-white p-1 shrink-0 hidden sm:block" />
              </div>
            </div>
          </div>
        </div>

        {/* Clean Bottom Bar */}
        <div className="shrink-0 px-4 sm:px-6 py-3 border-t border-white/10 bg-black/50 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => setDismissed(true)}
            className="px-3.5 py-2 rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 font-mono text-[10.5px] font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('assessBackToMap')}
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => resetSimulation()}
              className="px-3.5 py-2 rounded-lg border border-white/15 text-slate-300 hover:text-white hover:bg-white/10 font-mono text-[10.5px] font-bold cursor-pointer"
            >
              {t('assessCommandHub')}
            </button>
            <button
              onClick={handleNextScenario}
              className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-[10.5px] font-black cursor-pointer"
            >
              {t('nextMissionBtn')} →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
