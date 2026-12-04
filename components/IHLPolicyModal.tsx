'use client';
import { Fragment, useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  TREATY_COUNTRIES,
  TREATY_OFFICIAL_SOURCES,
  UN_VOTE_BENCHMARKS,
  generateAdvocacyLetter,
  getDaysTo2028Deadline,
  type CountryTreatyRecord,
  type LawsPosition,
  type TreatyStatus,
  type UnRegion,
} from '@/lib/engine/treatyData';
import {
  X,
  ExternalLink,
  ShieldAlert,
  Search,
  Mail,
  Copy,
  Check,
  Clock,
  FileText,
  Globe2,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Filter,
} from 'lucide-react';
import clsx from 'clsx';

const POSITION_META: Record<
  LawsPosition,
  { label: string; shortLabel: string; sectionTitle: string; badgeCls: string; dotColor: string }
> = {
  AGAINST: {
    label: 'Oppose Binding Treaty',
    shortLabel: 'OPPOSE',
    sectionTitle: 'OPPOSE / BLOCK LEGALLY BINDING TREATY',
    badgeCls: 'text-red-300 bg-red-500/15 border-red-500/40',
    dotColor: '#ff1a2e',
  },
  NEUTRAL: {
    label: 'Voluntary Norms Only',
    shortLabel: 'NEUTRAL',
    sectionTitle: 'NEUTRAL — VOLUNTARY POLITICAL DECLARATIONS ONLY',
    badgeCls: 'text-amber-300 bg-amber-500/15 border-amber-500/40',
    dotColor: '#f59e0b',
  },
  MIXED: {
    label: 'Mixed / Conditional',
    shortLabel: 'MIXED',
    sectionTitle: 'MIXED / CONDITIONAL OR ABSTAINING POSITIONS',
    badgeCls: 'text-purple-300 bg-purple-500/15 border-purple-500/40',
    dotColor: '#a855f7',
  },
  PRO: {
    label: 'Support Binding Treaty',
    shortLabel: 'PRO-TREATY',
    sectionTitle: 'SUPPORTERS & CHAMPIONS OF A LEGALLY BINDING TREATY',
    badgeCls: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/40',
    dotColor: '#10b981',
  },
};

const GROUP_ORDER: LawsPosition[] = ['AGAINST', 'NEUTRAL', 'MIXED', 'PRO'];

const UN_REGIONS: UnRegion[] = [
  'Africa',
  'Asia-Pacific',
  'Eastern Europe',
  'Latin America & Caribbean',
  'Western Europe & Others',
];

