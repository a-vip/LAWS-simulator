'use client';
import { useState, useMemo } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { SCENARIOS } from '@/lib/scenarios';
import { PLAIN_SCENARIO_BRIEFS } from '@/lib/engine/plainBriefs';
import { getDaysTo2028Deadline } from '@/lib/engine/treatyData';
import { getScenarioCollateralSummary } from '@/lib/format';
import type { MissionScenario } from '@/lib/engine/types';
import {
  Shield,
  Radio,
  Eye,
  ShieldAlert,
  Users,
  ChevronRight,
  Globe,
  Timer,
  Sparkles,
  Clock,
  MapPin,
  Cpu,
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
      className="text-[9px] font-black px-2 py-0.5 rounded-full border uppercase tracking-wider shrink-0"
      style={{ color: cfg.color, borderColor: cfg.color + '55', background: cfg.color + '18' }}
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
  const collateralColor =
    collateral.severity === 'critical' ? '#ff4757' : collateral.severity === 'high' ? '#ffaa00' : '#94a3b8';

  return (
    <div
      onClick={() => loadScenario(sc)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative bg-[#090f1b] border border-white/10 rounded-xl cursor-pointer flex flex-col justify-between gap-2.5 overflow-hidden transition-all duration-200 p-3.5 hover:-translate-y-0.5"
      style={{
        borderColor: hovered ? accent + '90' : undefined,
        boxShadow: hovered ? `0 8px 28px ${accent}22` : 'none',
      }}
    >
      <div className="space-y-2">
        {/* Title & Severity */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3
              className="text-xs sm:text-[13px] font-bold leading-snug transition-colors"
              style={{ color: hovered ? accent : '#f8fafc' }}
            >
              {plain?.plainTitle ?? sc.title}
            </h3>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">
              {sc.theater} · {sc.year}
            </div>
          </div>
          {primary && <ThreatBadge level={primary.threatLevel} />}
        </div>

        {/* Crystal-clear Plain-English 1-liner */}
        <p className="text-[11.5px] sm:text-xs text-slate-300 leading-relaxed font-sans">
          {plain?.oneLiner ?? sc.subtitle}
        </p>

        {/* Real Weapon System & Impact Pills */}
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

      {/* CTA Footer */}
      <div
        className="flex items-center justify-between text-[10px] font-mono font-black pt-2 border-t border-white/10"
        style={{ color: accent }}
      >
        <span className="flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5" />
          RUN SIMULATION
        </span>
        <ChevronRight
          className="w-4 h-4 transition-transform"
          style={{ transform: hovered ? 'translateX(3px)' : 'none' }}
        />
      </div>
    </div>
  );
}

export function CommandDashboard() {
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
      <div className="flex-1 flex flex-col p-3 sm:p-5 overflow-y-auto bg-[#040810] select-none animate-fade-in gap-4">
        {/* ── HERO BRIEFING HEADER (UNDERSTANDABLE IN 5 SECONDS BY ANY LEADER) ─ */}
        <div className="max-w-7xl w-full mx-auto space-y-4">
          <div className="rounded-xl border border-white/10 bg-gradient-to-br from-[#0a1324] via-[#070d19] to-[#0c070b] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-black tracking-[0.16em] text-sky-400 uppercase">
                <Shield className="w-3.5 h-3.5" />
                INTERACTIVE FORENSIC SIMULATOR · STOP KILLER ROBOTS ADVOCACY
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight leading-snug">
                See how AI weapons actually select and strike targets — step by step.
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Every documented mission below reconstructs real military investigations from Kabul, Gaza, Minab, Yemen, Beirut, Ukraine, and Libya — showing what the software displayed versus the human reality on the ground.
              </p>
            </div>

            {/* 2028 UN Treaty Countdown Card */}
            <button
              onClick={() => setShowIHL(true)}
              className="shrink-0 rounded-xl border border-terminal-red/60 bg-red-950/35 hover:bg-red-950/55 hover:border-terminal-red p-3.5 text-left transition-all cursor-pointer lg:w-64 group"
            >
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-amber-300">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> 2028 UN TREATY WINDOW
                </span>
                <span className="px-1.5 py-0.5 rounded bg-terminal-red text-white text-[8.5px] font-black">
                  NO BAN YET
                </span>
              </div>
              <div className="text-xl font-black text-white font-mono mt-1">
                {daysTo2028} Days Left
              </div>
              <div className="text-[10.5px] text-slate-300 mt-1 group-hover:text-white flex items-center justify-between">
                <span>Check your country &amp; send letter</span>
                <ChevronRight className="w-4 h-4 text-terminal-red" />
              </div>
            </button>
          </div>

          {/* ── TWO FLAGSHIP INTERACTIVE EXPERIENCES ───────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              onClick={() => setActiveModule('gauntlet')}
              className="text-left rounded-xl border border-terminal-red/50 bg-gradient-to-r from-red-950/45 to-[#090f1b] hover:border-terminal-red p-4 flex items-center justify-between gap-3 transition-all group cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] font-mono font-black text-terminal-red tracking-wider uppercase">
                  <Timer className="w-3.5 h-3.5" />
                  90-SECOND EXPERIENCE
                </div>
                <div className="text-sm sm:text-base font-bold text-white">
                  Play: The 20-Second Chair
                </div>
                <div className="text-xs text-slate-300 leading-snug">
                  Sit in the operator&apos;s chair under a 20-second countdown and grainy thermal pixels — then see who was actually inside every target.
                </div>
              </div>
              <span className="px-3.5 py-2 rounded-lg bg-terminal-red group-hover:bg-red-600 text-white font-mono text-[11px] font-black shrink-0">
                START →
              </span>
            </button>

            <button
              onClick={() => setActiveModule('local')}
              className="text-left rounded-xl border border-terminal-amber/50 bg-gradient-to-r from-amber-950/40 to-[#090f1b] hover:border-terminal-amber p-4 flex items-center justify-between gap-3 transition-all group cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] font-mono font-black text-amber-300 tracking-wider uppercase">
                  <MapPin className="w-3.5 h-3.5" />
                  LIVE CITY MAP PROJECTION
                </div>
                <div className="text-sm sm:text-base font-bold text-white">
                  Deploy in Your Own City
                </div>
                <div className="text-xs text-slate-300 leading-snug">
                  Enter any city to map documented AI bombing density and error rates directly onto your real local schools and hospitals.
                </div>
              </div>
              <span className="px-3.5 py-2 rounded-lg bg-terminal-amber text-slate-950 font-mono text-[11px] font-black shrink-0">
                MAP IT →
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
                    ? 'bg-emerald-950/60 border-terminal-green text-emerald-300'
                    : 'border-white/15 text-slate-400 hover:text-white'
                )}
              >
                <Globe className="w-3.5 h-3.5" />
                Documented Events ({documented.length})
              </button>
              <button
                onClick={() => setHubTab('horizon')}
                className={clsx(
                  'px-3.5 py-2 rounded-lg border text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5',
                  hubTab === 'horizon'
                    ? 'bg-purple-950/70 border-purple-400 text-purple-200'
                    : 'border-white/15 text-slate-400 hover:text-purple-200'
                )}
              >
                <Sparkles className="w-3.5 h-3.5" />
                2027–2030 Horizon ({horizon.length})
              </button>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              Select any scenario card to launch the full-screen interactive simulation.
            </div>
          </div>

          {/* ── SCENARIO COLUMNS / GRID ──────────────────────────────────── */}
          {hubTab === 'documented' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {cols.map((col) => (
                <div
                  key={col.id}
                  className={clsx('border rounded-xl flex flex-col overflow-hidden bg-[#060b14]', col.border)}
                >
                  <div className={clsx('px-4 py-3 border-b', col.border, col.headerBg)}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-black tracking-wider uppercase" style={{ color: col.accent }}>
                        {col.title}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-slate-300 bg-black/40 px-2 py-0.5 rounded-full">
                        {col.scenarios.length}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-snug">{col.subtitle}</p>
                  </div>
                  <div className="p-3 space-y-3">
                    {col.scenarios.map((sc) => (
                      <ScenarioCard key={sc.id} sc={sc} accent={col.accent} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-purple-400/40 bg-purple-950/25 px-4 py-3 text-xs text-purple-100 leading-relaxed">
                <strong className="text-purple-300 font-mono uppercase">Near-Future Projections (2027–2030): </strong>
                Clearly separated from the 14 documented historical incidents. These three scenarios model capabilities already in live military testing — showing why a legally binding treaty is urgent before 2028.
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {horizon.map((sc) => (
                  <ScenarioCard key={sc.id} sc={sc} accent="#c084fc" />
                ))}
              </div>
            </div>
          )}

          {/* Bottom attribution */}
          <div className="text-[11px] text-slate-500 text-center py-3 border-t border-white/10">
            Grounded in verified UN S/2021/229, UN OHCHR, ICRC, Human Rights Watch, +972 Magazine, NYT, and Pentagon records · Built for Stop Killer Robots &amp; diplomatic education
          </div>
        </div>
      </div>
    </>
  );
}
