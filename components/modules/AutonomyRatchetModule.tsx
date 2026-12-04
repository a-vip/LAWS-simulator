'use client';
import { useState } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { IHLPolicyModal } from '@/components/IHLPolicyModal';
import { useLocale, useT } from '@/lib/i18n';
import { RATCHET_I18N } from '@/lib/i18n/ratchet';
import {
  Radio,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Scale,
  Cpu,
  Cable,
  Network,
  ArrowLeft,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import clsx from 'clsx';

interface RatchetStage {
  id: 'manual_rf' | 'fiber_optic' | 'edge_ai' | 'swarm';
  step: string;
  name: string;
  era: string;
  costUsd: string;
  accent: string;
  humanControl: 'FULL (IN-LOOP)' | 'TETHERED (IN-LOOP)' | 'SEVERED IN EW (AUTONOMOUS)' | 'NONE (SATURATED)';
  canAbortUnderJamming: (jamPct: number) => boolean;
  ihlStatus: 'COMPLIANT WITH HUMAN CARE' | 'COMPLIANT (TETHERED)' | 'VIOLATES IHL ART. 57(2)(b)' | 'UNPREDICTABLE / PROHIBITED';
  ewResilience: string;
  distinctionAccuracy: string;
  summary: string;
  militaryDriver: string;
  humanitarianRisk: string;
  treatyBoundary: 'PERMITTED UNDER EXISTING IHL' | 'PROPOSED BINDING RED LINE';
  icon: 'radio' | 'cable' | 'cpu' | 'network';
}

const RATCHET_STAGES: RatchetStage[] = [
  {
    id: 'manual_rf',
    step: 'STAGE 01',
    name: 'Manual Radio-Piloted FPV',
    era: '2022–2024 Baseline',
    costUsd: '~$450',
    accent: '#38bdf8',
    humanControl: 'FULL (IN-LOOP)',
    canAbortUnderJamming: (jam) => jam < 45,
    ihlStatus: 'COMPLIANT WITH HUMAN CARE',
    ewResilience: 'Low — 70–80% lost to 2.4 / 5.8 GHz EW jamming',
    distinctionAccuracy: 'Human eyes see road, markings & civilians until video drops',
    summary:
      'A human operator flies continuously via live radio video link. If a civilian evacuation van or child enters frame, the pilot can bank away and abort.',
    militaryDriver: 'Dense frontline electronic warfare blinds radio links 300–800 meters from targets.',
    humanitarianRisk: 'When EW jams the link, the drone simply crashes or loses control — prompting militaries to look for jamming-proof workarounds.',
    treatyBoundary: 'PERMITTED UNDER EXISTING IHL',
    icon: 'radio',
  },
  {
    id: 'fiber_optic',
    step: 'STAGE 02',
    name: 'Fiber-Optic Spool FPV',
    era: '2025–2026 Deployed',
    costUsd: '~$950',
    accent: '#00d47e',
    humanControl: 'TETHERED (IN-LOOP)',
    canAbortUnderJamming: () => true,
    ihlStatus: 'COMPLIANT (TETHERED)',
    ewResilience: '100% immune to RF jamming — physical optical glass thread (10–20 km)',
    distinctionAccuracy: 'HD zero-latency human vision all the way to target',
    summary:
      'Unspools a hair-thin optical fiber behind the drone. Critically, this proves militaries CAN defeat electronic warfare jamming WITHOUT surrendering lethal human control.',
    militaryDriver: 'Zero RF interference, crystal-clear video, impossible to jam electronically.',
    humanitarianRisk: 'Still requires a human pilot per drone (limited scale & spool range) — so defense firms push toward autonomous AI chips anyway.',
    treatyBoundary: 'PERMITTED UNDER EXISTING IHL',
    icon: 'cable',
  },
  {
    id: 'edge_ai',
    step: 'STAGE 03',
    name: '$80 Edge-AI Terminal Lock',
    era: '2024–2026 Mass Proliferation',
    costUsd: '~$580',
    accent: '#ffaa00',
    humanControl: 'SEVERED IN EW (AUTONOMOUS)',
    canAbortUnderJamming: (jam) => jam < 35,
    ihlStatus: 'VIOLATES IHL ART. 57(2)(b)',
    ewResilience: 'High — onboard YOLO neural net flies blind after radio dies',
    distinctionAccuracy: 'Low-res classifier confuses evacuation vans, tractors & silhouettes',
    summary:
      'Once jamming cuts the human operator off, an $80 onboard neural chip hunts and re-locks onto the nearest matching vehicle or human shape automatically.',
    militaryDriver: 'Cheaper than fiber spools, no range tether, scales to 1M+ units/year via software update.',
    humanitarianRisk: 'Destroys Geneva Protocol I Art. 57(2)(b) duty to cancel an attack if a target proves civilian — no human is connected to press abort.',
    treatyBoundary: 'PROPOSED BINDING RED LINE',
    icon: 'cpu',
  },
  {
    id: 'swarm',
    step: 'STAGE 04',
    name: 'Autonomous Mothership Swarm',
    era: '2026–2030 Escalation Horizon',
    costUsd: '~$15k / 36-unit pod',
    accent: '#ff1a2e',
    humanControl: 'NONE (SATURATED)',
    canAbortUnderJamming: () => false,
    ihlStatus: 'UNPREDICTABLE / PROHIBITED',
    ewResilience: 'Total — RF-silent peer-to-peer optical mesh, zero external link',
    distinctionAccuracy: 'Zero meaningful human oversight — cognitive saturation at 100+ targets/sec',
    summary:
      'Dozens or hundreds of networked micro-drones divide targets, hunt across urban blocks, and execute simultaneous lethal strikes with zero human review or forensic attribution.',
    militaryDriver: 'Overwhelms air defenses and eliminates human operator bottlenecks.',
    humanitarianRisk: 'Weapon of mass precision terror: untraceable political assassinations, algorithmic ethnic/biometric profiling, and zero criminal accountability.',
    treatyBoundary: 'PROPOSED BINDING RED LINE',
    icon: 'network',
  },
];

export function AutonomyRatchetModule() {
  const t = useT();
  const locale = useLocale();
  const setActiveModule = useSimulationStore((s) => s.setActiveModule);
  const [selectedId, setSelectedId] = useState<RatchetStage['id']>('edge_ai');
  const [jamIntensity, setJamIntensity] = useState(72);
  const [showTreaty, setShowTreaty] = useState(false);

  const locMap = RATCHET_I18N[locale];
  const localizedStages = RATCHET_STAGES.map((st) => {
    const loc = locMap?.[st.id];
    return loc
      ? {
          ...st,
          step: loc.step,
          name: loc.name,
          era: loc.era,
          humanControl: loc.humanControl,
          ihlStatus: loc.ihlStatus,
          ewResilience: loc.ewResilience,
          distinctionAccuracy: loc.distinctionAccuracy,
          summary: loc.summary,
          militaryDriver: loc.militaryDriver,
          humanitarianRisk: loc.humanitarianRisk,
          treatyBoundaryLabel: loc.treatyBoundary,
        }
      : { ...st, treatyBoundaryLabel: st.treatyBoundary };
  });

  const active = localizedStages.find((s) => s.id === selectedId) ?? localizedStages[2];

  const renderIcon = (kind: RatchetStage['icon'], color: string) => {
    const cls = 'w-4 h-4';
    if (kind === 'cable') return <Cable className={cls} style={{ color }} />;
    if (kind === 'cpu') return <Cpu className={cls} style={{ color }} />;
    if (kind === 'network') return <Network className={cls} style={{ color }} />;
    return <Radio className={cls} style={{ color }} />;
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#040810] text-slate-100 overflow-y-auto font-sans">
      {showTreaty && (
        <IHLPolicyModal
          onClose={() => setShowTreaty(false)}
          contextScenarioTitle="2026 Battlefield Autonomy Ratchet (ICRC / UNIDIR Red Line)"
        />
      )}

      {/* Header */}
      <div className="shrink-0 px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#070c16] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[9.5px] font-black tracking-[0.18em] text-purple-300 uppercase">
            {t('ratchetKicker')}
          </div>
          <h1 className="text-base sm:text-xl font-extrabold text-white mt-0.5">
            {t('ratchetTitle')}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTreaty(true)}
            className="px-3 py-1.5 rounded-lg bg-terminal-red hover:bg-red-600 text-white font-mono text-[10px] font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5" />
            {t('ratchetGlobeBtn')}
          </button>
          <button
            onClick={() => setActiveModule('hub')}
            className="px-3 py-1.5 rounded-lg border border-white/15 text-slate-300 hover:text-white font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('navHub')}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-5">
        {/* Interactive Electronic Warfare Jamming Stress Test Bar */}
        <div className="rounded-xl border border-purple-500/35 bg-purple-950/20 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="font-mono text-[10px] font-black text-purple-300 tracking-wider uppercase">
              {t('ratchetJamTitle')}
            </div>
            <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
              {t('ratchetStressBody')}
            </p>
          </div>
          <div className="md:w-72 shrink-0 space-y-1.5">
            <div className="flex justify-between font-mono text-[11px] font-bold">
              <span className="text-slate-300">{t('ratchetJamPower')}</span>
              <span className={jamIntensity >= 50 ? 'text-terminal-red' : 'text-sky-300'}>
                {jamIntensity}% {jamIntensity >= 60 ? t('ratchetHeavyBlackout') : jamIntensity >= 35 ? t('ratchetDegraded') : t('ratchetClear')}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={jamIntensity}
              onChange={(e) => setJamIntensity(Number(e.target.value))}
              className="w-full accent-purple-400 cursor-pointer"
            />
          </div>
        </div>

        {/* 4-Stage Horizontal Ladder */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {localizedStages.map((st) => {
            const abortable = st.canAbortUnderJamming(jamIntensity);
            const isSelected = st.id === selectedId;
            const isRedLine = st.treatyBoundary === 'PROPOSED BINDING RED LINE';
            return (
              <button
                key={st.id}
                onClick={() => setSelectedId(st.id)}
                className={clsx(
                  'text-start rounded-xl border p-4 flex flex-col justify-between gap-3 transition-all cursor-pointer relative',
                  isSelected
                    ? 'bg-[#0c1424] shadow-xl -translate-y-0.5'
                    : 'bg-[#080d18] border-white/10 hover:border-white/25'
                )}
                style={{ borderColor: isSelected ? st.accent : undefined }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] font-black text-slate-400">{st.step}</span>
                    <span
                      className="font-mono text-[8.5px] font-black px-2 py-0.5 rounded-full"
                      style={{
                        background: isRedLine ? 'rgba(255,26,46,0.18)' : 'rgba(0,212,126,0.16)',
                        color: isRedLine ? '#ff5263' : '#00e58f',
                      }}
                    >
                      {isRedLine ? t('ratchetBanRestrict') : t('ratchetHumanCtrlBadge')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {renderIcon(st.icon, st.accent)}
                    <h2 className="text-sm font-bold text-white leading-snug">{st.name}</h2>
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">
                    {st.era} · <span className="text-slate-200">{st.costUsd}</span>
                  </div>
                </div>

                {/* Live Jamming Test Result */}
                <div
                  className={clsx(
                    'rounded-lg px-2.5 py-2 border text-[11px] font-mono font-bold flex items-center gap-1.5',
                    abortable
                      ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-300'
                      : 'border-red-500/50 bg-red-950/45 text-red-300'
                  )}
                >
                  {abortable ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      {t('ratchetAbortActive')}
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      {st.id === 'manual_rf' ? t('ratchetLinkLost') : t('ratchetAbortImpossible')}
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Deep Inspection Card for Active Stage */}
        <div className="rounded-2xl border border-white/15 bg-[#080e1a] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3.5">
            <div>
              <div className="font-mono text-[10px] font-black uppercase tracking-wider" style={{ color: active.accent }}>
                {active.step} · {active.era} · {t('ratchetUnitCost')} {active.costUsd}
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-white mt-0.5">{active.name}</h3>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-[10px]">
              <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/15 text-slate-200 font-bold">
                {t('ratchetHumanCtrl')}: {active.humanControl}
              </span>
              <span
                className="px-2.5 py-1 rounded-lg font-black border"
                style={{
                  color: active.treatyBoundary === 'PROPOSED BINDING RED LINE' ? '#ff5263' : '#00e58f',
                  borderColor: active.treatyBoundary === 'PROPOSED BINDING RED LINE' ? '#ff2a3c66' : '#00d47e66',
                  background: active.treatyBoundary === 'PROPOSED BINDING RED LINE' ? 'rgba(255,26,46,0.14)' : 'rgba(0,212,126,0.12)',
                }}
              >
                {active.ihlStatus}
              </span>
            </div>
          </div>

          <p className="text-sm text-slate-200 leading-relaxed">{active.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl bg-black/35 border border-white/10 p-3.5 space-y-1">
              <div className="font-mono text-[9.5px] font-black text-sky-300 uppercase">{t('ratchetMilDriver')}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{active.militaryDriver}</p>
            </div>
            <div className="rounded-xl bg-black/35 border border-white/10 p-3.5 space-y-1">
              <div className="font-mono text-[9.5px] font-black text-amber-300 uppercase">{t('ratchetEwSensorReality')}</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                <strong>{t('ratchetEwRes')}:</strong> {active.ewResilience}<br />
                <strong>{t('ratchetDistinction')}:</strong> {active.distinctionAccuracy}
              </p>
            </div>
            <div className="rounded-xl bg-black/35 border border-white/10 p-3.5 space-y-1">
              <div className="font-mono text-[9.5px] font-black text-red-400 uppercase">{t('ratchetHumRisk')}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{active.humanitarianRisk}</p>
            </div>
          </div>

          {/* Core Diplomatic Takeaway */}
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-terminal-green shrink-0 mt-0.5" />
            <div className="text-xs sm:text-[13px] text-emerald-50 leading-relaxed">
              <strong className="text-terminal-green">{t('ratchetKeyProofLead')}</strong>{' '}
              {t('ratchetKeyProofBody')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

