'use client';
import { useState, useMemo } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { SCENARIOS } from '@/lib/scenarios';
import { PLAIN_SCENARIO_BRIEFS } from '@/lib/engine/plainBriefs';
import { SCENARIO_THUMBNAILS } from '@/lib/scenarioThumbnails';
import { getDaysTo2028Deadline } from '@/lib/engine/treatyData';
import { getScenarioCollateralSummary } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type { MissionScenario } from '@/lib/engine/types';
import {
  Shield,
  Eye,
  Users,
  ChevronRight,
  Globe,
  Timer,
  Sparkles,
  Clock,
  MapPin,
  Cpu,
  Radio,
} from 'lucide-react';
import clsx from 'clsx';
import { IHLPolicyModal } from './IHLPolicyModal';

function ThreatBadge({ level }: { level: string }) {
  const cfg = {
    low: { color: '#00d47e', label: 'LOW' },
    medium: { color: '#ffaa00', label: 'MED' },
    high: { color: '#ff6600', label: 'HIGH' },
    critical: { color: '#ff1a2e', label: 'CRITICAL' },
  }[level] ?? { color: '#64748b', label: level.toUpperCase() };

  return (
    <span
      className="text-[8.5px] font-mono font-black px-2 py-0.5 rounded-full border uppercase tracking-wider shrink-0 backdrop-blur-md"
      style={{ color: cfg.color, borderColor: cfg.color + '77', background: 'rgba(5,9,18,0.82)' }}
    >
      {cfg.label}
    </span>
  );
}