function TreatyMark({ status, label }: { status: TreatyStatus; label?: string }) {
  if (status === 'party') {
    return (
      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold" title="High Contracting Party / State Party">
        ✓{label ? <span className="text-[10px] font-normal text-emerald-200">{label}</span> : null}
      </span>
    );
  }
  if (status === 'signatory') {
    return (
      <span className="inline-flex items-center gap-1 text-amber-400 font-bold" title="Signatory (not yet ratified)">
        ◎{label ? <span className="text-[10px] font-normal text-amber-200">{label}</span> : null}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-slate-600" title="Non-Party">
      —{label ? <span className="text-[10px] text-slate-500">{label}</span> : null}
    </span>
  );
}

function VoteBadge({ vote }: { vote: CountryTreatyRecord['unga79Vote'] }) {
  const cls =
    vote === 'YES'
      ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35'
      : vote === 'NO'
      ? 'text-red-300 bg-red-500/20 border-red-500/50'
      : vote === 'ABSTAIN'
      ? 'text-amber-300 bg-amber-500/15 border-amber-500/40'
      : 'text-slate-400 bg-slate-500/15 border-slate-500/35';
  return (
    <span className={clsx('inline-block font-mono text-[9.5px] font-black px-1.5 py-0.5 rounded border', cls)}>
      {vote}
    </span>
  );
}

interface IHLPolicyModalProps {
  onClose: () => void;
  contextScenarioTitle?: string;
  contextApplicableLaw?: string;
  contextAdvocacyAsk?: string;
}

export function IHLPolicyModal({
  onClose,
  contextScenarioTitle,
  contextApplicableLaw,
  contextAdvocacyAsk,
}: IHLPolicyModalProps) {
  const [expandedCode, setExpandedCode] = useState<string | null>('US');
  const [stanceFilter, setStanceFilter] = useState<LawsPosition | 'ALL'>('ALL');
  const [regionFilter, setRegionFilter] = useState<UnRegion | 'ALL'>('ALL');
  const [quickFilter, setQuickFilter] = useState<'all' | 'ccw' | 'dissented'>('all');
  const [search, setSearch] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [treatyTrack, setTreatyTrack] = useState<'ccw' | 'ottawa'>('ccw');
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const daysRemaining = useMemo(() => getDaysTo2028Deadline(), []);

  // Precomputed counts across all 193 UN Member States
  const counts = useMemo(() => {
    const byPos: Record<LawsPosition, number> = { AGAINST: 0, NEUTRAL: 0, MIXED: 0, PRO: 0 };
    let ccwParties = 0;
    let iccParties = 0;
    for (const c of TREATY_COUNTRIES) {
      byPos[c.position]++;
      if (c.ccw === 'party') ccwParties++;
      if (c.icc === 'party') iccParties++;
    }
    return { total: TREATY_COUNTRIES.length, byPos, ccwParties, iccParties };
  }, []);

  // Sort the 193 interactive vote seats cleanly: YES (PRO -> NEUTRAL -> MIXED), then ABSTAIN, then NO
  const seatOrderedCountries = useMemo(() => {
    const score = (c: CountryTreatyRecord) => {
      if (c.unga2026Vote === 'NO') return 400;
      if (c.unga2026Vote === 'ABSTAIN') return 300;
      if (c.position === 'AGAINST') return 250;
      if (c.position === 'MIXED') return 200;
      if (c.position === 'NEUTRAL') return 100;
      return 0;
    };
    return [...TREATY_COUNTRIES].sort((a, b) => score(a) - score(b) || a.name.localeCompare(b.name));
  }, []);

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TREATY_COUNTRIES.filter((c) => {
      if (stanceFilter !== 'ALL' && c.position !== stanceFilter) return false;
      if (regionFilter !== 'ALL' && c.region !== regionFilter) return false;
      if (quickFilter === 'ccw' && c.ccw !== 'party') return false;
      if (
        quickFilter === 'dissented' &&
        c.unga2026Vote !== 'NO' &&
        c.unga2026Vote !== 'ABSTAIN' &&
        c.unga79Vote !== 'NO' &&
        c.unga79Vote !== 'ABSTAIN'
      ) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.pledge.toLowerCase().includes(q)
      );
    });
  }, [stanceFilter, regionFilter, quickFilter, search]);

  const displayGroups = useMemo(() => {
    const groups = stanceFilter === 'ALL' ? GROUP_ORDER : [stanceFilter];
    return groups
      .map((pos) => ({
        pos,
        countries: filteredCountries.filter((c) => c.position === pos),
      }))
      .filter((g) => g.countries.length > 0);
  }, [stanceFilter, filteredCountries]);

  const handleCopyLetter = (c: CountryTreatyRecord) => {
    const text = generateAdvocacyLetter(c, contextScenarioTitle, contextApplicableLaw, contextAdvocacyAsk);
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedCode(c.code);
      setTimeout(() => setCopiedCode(null), 2500);
    });
  };

  const handleSelectSeat = (c: CountryTreatyRecord) => {
    setStanceFilter('ALL');
    setRegionFilter('ALL');
    setQuickFilter('all');
    setSearch(c.name);
    setExpandedCode(c.code);
  };

  const renderExpandedDossier = (c: CountryTreatyRecord) => {
    const letterPreview = generateAdvocacyLetter(
      c,
      contextScenarioTitle,
      contextApplicableLaw,
      contextAdvocacyAsk
    );
    const mailtoHref = `mailto:?subject=${encodeURIComponent(
      `Urgent: Support a Legally Binding UN Treaty on Autonomous Weapons (${c.name})`
    )}&body=${encodeURIComponent(letterPreview)}`;

    return (
      <div className="bg-[#08101c] border-t border-white/10 p-3.5 sm:p-4 space-y-3.5 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          {/* Left: Verified Multilateral Assessment + Treaty Ratifications */}
          <div className="md:col-span-5 space-y-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[9.5px] font-black tracking-wider text-sky-400 uppercase">
                  VERIFIED POLICY POSITION
                </span>
                {c.pledge && (
                  <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/15 font-mono text-[9px] text-slate-300">
                    {c.pledge}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">{c.positionNote}</p>
            </div>

            {/* Detailed Ratification Grid */}
            <div className="rounded-lg bg-black/40 border border-white/10 p-2.5 space-y-1.5">
              <div className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                INTERNATIONAL HUMANITARIAN LAW &amp; DISARMAMENT STATUS
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-400">1949 Geneva Conv.</span>
                  <TreatyMark status={c.gc} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">CCW (1980)</span>
                  <TreatyMark status={c.ccw} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">CCW Prot. II (Mines)</span>
                  <TreatyMark status={c.ccw2} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">CCW Prot. IV (Lasers)</span>
                  <TreatyMark status={c.ccw4} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">CCW Prot. V (ERW)</span>
                  <TreatyMark status={c.ccw5} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">ICC Rome Statute</span>
                  <TreatyMark status={c.icc} />
                </div>
              </div>
              <div className="pt-1.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                <span className="text-slate-400">
                  US Military AI Decl.:{' '}
                  <strong className={c.usPolDecl ? 'text-amber-300' : 'text-slate-500'}>
                    {c.usPolDecl ? 'Endorsed (Voluntary)' : 'Not Endorsed'}
                  </strong>
                </span>
                <a
                  href={c.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:text-sky-300 font-bold inline-flex items-center gap-1"
                >
                  PRIMARY RECORD <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Tailored Diplomatic Advocacy Letter */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-[9.5px] font-black text-amber-300 uppercase flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                TAILORED ADVOCACY LETTER — {c.name.toUpperCase()}
              </div>
              <span className="text-[10px] text-slate-400 truncate max-w-[260px]">
                Addressed to: {c.ministryTitle}
              </span>
            </div>

            <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 bg-black/50 border border-white/10 rounded-lg p-3 max-h-40 overflow-y-auto leading-relaxed">
              {letterPreview}
            </pre>

            <div className="flex flex-wrap gap-2 pt-0.5 font-mono">
              <button
                onClick={() => handleCopyLetter(c)}
                className="flex-1 min-w-[140px] py-2 px-3 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-[10px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                {copiedCode === c.code ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    LETTER COPIED
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    COPY LETTER
                  </>
                )}
              </button>
              <a
                href={mailtoHref}
                className="flex-1 min-w-[140px] py-2 px-3 rounded-lg bg-terminal-red hover:bg-red-600 text-white text-[10px] font-black flex items-center justify-center gap-1.5 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                OPEN IN EMAIL
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const modalMarkup = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 font-sans"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl h-[min(860px,calc(100dvh-16px))] sm:h-[min(860px,calc(100dvh-32px))] bg-[#060b14] border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* ── HEADER ────────────────────────────────────────────────────── */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-gradient-to-r from-[#0a1426] via-[#070d18] to-[#12080d] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-red-500/15 border border-red-500/40 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
              <Globe2 className="w-4 h-4 text-terminal-red" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-white tracking-tight">
                  UN Autonomous Weapons Treaty Tracker
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 font-mono text-[9.5px] font-bold text-emerald-300">
                  ALL {counts.total} UN MEMBER STATES
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                UNGA {UN_VOTE_BENCHMARKS.unga79.symbol} (166–3–15) · Oct 2026 {UN_VOTE_BENCHMARKS.unga2026.symbol} (163–5–9) · UNODA CCW ({UN_VOTE_BENCHMARKS.ccwPartiesTotal}) · ICC ({UN_VOTE_BENCHMARKS.iccPartiesTotal})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 font-mono text-[10px] font-black text-amber-300">
              <Clock className="w-3.5 h-3.5" />
              {daysRemaining} DAYS TO 2028
            </span>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 hover:text-white cursor-pointer transition-colors"
              aria-label="Close treaty tracker"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── INTERACTIVE 193-STATE "163 vs. 5" CONSENSUS SIMULATOR ──────── */}
        <div
          className={clsx(
            'shrink-0 px-4 sm:px-5 py-3 border-b border-white/10 transition-colors duration-300 space-y-2.5',
            treatyTrack === 'ccw' ? 'bg-red-950/25' : 'bg-emerald-950/25'
          )}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div
                className={clsx(
                  'font-mono text-[9.5px] font-black tracking-wider uppercase',
                  treatyTrack === 'ccw' ? 'text-red-400' : 'text-emerald-400'
                )}
              >
                OCT 29, 2026 UNGA FIRST COMMITTEE ({UN_VOTE_BENCHMARKS.unga2026.symbol}) · 163 YES · 9 ABSTAIN · 5 NO
              </div>
              <div className="text-xs sm:text-[13px] text-slate-100 font-semibold leading-snug">
                {treatyTrack === 'ccw'
                  ? 'Geneva CCW Consensus Rule: Just 5 military powers voting NO block 163 states — stalling a binding treaty to 2028.'
                  : 'Ottawa / Oslo Parallel-Track Precedent: Majority negotiation adopts a binding treaty without a single-state veto.'}
              </div>
            </div>

            <div className="flex items-center gap-1.5 font-mono shrink-0">
              <button
                onClick={() => setTreatyTrack('ccw')}
                className={clsx(
                  'px-2.5 py-1.5 rounded-lg text-[9.5px] font-black border cursor-pointer transition-colors',
                  treatyTrack === 'ccw'
                    ? 'bg-terminal-red border-red-400 text-white shadow'
                    : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                )}
              >
                CCW VETO
              </button>
              <button
                onClick={() => setTreatyTrack('ottawa')}
                className={clsx(
                  'px-2.5 py-1.5 rounded-lg text-[9.5px] font-black border cursor-pointer transition-colors',
                  treatyTrack === 'ottawa'
                    ? 'bg-emerald-400 border-emerald-300 text-slate-950 shadow'
                    : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                )}
              >
                OTTAWA / OSLO TRACK →
              </button>
            </div>
          </div>

          {/* Clickable 193-Member Seat Matrix (every single square is a real UN Member State!) */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap gap-[3px]" aria-label="Interactive 193 UN Member States voting grid">
              {seatOrderedCountries.map((c) => {
                const isNo = c.unga2026Vote === 'NO';
                const isAbstain = c.unga2026Vote === 'ABSTAIN';
                const isSelected = expandedCode === c.code;
                const bg = isNo
                  ? '#ff1a2e'
                  : isAbstain
                  ? '#f59e0b'
                  : treatyTrack === 'ccw'
                  ? 'rgba(16, 185, 129, 0.32)'
                  : '#10b981';

                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectSeat(c)}
                    title={`${c.name} (${c.code}) · 2026 L.37: ${c.unga2026Vote} · Stance: ${POSITION_META[c.position].shortLabel} — click to inspect`}
                    className={clsx(
                      'w-[7px] h-[7px] sm:w-[8px] sm:h-[8px] rounded-[2px] cursor-pointer transition-transform hover:scale-150 focus:outline-none',
                      isSelected && 'ring-2 ring-white scale-150'
                    )}
                    style={{
                      background: bg,
                      boxShadow:
                        isNo && treatyTrack === 'ccw'
                          ? '0 0 6px rgba(255,26,46,0.9)'
                          : !isNo && !isAbstain && treatyTrack === 'ottawa'
                          ? '0 0 4px rgba(16,185,129,0.55)'
                          : 'none',
                    }}
                  />
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
              <span>Tap any of the 193 state tiles to inspect its verified UN record &amp; send a letter.</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm bg-emerald-400" /> PRO ({counts.byPos.PRO})
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm bg-amber-400" /> ABSTAIN/NEUTRAL ({counts.byPos.NEUTRAL + counts.byPos.MIXED})
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm bg-red-500" /> OPPOSE ({counts.byPos.AGAINST})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── SEARCH, STANCE & REGIONAL FILTERS ─────────────────────────── */}
        <div className="shrink-0 px-4 sm:px-5 py-2.5 border-b border-white/10 bg-[#050911] space-y-2">
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            {/* Search Input */}
            <div className="relative flex-1 min-w-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any of 193 UN states, code (US, BR, CH), or Belén / ECOWAS..."
                className="w-full bg-black/50 border border-white/15 focus:border-sky-400 rounded-lg pl-9 pr-8 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Stance Filter Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 md:pb-0 font-mono shrink-0">
              <button
                onClick={() => setStanceFilter('ALL')}
                className={clsx(
                  'px-2.5 py-1.5 rounded-lg text-[10px] font-bold border whitespace-nowrap cursor-pointer transition-colors',
                  stanceFilter === 'ALL'
                    ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                )}
              >
                ALL ({counts.total})
              </button>
              {GROUP_ORDER.map((pos) => (
                <button
                  key={pos}
                  onClick={() => setStanceFilter(pos)}
                  className={clsx(
                    'px-2.5 py-1.5 rounded-lg text-[10px] font-bold border whitespace-nowrap cursor-pointer transition-colors',
                    stanceFilter === pos
                      ? POSITION_META[pos].badgeCls
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  )}
                >
                  {POSITION_META[pos].shortLabel} ({counts.byPos[pos]})
                </button>
              ))}
            </div>
          </div>

          {/* Regional Group + Quick Filter Row */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 font-mono text-[10px]">
            <Filter className="w-3 h-3 text-slate-500 shrink-0" />
            <button
              onClick={() => setRegionFilter('ALL')}
              className={clsx(
                'px-2 py-1 rounded border whitespace-nowrap cursor-pointer transition-colors',
                regionFilter === 'ALL'
                  ? 'bg-white/15 border-white/30 text-white font-bold'
                  : 'border-white/10 text-slate-400 hover:text-slate-200'
              )}
            >
              All Regions
            </button>
            {UN_REGIONS.map((reg) => (
              <button
                key={reg}
                onClick={() => setRegionFilter(reg)}
                className={clsx(
                  'px-2 py-1 rounded border whitespace-nowrap cursor-pointer transition-colors',
                  regionFilter === reg
                    ? 'bg-white/15 border-white/30 text-white font-bold'
                    : 'border-white/10 text-slate-400 hover:text-slate-200'
                )}
              >
                {reg}
              </button>
            ))}
            <span className="text-slate-700">|</span>
            <button
              onClick={() => setQuickFilter(quickFilter === 'ccw' ? 'all' : 'ccw')}
              className={clsx(
                'px-2 py-1 rounded border whitespace-nowrap cursor-pointer transition-colors',
                quickFilter === 'ccw'
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 font-bold'
                  : 'border-white/10 text-slate-400 hover:text-slate-200'
              )}
            >
              CCW Parties ({counts.ccwParties})
            </button>
            <button
              onClick={() => setQuickFilter(quickFilter === 'dissented' ? 'all' : 'dissented')}
              className={clsx(
                'px-2 py-1 rounded border whitespace-nowrap cursor-pointer transition-colors',
                quickFilter === 'dissented'
                  ? 'bg-red-500/20 border-red-400/50 text-red-200 font-bold'
                  : 'border-white/10 text-slate-400 hover:text-slate-200'
              )}
            >
              NO / Abstain States
            </button>
          </div>
        </div>

        {/* ── MAIN SCROLLABLE LIST (DESKTOP TABLE + MOBILE CARDS) ───────── */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          {filteredCountries.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <div className="text-sm font-semibold text-slate-300">No UN Member States match your filter.</div>
              <button
                onClick={() => {
                  setSearch('');
                  setStanceFilter('ALL');
                  setRegionFilter('ALL');
                  setQuickFilter('all');
                }}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-mono text-sky-300 cursor-pointer"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE (md+) */}
              <div className="hidden md:block">
                <table className="w-full border-collapse text-left">
                  <thead className="sticky top-0 z-10 bg-[#050911]/95 backdrop-blur border-b border-white/10 font-mono text-[10px] text-slate-400 uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4">UN Member State</th>
                      <th className="py-2.5 px-2 text-center">Stance</th>
                      <th className="py-2.5 px-2 text-center" title="UNGA Resolution 79/62 (Dec 2, 2024)">
                        79/62
                      </th>
                      <th className="py-2.5 px-2 text-center" title="UNGA First Committee A/C.1/81/L.37 (Oct 29, 2026)">
                        2026 L.37
                      </th>
                      <th className="py-2.5 px-2 text-center" title="1949 Geneva Conventions">
                        GC
                      </th>
                      <th className="py-2.5 px-2 text-center" title="Convention on Certain Conventional Weapons">
                        CCW
                      </th>
                      <th className="py-2.5 px-2 text-center" title="Rome Statute of the ICC">
                        ICC
                      </th>
                      <th className="py-2.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayGroups.map(({ pos, countries }) => (
                      <Fragment key={`desk-${pos}`}>
                        <tr>
                          <td
                            colSpan={8}
                            className="px-4 py-1.5 font-mono text-[9.5px] font-black tracking-widest uppercase border-y border-white/10"
                            style={{
                              color: POSITION_META[pos].dotColor,
                              background: 'rgba(255,255,255,0.025)',
                            }}
                          >
                            {POSITION_META[pos].sectionTitle} ({countries.length})
                          </td>
                        </tr>
                        {countries.map((c) => {
                          const isExp = expandedCode === c.code;
                          return (
                            <Fragment key={c.code}>
                              <tr
                                onClick={() => setExpandedCode(isExp ? null : c.code)}
                                className={clsx(
                                  'border-b border-white/5 cursor-pointer transition-colors',
                                  isExp ? 'bg-sky-500/10' : 'hover:bg-white/[0.035]'
                                )}
                              >
                                <td className="py-2.5 px-4">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-[10px] font-bold text-slate-400 bg-white/5 border border-white/10 rounded px-1.5 py-0.5 w-7 text-center shrink-0">
                                      {c.code}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="text-[13px] font-bold text-white leading-tight truncate">
                                        {c.name}
                                      </div>
                                      <div className="text-[10.5px] text-slate-400 truncate max-w-[260px]">
                                        {c.region}
                                        {c.pledge ? ` · ${c.pledge}` : ''}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-2 px-2 text-center">
                                  <span
                                    className={clsx(
                                      'inline-block font-mono text-[9.5px] font-black px-2 py-0.5 rounded-full border',
                                      POSITION_META[c.position].badgeCls
                                    )}
                                  >
                                    {POSITION_META[c.position].shortLabel}
                                  </span>
                                </td>
                                <td className="py-2 px-2 text-center">
                                  <VoteBadge vote={c.unga79Vote} />
                                </td>
                                <td className="py-2 px-2 text-center">
                                  <VoteBadge vote={c.unga2026Vote} />
                                </td>
                                <td className="py-2 px-2 text-center font-mono text-xs">
                                  <TreatyMark status={c.gc} />
                                </td>
                                <td className="py-2 px-2 text-center font-mono text-xs">
                                  <TreatyMark status={c.ccw} />
                                </td>
                                <td className="py-2 px-2 text-center font-mono text-xs">
                                  <TreatyMark status={c.icc} />
                                </td>
                                <td className="py-2 px-4 text-right">
                                  <button
                                    type="button"
                                    className={clsx(
                                      'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono text-[10px] font-bold cursor-pointer transition-colors',
                                      isExp
                                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                                        : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                                    )}
                                  >
                                    LETTER
                                    {isExp ? (
                                      <ChevronUp className="w-3 h-3" />
                                    ) : (
                                      <ChevronDown className="w-3 h-3" />
                                    )}
                                  </button>
                                </td>
                              </tr>
                              {isExp && (
                                <tr>
                                  <td colSpan={8} className="p-0">
                                    {renderExpandedDossier(c)}
                                  </td>
                                </tr>
                              )}
                            </Fragment>
                          );
                        })}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE CARD LIST (< md — zero horizontal scrolling!) */}
              <div className="md:hidden divide-y divide-white/10">
                {displayGroups.map(({ pos, countries }) => (
                  <div key={`mob-${pos}`}>
                    <div
                      className="sticky top-0 z-10 px-3.5 py-1.5 font-mono text-[9.5px] font-black tracking-wider uppercase bg-[#050911]/95 backdrop-blur border-b border-white/10"
                      style={{ color: POSITION_META[pos].dotColor }}
                    >
                      {POSITION_META[pos].sectionTitle} ({countries.length})
                    </div>
                    <div className="divide-y divide-white/5">
                      {countries.map((c) => {
                        const isExp = expandedCode === c.code;
                        return (
                          <div key={c.code} className={clsx(isExp && 'bg-sky-500/5')}>
                            <button
                              type="button"
                              onClick={() => setExpandedCode(isExp ? null : c.code)}
                              className="w-full text-left px-3.5 py-3 space-y-2 cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="font-mono text-[10px] font-bold text-slate-300 bg-white/5 border border-white/10 rounded px-1.5 py-0.5 shrink-0">
                                    {c.code}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-sm font-bold text-white leading-tight truncate">
                                      {c.name}
                                    </div>
                                    <div className="text-[11px] text-slate-400 truncate">{c.region}</div>
                                  </div>
                                </div>
                                <span
                                  className={clsx(
                                    'shrink-0 font-mono text-[9px] font-black px-2 py-0.5 rounded-full border',
                                    POSITION_META[c.position].badgeCls
                                  )}
                                >
                                  {POSITION_META[c.position].shortLabel}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-slate-400">
                                    79/62: <VoteBadge vote={c.unga79Vote} />
                                  </span>
                                  <span className="text-slate-400">
                                    2026: <VoteBadge vote={c.unga2026Vote} />
                                  </span>
                                </div>
                                <div className="flex items-center gap-2.5 text-[10.5px]">
                                  <span className="text-slate-400">
                                    CCW <TreatyMark status={c.ccw} />
                                  </span>
                                  <span className="text-slate-400">
                                    ICC <TreatyMark status={c.icc} />
                                  </span>
                                  <span className="text-sky-400 font-bold">
                                    {isExp ? 'Hide ▲' : 'Letter ▼'}
                                  </span>
                                </div>
                              </div>
                            </button>
                            {isExp && renderExpandedDossier(c)}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* ── VERIFIED INSTITUTIONAL SOURCES FOOTER ─────────────────────── */}
        <div className="shrink-0 border-t border-white/10 bg-[#04070e] px-4 sm:px-5 py-2.5">
          {sourcesOpen && (
            <div className="pb-2.5 mb-2.5 border-b border-white/10 space-y-2 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                {TREATY_OFFICIAL_SOURCES.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-200 transition-colors"
                  >
                    <span className="truncate">
                      <strong className="text-sky-300 font-mono text-[10px] mr-1">{src.org}:</strong>
                      {src.label}
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                  </a>
                ))}
              </div>
              <p className="text-[10.5px] text-slate-400 leading-snug">
                <strong>Methodology:</strong> All 193 UN Member States&apos; 1949 Geneva Conventions, 1980 CCW (126 UN members + Holy See &amp; Palestine = 128 Parties; 4 Signatories), and ICC Rome Statute (123 UN members + Cook Islands &amp; Palestine = 125 Parties) statuses are verified directly from UNODA, ICRC, and ICC depositary rolls. All NO votes (3 on Res. 79/62; 5 on Oct 2026 L.37) and ABSTAIN votes (15 on Res. 79/62; 9 on L.37) are individually verified; official plenary attendance also included 9 non-voting states on 79/62 and 16 non-voting states on L.37.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono">
            <div className="flex flex-wrap items-center gap-3 text-slate-400">
              <span>
                Showing <strong className="text-white">{filteredCountries.length}</strong> / {counts.total} UN States
              </span>
              <span className="hidden sm:inline text-emerald-400">✓ Party · ◎ Signatory · — Non-Party</span>
              <button
                onClick={() => setSourcesOpen((o) => !o)}
                className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-bold cursor-pointer"
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                {sourcesOpen ? 'Hide Verified Sources' : 'Verified Sources & Methodology (6)'}
              </button>
            </div>
            <span className="text-terminal-red font-black tracking-wider flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              NO LEGALLY BINDING TREATY EXISTS YET
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(modalMarkup, document.body);
}
