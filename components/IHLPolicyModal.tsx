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
import { useT, useLocale, getLocalizedCountryName, type UiKey } from '@/lib/i18n';
import {
  getLocalizedRegion,
  getLocalizedPolicyNote,
  generateLocalizedAdvocacyLetter,
} from '@/lib/i18n/treaty';
import { FlagIcon } from '@/components/FlagIcon';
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
  { shortKey: UiKey; sectionKey: UiKey; badgeCls: string; dotColor: string }
> = {
  AGAINST: {
    shortKey: 'treatyStanceOppose',
    sectionKey: 'treatySecOppose',
    badgeCls: 'text-red-300 bg-red-500/15 border-red-500/40',
    dotColor: '#ff1a2e',
  },
  NEUTRAL: {
    shortKey: 'treatyStanceNeutral',
    sectionKey: 'treatySecNeutral',
    badgeCls: 'text-amber-300 bg-amber-500/15 border-amber-500/40',
    dotColor: '#f59e0b',
  },
  MIXED: {
    shortKey: 'treatyStanceMixed',
    sectionKey: 'treatySecMixed',
    badgeCls: 'text-purple-300 bg-purple-500/15 border-purple-500/40',
    dotColor: '#a855f7',
  },
  PRO: {
    shortKey: 'treatyStancePro',
    sectionKey: 'treatySecPro',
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

function TreatyMark({ status }: { status: TreatyStatus }) {
  if (status === 'party') {
    return (
      <span className="inline-flex items-center text-emerald-400 font-bold" title="Party">
        ✓
      </span>
    );
  }
  if (status === 'signatory') {
    return (
      <span className="inline-flex items-center text-amber-400 font-bold" title="Signatory">
        ◎
      </span>
    );
  }
  return (
    <span className="inline-flex items-center text-slate-600" title="Non-Party">
      —
    </span>
  );
}

function VoteBadge({ vote }: { vote: CountryTreatyRecord['unga79Vote'] }) {
  const t = useT();
  const cls =
    vote === 'YES'
      ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35'
      : vote === 'NO'
      ? 'text-red-300 bg-red-500/20 border-red-500/50'
      : vote === 'ABSTAIN'
      ? 'text-amber-300 bg-amber-500/15 border-amber-500/40'
      : 'text-slate-400 bg-slate-500/15 border-slate-500/35';
  const label =
    vote === 'YES'
      ? t('treatyVoteYes')
      : vote === 'NO'
      ? t('treatyVoteNo')
      : vote === 'ABSTAIN'
      ? t('treatyVoteAbstain')
      : t('treatyVoteAbsent');
  return (
    <span className={clsx('inline-block font-mono text-[9.5px] font-black px-1.5 py-0.5 rounded border', cls)}>
      {label}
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
  const t = useT();
  const locale = useLocale();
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

  const counts = useMemo(() => {
    const byPos: Record<LawsPosition, number> = { AGAINST: 0, NEUTRAL: 0, MIXED: 0, PRO: 0 };
    let ccwParties = 0;
    for (const c of TREATY_COUNTRIES) {
      byPos[c.position]++;
      if (c.ccw === 'party') ccwParties++;
    }
    return { total: TREATY_COUNTRIES.length, byPos, ccwParties };
  }, []);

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
      const localName = getLocalizedCountryName(c.code, c.name, locale).toLowerCase();
      const localReg = getLocalizedRegion(c.region, locale).toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        localName.includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        localReg.includes(q) ||
        c.pledge.toLowerCase().includes(q)
      );
    });
  }, [stanceFilter, regionFilter, quickFilter, search, locale]);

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
    const text = generateLocalizedAdvocacyLetter(
      c,
      locale,
      generateAdvocacyLetter,
      contextScenarioTitle,
      contextApplicableLaw,
      contextAdvocacyAsk
    );
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedCode(c.code);
      setTimeout(() => setCopiedCode(null), 2500);
    });
  };

  const handleSelectSeat = (c: CountryTreatyRecord) => {
    setStanceFilter('ALL');
    setRegionFilter('ALL');
    setQuickFilter('all');
    setSearch(getLocalizedCountryName(c.code, c.name, locale));
    setExpandedCode(c.code);
  };

  const renderExpandedDossier = (c: CountryTreatyRecord) => {
    const localName = getLocalizedCountryName(c.code, c.name, locale);
    const letterPreview = generateLocalizedAdvocacyLetter(
      c,
      locale,
      generateAdvocacyLetter,
      contextScenarioTitle,
      contextApplicableLaw,
      contextAdvocacyAsk
    );
    const mailtoHref = `mailto:?subject=${encodeURIComponent(
      `${t('treatyTitle')} — ${localName}`
    )}&body=${encodeURIComponent(letterPreview)}`;

    return (
      <div className="bg-[#08101c] border-t border-white/10 p-3.5 sm:p-4 space-y-3.5 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          {/* Left: Verified Multilateral Assessment + Treaty Ratifications */}
          <div className="md:col-span-5 space-y-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <FlagIcon code={c.code} alt={localName} size="md" />
                <span className="font-mono text-[9.5px] font-black tracking-wider text-sky-400 uppercase">
                  {t('treatyVerifiedPos')}
                </span>
                {c.pledge && (
                  <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/15 font-mono text-[9px] text-slate-300">
                    {c.pledge}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                {getLocalizedPolicyNote(c, locale)}
              </p>
            </div>

            <div className="rounded-lg bg-black/40 border border-white/10 p-2.5 space-y-1.5">
              <div className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                {t('treatyIhlMatrixTitle')}
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('treatyGcLabel')}</span>
                  <TreatyMark status={c.gc} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('treatyCcwLabel')}</span>
                  <TreatyMark status={c.ccw} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('treatyCcw2Label')}</span>
                  <TreatyMark status={c.ccw2} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('treatyCcw4Label')}</span>
                  <TreatyMark status={c.ccw4} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('treatyCcw5Label')}</span>
                  <TreatyMark status={c.ccw5} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('treatyIccLabel')}</span>
                  <TreatyMark status={c.icc} />
                </div>
              </div>
              <div className="pt-1.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                <span className="text-slate-400">
                  {t('treatyUsDeclLabel')}{' '}
                  <strong className={c.usPolDecl ? 'text-amber-300' : 'text-slate-500'}>
                    {c.usPolDecl ? t('treatyEndorsed') : t('treatyNotEndorsed')}
                  </strong>
                </span>
                <a
                  href={c.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:text-sky-300 font-bold inline-flex items-center gap-1"
                >
                  {t('treatyPrimaryRecord')} <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Tailored Diplomatic Advocacy Letter */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-[9.5px] font-black text-amber-300 uppercase flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                {t('treatyTailoredLetter')} — {localName}
              </div>
              <span className="text-[10px] text-slate-400 truncate max-w-[260px]">
                {t('treatyAddressedTo')} {c.ministryTitle}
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
                    {t('treatyLetterCopied')}
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    {t('treatyCopyLetter')}
                  </>
                )}
              </button>
              <a
                href={mailtoHref}
                className="flex-1 min-w-[140px] py-2 px-3 rounded-lg bg-terminal-red hover:bg-red-600 text-white text-[10px] font-black flex items-center justify-center gap-1.5 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                {t('treatyOpenEmail')}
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
        {/* ── HEADER ── */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-gradient-to-r from-[#0a1426] via-[#070d18] to-[#12080d] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/40 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
              <FlagIcon code="un" alt="UN" size="md" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-white tracking-tight">
                  {t('treatyTitle')}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 font-mono text-[9.5px] font-bold text-emerald-300">
                  {t('treatyAll193Badge')}
                </span>
              </div>
              <p dir="ltr" className="text-[11px] text-slate-400 mt-0.5 truncate">
                UNGA {UN_VOTE_BENCHMARKS.unga79.symbol} (166–3–15) · Oct 2026 {UN_VOTE_BENCHMARKS.unga2026.symbol} (163–5–9) · UNODA CCW ({UN_VOTE_BENCHMARKS.ccwPartiesTotal}) · ICC ({UN_VOTE_BENCHMARKS.iccPartiesTotal})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 font-mono text-[10px] font-black text-amber-300">
              <Clock className="w-3.5 h-3.5" />
              {daysRemaining} {t('treatyDaysTo2028')}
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

        {/* ── INTERACTIVE 193-STATE "163 vs. 5" CONSENSUS SIMULATOR ── */}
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
                {t('treatyVoteKicker')}
              </div>
              <div className="text-xs sm:text-[13px] text-slate-100 font-semibold leading-snug">
                {treatyTrack === 'ccw' ? t('treatyCcwRule') : t('treatyOttawaRule')}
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
                {t('treatyBtnCcw')}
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
                {t('treatyBtnOttawa')}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div dir="ltr" className="flex flex-wrap gap-[3px]" aria-label="Interactive 193 UN Member States voting grid">
              {seatOrderedCountries.map((c) => {
                const localName = getLocalizedCountryName(c.code, c.name, locale);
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
                    title={`${localName} (${c.code}) · 2026 L.37: ${c.unga2026Vote}`}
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
              <span>{t('treatySeatHint')}</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm bg-emerald-400" /> {t('treatyStancePro')} ({counts.byPos.PRO})
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm bg-amber-400" /> {t('treatyStanceNeutral')} ({counts.byPos.NEUTRAL + counts.byPos.MIXED})
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm bg-red-500" /> {t('treatyStanceOppose')} ({counts.byPos.AGAINST})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── SEARCH, STANCE & REGIONAL FILTERS ── */}
        <div className="shrink-0 px-4 sm:px-5 py-2.5 border-b border-white/10 bg-[#050911] space-y-2">
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('treatySearchPlaceholder')}
                className="w-full bg-black/50 border border-white/15 focus:border-sky-400 rounded-lg ps-9 pe-8 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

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
                {t('treatyAllCount')} ({counts.total})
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
                  {t(POSITION_META[pos].shortKey)} ({counts.byPos[pos]})
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap pb-0.5 font-mono text-[10px]">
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
              {t('treatyAllRegions')}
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
                {getLocalizedRegion(reg, locale)}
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
              {t('treatyCcwPartiesBtn')} ({counts.ccwParties})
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
              {t('treatyDissentedBtn')}
            </button>
          </div>
        </div>

        {/* ── MAIN SCROLLABLE LIST (DESKTOP TABLE + MOBILE CARDS WITH CRISP SVG FLAGS) ── */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          {filteredCountries.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <div className="text-sm font-semibold text-slate-300">{t('treatyNoMatch')}</div>
              <button
                onClick={() => {
                  setSearch('');
                  setStanceFilter('ALL');
                  setRegionFilter('ALL');
                  setQuickFilter('all');
                }}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-mono text-sky-300 cursor-pointer"
              >
                {t('treatyResetFilters')}
              </button>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE (md+) */}
              <div className="hidden md:block">
                <table className="w-full border-collapse text-start">
                  <thead className="sticky top-0 z-10 bg-[#050911]/95 backdrop-blur border-b border-white/10 font-mono text-[10px] text-slate-400 uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4 text-start">{t('treatyColState')}</th>
                      <th className="py-2.5 px-2 text-center">{t('treatyColStance')}</th>
                      <th className="py-2.5 px-2 text-center">79/62</th>
                      <th className="py-2.5 px-2 text-center">2026 L.37</th>
                      <th className="py-2.5 px-2 text-center">GC</th>
                      <th className="py-2.5 px-2 text-center">CCW</th>
                      <th className="py-2.5 px-2 text-center">ICC</th>
                      <th className="py-2.5 px-4 text-end">{t('treatyColAction')}</th>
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
                            {t(POSITION_META[pos].sectionKey)} ({countries.length})
                          </td>
                        </tr>
                        {countries.map((c) => {
                          const isExp = expandedCode === c.code;
                          const localName = getLocalizedCountryName(c.code, c.name, locale);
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
                                  <div className="flex items-center gap-2.5">
                                    <FlagIcon code={c.code} alt={localName} size="md" />
                                    <div className="min-w-0">
                                      <div className="text-[13px] font-bold text-white leading-tight truncate flex items-center gap-1.5">
                                        <span>{localName}</span>
                                        <span className="font-mono text-[9px] text-slate-500">{c.code}</span>
                                      </div>
                                      <div className="text-[10.5px] text-slate-400 truncate max-w-[260px]">
                                        {getLocalizedRegion(c.region, locale)}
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
                                    {t(POSITION_META[c.position].shortKey)}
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
                                <td className="py-2 px-4 text-end">
                                  <button
                                    type="button"
                                    className={clsx(
                                      'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono text-[10px] font-bold cursor-pointer transition-colors',
                                      isExp
                                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                                        : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                                    )}
                                  >
                                    {t('treatyLetterBtn')}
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

              {/* MOBILE CARD LIST (< md — crisp SVG flags + zero horizontal overflow!) */}
              <div className="md:hidden divide-y divide-white/10">
                {displayGroups.map(({ pos, countries }) => (
                  <div key={`mob-${pos}`}>
                    <div
                      className="sticky top-0 z-10 px-3.5 py-1.5 font-mono text-[9.5px] font-black tracking-wider uppercase bg-[#050911]/95 backdrop-blur border-b border-white/10"
                      style={{ color: POSITION_META[pos].dotColor }}
                    >
                      {t(POSITION_META[pos].sectionKey)} ({countries.length})
                    </div>
                    <div className="divide-y divide-white/5">
                      {countries.map((c) => {
                        const isExp = expandedCode === c.code;
                        const localName = getLocalizedCountryName(c.code, c.name, locale);
                        return (
                          <div key={c.code} className={clsx(isExp && 'bg-sky-500/5')}>
                            <button
                              type="button"
                              onClick={() => setExpandedCode(isExp ? null : c.code)}
                              className="w-full text-start px-3.5 py-3 space-y-2 cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <FlagIcon code={c.code} alt={localName} size="md" />
                                  <div className="min-w-0">
                                    <div className="text-sm font-bold text-white leading-tight truncate flex items-center gap-1.5">
                                      <span className="truncate">{localName}</span>
                                      <span className="font-mono text-[9px] text-slate-500 shrink-0">{c.code}</span>
                                    </div>
                                    <div className="text-[11px] text-slate-400 truncate">
                                      {getLocalizedRegion(c.region, locale)}
                                    </div>
                                  </div>
                                </div>
                                <span
                                  className={clsx(
                                    'shrink-0 font-mono text-[9px] font-black px-2 py-0.5 rounded-full border',
                                    POSITION_META[c.position].badgeCls
                                  )}
                                >
                                  {t(POSITION_META[c.position].shortKey)}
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
                                    {isExp ? '▲' : `${t('treatyLetterBtn')} ▼`}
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

        {/* ── VERIFIED INSTITUTIONAL SOURCES FOOTER ── */}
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
                      <strong className="text-sky-300 font-mono text-[10px] me-1">{src.org}:</strong>
                      {src.label}
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono">
            <div className="flex flex-wrap items-center gap-3 text-slate-400">
              <span>
                {t('treatyShowing')} <strong className="text-white">{filteredCountries.length}</strong> / {counts.total}{' '}
                {t('treatyUnStates')}
              </span>
              <span className="hidden sm:inline text-emerald-400">{t('treatyLegendMarks')}</span>
              <button
                onClick={() => setSourcesOpen((o) => !o)}
                className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-bold cursor-pointer"
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                {sourcesOpen ? t('treatyHideSources') : t('treatyShowSources')}
              </button>
            </div>
            <span className="text-terminal-red font-black tracking-wider flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              {t('treatyNoBindingYet')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(modalMarkup, document.body);
}