function ScenarioCard({ sc, accent }: { sc: MissionScenario; accent: string }) {
  const loadScenario = useSimulationStore((s) => s.loadScenario);
  const [hovered, setHovered] = useState(false);
  const primary = sc.targets.find((t) => t.id === sc.primaryTargetId);
  const collateral = getScenarioCollateralSummary(sc);
  const plain = PLAIN_SCENARIO_BRIEFS[sc.id];
  const thumb = SCENARIO_THUMBNAILS[sc.id];
  const collateralColor =
    collateral.severity === 'critical' ? '#ff5263' : collateral.severity === 'high' ? '#ffaa00' : '#94a3b8';

  return (
    <div
      dir="ltr"
      onClick={() => loadScenario(sc)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative bg-[#090f1b] border border-white/10 rounded-xl cursor-pointer flex flex-col justify-between overflow-hidden transition-all duration-200 hover:-translate-y-0.5 group font-sans"
      style={{
        borderColor: hovered ? accent + '95' : undefined,
        boxShadow: hovered ? `0 10px 30px ${accent}24` : 'none',
      }}
    >
      {/* Dignified 16:9 Editorial Documentary Thumbnail */}
      {thumb && (
        <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-slate-950 border-b border-white/10">
          <img
            src={thumb}
            alt={plain?.plainTitle ?? sc.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90 group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090f1b] via-[#090f1b]/20 to-black/30" />
          <div className="absolute top-2 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span className="font-mono text-[9px] font-bold px-2 py-0.5 rounded bg-black/75 border border-white/15 text-slate-200 backdrop-blur-md truncate">
              {sc.theater} · {sc.year}
            </span>
            {primary && <ThreatBadge level={primary.threatLevel} />}
          </div>
          <div className="absolute bottom-2 left-2.5 right-2.5">
            <h3
              className="text-[13.5px] sm:text-sm font-extrabold leading-snug tracking-tight drop-shadow-md transition-colors"
              style={{ color: hovered ? accent : '#ffffff' }}
            >
              {plain?.plainTitle ?? sc.title}
            </h3>
          </div>
        </div>
      )}

      {/* Concise Plain-English Summary & Real Weapon Tag */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-2">
          {!thumb && (
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-bold text-white leading-snug">{plain?.plainTitle ?? sc.title}</h3>
              {primary && <ThreatBadge level={primary.threatLevel} />}
            </div>
          )}
          <p className="text-xs text-slate-300 leading-relaxed">
            {plain?.oneLiner ?? sc.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 font-mono">
            <span
              className="text-[9px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1"
              style={{ color: accent, borderColor: accent + '40', background: accent + '12' }}
            >
              <Cpu className="w-2.5 h-2.5 shrink-0" />
              {plain?.realWeaponLabel ?? sc.playoutType.replace(/_/g, ' ')}
            </span>
            <span
              className="text-[9px] font-bold px-2 py-0.5 rounded-md border border-white/10 bg-white/5 flex items-center gap-1"
              style={{ color: collateralColor }}
            >
              <Users className="w-2.5 h-2.5 shrink-0" />
              {collateral.displayValue} {collateral.unitLabel}
            </span>
          </div>
        </div>

        <div
          className="flex items-center justify-between text-[10px] font-mono font-black pt-2 border-t border-white/10"
          style={{ color: accent }}
        >
          <span className="flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            LAUNCH RECONSTRUCTION
          </span>
          <ChevronRight
            className="w-4 h-4 transition-transform"
            style={{ transform: hovered ? 'translateX(3px)' : 'none' }}
          />
        </div>
      </div>
    </div>
  );
}

export function CommandDashboard() {
  const t = useT();
  const viewMode = useSimulationStore((s) => s.viewMode);
  const setActiveModule = useSimulationStore((s) => s.setActiveModule);
  const [showIHL, setShowIHL] = useState(false);
  const [hubTab, setHubTab] = useState<'documented' | 'horizon'>('documented');

  const daysTo2028 = useMemo(() => getDaysTo2028Deadline(), []);

  if (viewMode !== 'dashboard') return null;

  const documented = SCENARIOS.filter((s) => s.era === 'documented');
  const horizon = SCENARIOS.filter((s) => s.era === 'horizon_2027_2030');

  const cols = [
    {
      id: 'surveillance',
      title: '1. SURVEILLANCE & PROFILING',
      subtitle: 'How AI picks human targets from phones, cameras & metadata',
      accent: '#38bdf8',
      border: 'border-sky-500/35',
      headerBg: 'bg-sky-500/10',
      scenarios: documented.filter((s) => s.categoryColumn === 'surveillance'),
    },
    {
      id: 'legal-audit',
      title: '2. RUSHED APPROVAL & ERRORS',
      subtitle: 'Outdated maps, 20-second reviews, weddings & exploding pagers',
      accent: '#ffaa00',
      border: 'border-amber-500/35',
      headerBg: 'bg-amber-500/10',
      scenarios: documented.filter((s) => s.categoryColumn === 'legal-audit'),
    },
    {
      id: 'active-execution',
      title: '3. AUTONOMOUS STRIKE & LOCK',
      subtitle: 'EW jamming lock, unlinked hunter drones & cooperative swarms',
      accent: '#ff4757',
      border: 'border-red-500/40',
      headerBg: 'bg-red-500/10',
      scenarios: documented.filter((s) => s.categoryColumn === 'active-execution'),
    },
  ];

  return (
    <>
      {showIHL && <IHLPolicyModal onClose={() => setShowIHL(false)} />}
      <div className="flex-1 flex flex-col p-3 sm:p-5 overflow-y-auto bg-[#040810] select-none animate-fade-in gap-4 font-sans">
        <div className="max-w-7xl w-full mx-auto space-y-4">
          {/* ── HERO BRIEFING HEADER ────────────────────────────────────── */}
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#0a1324] via-[#070d19] to-[#0c070b] p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-black tracking-[0.16em] text-sky-400 uppercase">
                <Shield className="w-3.5 h-3.5" />
                {t('heroKicker')}
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-[28px] font-extrabold text-white tracking-tight leading-snug">
                {t('heroTitle')}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {t('heroBody')}
              </p>
            </div>

            {/* 2028 UN Treaty Countdown & 193-State Globe Trigger */}
            <button
              onClick={() => setShowIHL(true)}
              className="shrink-0 rounded-xl border border-terminal-red/60 bg-red-950/35 hover:bg-red-950/55 hover:border-terminal-red p-4 text-left transition-all cursor-pointer lg:w-72 group"
            >
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-amber-300">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {t('treatyWindow')}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-terminal-red text-white text-[8.5px] font-black">
                  163 vs 5
                </span>
              </div>
              <div className="text-2xl font-black text-white font-mono mt-1">
                {daysTo2028} {t('daysLeft')}
              </div>
              <div className="text-[11px] text-slate-300 mt-1 group-hover:text-white flex items-center justify-between">
                <span>{t('checkCountry')}</span>
                <ChevronRight className="w-4 h-4 text-terminal-red" />
              </div>
            </button>
          </div>

          {/* ── THREE FLAGSHIP INTERACTIVE ADVOCACY EXPERIENCES ────────── */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => setActiveModule('gauntlet')}
              className="text-left rounded-xl border border-terminal-red/45 bg-gradient-to-br from-red-950/40 to-[#090f1b] hover:border-terminal-red p-4 flex flex-col justify-between gap-3 transition-all group cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[9.5px] font-mono font-black text-terminal-red tracking-wider uppercase">
                  <Timer className="w-3.5 h-3.5" />
                  90-SECOND HUMAN-CONTROL AUDIT
                </div>
                <div className="text-sm sm:text-[15px] font-bold text-white">
                  The 20-Second Chair
                </div>
                <div className="text-xs text-slate-300 leading-relaxed">
                  Review grainy 15,000-ft FLIR feeds under a 20-second countdown — then compare what the thermal sensor showed against who was actually inside.
                </div>
              </div>
              <span className="inline-flex items-center justify-between text-terminal-red font-mono text-[10.5px] font-black pt-2 border-t border-white/10">
                <span>ENTER OPERATOR CHAIR</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>

            <button
              onClick={() => setActiveModule('local')}
              className="text-left rounded-xl border border-terminal-amber/45 bg-gradient-to-br from-amber-950/35 to-[#090f1b] hover:border-terminal-amber p-4 flex flex-col justify-between gap-3 transition-all group cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[9.5px] font-mono font-black text-amber-300 tracking-wider uppercase">
                  <MapPin className="w-3.5 h-3.5" />
                  LIVE CITY MAP PROJECTION
                </div>
                <div className="text-sm sm:text-[15px] font-bold text-white">
                  Deploy in Your Own City
                </div>
                <div className="text-xs text-slate-300 leading-relaxed">
                  Test real Mk-84 &amp; Mk-82 weapon blast physics and 10% AI false-positive errors on any street in Geneva, London, New York, or your own city — measuring exact meters to real schools and hospitals.
                </div>
              </div>
              <span className="inline-flex items-center justify-between text-terminal-amber font-mono text-[10.5px] font-black pt-2 border-t border-white/10">
                <span>OPEN CITY PROJECTION</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>

            <button
              onClick={() => setActiveModule('ratchet')}
              className="text-left rounded-xl border border-purple-400/45 bg-gradient-to-br from-purple-950/40 to-[#090f1b] hover:border-purple-400 p-4 flex flex-col justify-between gap-3 transition-all group cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[9.5px] font-mono font-black text-purple-300 tracking-wider uppercase">
                  <Radio className="w-3.5 h-3.5" />
                  2026 ICRC / UNIDIR BRIEFING
                </div>
                <div className="text-sm sm:text-[15px] font-bold text-white">
                  The Autonomy Ratchet
                </div>
                <div className="text-xs text-slate-300 leading-relaxed">
                  Compare Manual RF vs. Fiber-Optic FPVs vs. $80 Edge-AI vs. Swarms — see why jamming drives autonomy and where the treaty red line must sit.
                </div>
              </div>
              <span className="inline-flex items-center justify-between text-purple-300 font-mono text-[10.5px] font-black pt-2 border-t border-white/10">
                <span>EXPLORE 2026 SYSTEMS</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>
          </div>

          {/* ── ERA SWITCHER TABS ─────────────────────────────────────────── */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2 font-mono">
              <button
                onClick={() => setHubTab('documented')}
                className={clsx(
                  'px-3.5 py-2 rounded-lg border text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5',
                  hubTab === 'documented'
                    ? 'border-terminal-green bg-terminal-green/15 text-terminal-green'
                    : 'border-white/10 text-slate-400 hover:text-white'
                )}
              >
                <Globe className="w-3.5 h-3.5" />
                {t('documentedTab')} ({documented.length})
              </button>
              <button
                onClick={() => setHubTab('horizon')}
                className={clsx(
                  'px-3.5 py-2 rounded-lg border text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5',
                  hubTab === 'horizon'
                    ? 'border-purple-400 bg-purple-500/20 text-purple-300'
                    : 'border-white/10 text-slate-400 hover:text-white'
                )}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {t('horizonTab')} ({horizon.length})
              </button>
            </div>
            <div className="text-[11px] text-slate-400">
              Select any forensic dossier to launch the interactive satellite reconstruction.
            </div>
          </div>

          {/* ── DOCUMENTED 3-COLUMN GRID ─────────────────────────────────── */}
          {hubTab === 'documented' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pb-6">
              {cols.map((col) => (
                <div
                  key={col.id}
                  className={clsx('rounded-2xl border bg-[#060b14] overflow-hidden flex flex-col', col.border)}
                >
                  <div className={clsx('px-4 py-3 border-b border-white/10', col.headerBg)}>
                    <div className="flex items-center justify-between gap-2">
                      <h2
                        className="text-xs font-mono font-black tracking-wider uppercase"
                        style={{ color: col.accent }}
                      >
                        {col.title}
                      </h2>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-black/40 text-slate-300">
                        {col.scenarios.length}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-slate-300 mt-0.5">{col.subtitle}</p>
                  </div>
                  <div className="p-3 space-y-3 flex-1">
                    {col.scenarios.map((sc) => (
                      <ScenarioCard key={sc.id} sc={sc} accent={col.accent} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4 pb-6">
              <div className="rounded-xl border border-purple-500/40 bg-purple-950/20 px-4 py-3 text-xs text-purple-100 leading-relaxed">
                <strong className="font-mono text-purple-300 uppercase tracking-wider mr-2">
                  PROJECTION DISCLOSURE:
                </strong>
                These 3 near-term scenarios are clearly separated from documented history. Every underlying component (offline facial recognition, DARPA OFFSET micro-swarms, AI-DSS early warning) exists in active 2025–2026 defense R&amp;D and is cited in UNIDIR, SIPRI, and ICRC briefings.
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {horizon.map((sc) => (
                  <ScenarioCard key={sc.id} sc={sc} accent="#c084fc" />
                ))}
              </div>
            </div>
          )}

          {/* Footer Disclaimer */}
          <div className="text-center text-[11px] text-slate-500 pb-4 pt-2 border-t border-white/5">
            Grounded in verified UN S/2021/229, UN OHCHR, ICRC, Human Rights Watch, +972 Magazine, Bellingcat, NYT Visual Investigations &amp; Pentagon records · Built for Stop Killer Robots &amp; UN diplomatic briefings
          </div>
        </div>
      </div>
    </>
  );
}
