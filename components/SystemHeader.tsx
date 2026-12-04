'use client';
import { useEffect, useState, useRef } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { SIM_VERSION } from '@/lib/constants';
import { useI18nStore, LOCALE_META, useT, type Locale, type UiKey } from '@/lib/i18n';
import { FlagIcon, LOCALE_FLAG_ISO } from '@/components/FlagIcon';
import { audio } from '@/lib/audio';
import {
  AlertTriangle,
  MessageSquare,
  Volume2,
  VolumeX,
  Menu,
  X,
  ShieldAlert,
  Timer,
  MapPin,
  Globe,
  FileText,
  ChevronDown,
} from 'lucide-react';
import clsx from 'clsx';
import { ModuleNav } from './modules/ModuleNav';
import { SupportButton } from './SupportButton';
import { SimulatorChangelog } from './SimulatorChangelog';
import { FeedbackModal } from './FeedbackModal';
import { IHLPolicyModal } from './IHLPolicyModal';

const MOBILE_NAV_ITEMS: { id: string; key: UiKey; accent: string }[] = [
  { id: 'hub',        key: 'mobNavHub',     accent: '#00d47e' },
  { id: 'gauntlet',   key: 'mobNavChair',   accent: '#ff1a2e' },
  { id: 'local',      key: 'mobNavCity',    accent: '#ffaa00' },
  { id: 'ratchet',    key: 'mobNavRatchet', accent: '#c084fc' },
  { id: 'pipeline',   key: 'mobNavM1',      accent: '#38bdf8' },
  { id: 'lavender',   key: 'mobNavM2',      accent: '#ffaa00' },
  { id: 'habsora',    key: 'mobNavM3',      accent: '#ff6600' },
  { id: 'daddy',      key: 'mobNavM4',      accent: '#ff1a2e' },
  { id: 'human',      key: 'mobNavM5',      accent: '#ffaa00' },
  { id: 'compliance', key: 'mobNavM6',      accent: '#00d47e' },
];

const LOCALES: Locale[] = ['en', 'fr', 'es', 'ar'];

export function SystemHeader() {
  const t = useT();
  const phase = useSimulationStore((s) => s.phase);
  const viewMode = useSimulationStore((s) => s.viewMode);
  const activeModule = useSimulationStore((s) => s.activeModule);
  const setActiveModule = useSimulationStore((s) => s.setActiveModule);
  const setViewMode = useSimulationStore((s) => s.setViewMode);
  const locale = useI18nStore((s) => s.locale);
  const setLocale = useI18nStore((s) => s.setLocale);
  const initFromClient = useI18nStore((s) => s.initFromClient);

  const [now, setNow] = useState<Date | null>(null);
  const [muted, setMuted] = useState(true);
  const [showChangelog, setShowChangelog] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showTreaty, setShowTreaty] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initFromClient();
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [initFromClient]);

  useEffect(() => {
    if (!langMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [langMenuOpen]);

  const handleToggleAudio = () => {
    const nextMuted = audio.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted && activeModule === 'hub' && viewMode !== 'dashboard' && phase !== 'idle' && phase !== 'assessment') {
      audio.startDroneHum();
    } else if (nextMuted) {
      audio.stopDroneHum();
    }
  };

  const inLiveSim = activeModule === 'hub' && viewMode !== 'dashboard';
  const isAlert = inLiveSim && (phase === 'alert_threshold' || phase === 'engagement' || phase === 'impact');
  const isActive = inLiveSim && phase !== 'idle';
  const timeStr = now ? now.toISOString().split('T')[1].split('.')[0] + ' UTC' : '--:--:-- UTC';

  const handleBrandClick = () => {
    setActiveModule('hub');
    setViewMode('dashboard');
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header
        dir="ltr"
        className={clsx(
          'flex items-center justify-between px-2.5 sm:px-3 h-12 border-b font-mono text-xs select-none shrink-0 z-50 gap-1.5 sm:gap-2',
          isAlert
            ? 'bg-terminal-red-dim border-terminal-red'
            : 'bg-[#060b14] border-white/10 text-slate-300'
        )}
      >
        {/* LEFT — Brand */}
        <button
          onClick={handleBrandClick}
          className="flex items-center gap-2 shrink-0 min-w-0 cursor-pointer group"
          title="Return to LAWS-SIM Mission Hub"
        >
          <span
            className={clsx(
              'w-2 h-2 rounded-full shrink-0',
              isAlert
                ? 'bg-terminal-red animate-ping-red'
                : isActive
                ? 'bg-terminal-green animate-pulse'
                : 'bg-sky-400'
            )}
          />
          <span className="font-black tracking-[0.14em] text-xs text-white group-hover:text-sky-300 transition-colors whitespace-nowrap">
            LAWS-SIM
          </span>
          <span className="text-slate-400 text-[9.5px] hidden sm:inline">{SIM_VERSION}</span>
        </button>

        {/* CENTER — Desktop Module Navigation */}
        <div className="hidden lg:flex flex-1 items-center justify-center min-w-0 overflow-hidden px-1">
          <ModuleNav />
        </div>

        {/* RIGHT — Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isAlert && <AlertTriangle className="w-4 h-4 text-terminal-red animate-pulse shrink-0" />}

          {/* Desktop/Tablet UN 4-Language Flag Switcher (EN / FR / ES / AR-RTL) */}
          <div
            className="hidden sm:flex items-center border border-white/15 rounded-lg overflow-hidden bg-white/[0.04] text-[9px] font-bold"
            role="group"
            aria-label="Language switcher"
          >
            {LOCALES.map((loc) => (
              <button
                key={loc}
                data-locale={loc}
                onClick={() => setLocale(loc)}
                className={clsx(
                  'px-1.5 py-1.5 cursor-pointer transition-colors flex items-center gap-1',
                  locale === loc
                    ? 'bg-sky-500 text-slate-950 font-black'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                )}
                title={`${LOCALE_META[loc].native} (${LOCALE_META[loc].label})`}
                aria-pressed={locale === loc}
              >
                <FlagIcon code={LOCALE_FLAG_ISO[loc]} alt={LOCALE_META[loc].native} size="xs" />
                <span>{LOCALE_META[loc].label}</span>
              </button>
            ))}
          </div>

          {/* Mobile Compact Flag Language Dropdown (always visible in mobile header!) */}
          <div ref={langMenuRef} className="relative sm:hidden">
            <button
              onClick={() => setLangMenuOpen((o) => !o)}
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-white/20 bg-white/5 text-white text-[10px] font-bold cursor-pointer"
              aria-label="Switch language"
              aria-expanded={langMenuOpen}
            >
              <FlagIcon code={LOCALE_FLAG_ISO[locale]} alt={LOCALE_META[locale].native} size="xs" />
              <span>{LOCALE_META[locale].label}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {langMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-36 rounded-xl border border-white/20 bg-[#08101e] shadow-2xl overflow-hidden z-[100001] animate-fade-in">
                {LOCALES.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => {
                      setLocale(loc);
                      setLangMenuOpen(false);
                    }}
                    className={clsx(
                      'w-full px-3 py-2 text-left text-xs font-sans font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors',
                      locale === loc
                        ? 'bg-sky-500/20 text-sky-200'
                        : 'text-slate-200 hover:bg-white/10'
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <FlagIcon code={LOCALE_FLAG_ISO[loc]} alt={LOCALE_META[loc].native} size="sm" />
                      <span>{LOCALE_META[loc].native}</span>
                    </span>
                    <span className="font-mono text-[9px] text-slate-400">{LOCALE_META[loc].label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Audio Toggle */}
          <button
            onClick={handleToggleAudio}
            className={clsx(
              'flex items-center gap-1 px-2 py-1.5 rounded-lg border text-[10px] font-bold transition-all cursor-pointer',
              muted
                ? 'bg-white/5 border-white/15 text-slate-300 hover:text-white'
                : 'bg-emerald-950/70 border-terminal-green text-emerald-300'
            )}
            title={muted ? t('sound') : t('muted')}
            aria-label={muted ? t('sound') : t('muted')}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="hidden xl:inline">{muted ? t('muted') : t('sound')}</span>
          </button>

          {/* Clock (Desktop) */}
          <span
            className="hidden xl:inline text-[10px] font-bold text-emerald-400/90 tabular-nums px-1"
            suppressHydrationWarning
          >
            {timeStr}
          </span>

          {/* Desktop Feedback & Support */}
          <button
            onClick={() => setShowFeedback(true)}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-sky-400/30 bg-white/5 text-slate-200 hover:border-sky-400 hover:text-sky-300 text-[10px] font-bold cursor-pointer transition-colors"
            title={t('feedback')}
          >
            <MessageSquare className="w-3 h-3" />
            <span>{t('feedback')}</span>
          </button>

          <div className="hidden md:block">
            <SupportButton onChangelogOpen={() => setShowChangelog(true)} />
          </div>

          {/* Mobile / Tablet Hamburger Menu */}
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden flex items-center gap-1 px-2 py-1.5 rounded-lg border border-white/20 bg-white/5 text-white hover:bg-white/10 text-[10px] font-bold cursor-pointer"
            aria-label="Open navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span className="hidden xs:inline">{t('menu')}</span>
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Down Touch Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-x-0 top-12 bottom-0 z-[100000] bg-[#040810]/95 backdrop-blur-xl overflow-y-auto p-4 font-sans animate-fade-in"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="max-w-md mx-auto space-y-4" onClick={(e) => e.stopPropagation()}>
            {/* Mobile Flag + Native Name Language Selector */}
            <div className="space-y-2">
              <div className="font-mono text-[10px] font-black tracking-widest text-slate-400 uppercase">
                {t('mobNavTitle')}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {LOCALES.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => setLocale(loc)}
                    className={clsx(
                      'px-3 py-2 rounded-lg border text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors',
                      locale === loc
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10'
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <FlagIcon code={LOCALE_FLAG_ISO[loc]} alt={LOCALE_META[loc].native} size="sm" />
                      <span>{LOCALE_META[loc].native}</span>
                    </span>
                    <span className="font-mono text-[9px] opacity-70">{LOCALE_META[loc].label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              {MOBILE_NAV_ITEMS.map((item) => {
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveModule(item.id);
                      if (item.id === 'hub') setViewMode('dashboard');
                      setMobileMenuOpen(false);
                    }}
                    className={clsx(
                      'w-full text-left px-3.5 py-3 rounded-lg border text-xs font-bold flex items-center justify-between transition-colors cursor-pointer',
                      active
                        ? 'bg-white/10 text-white'
                        : 'bg-white/[0.03] border-white/10 text-slate-200 hover:bg-white/10'
                    )}
                    style={{ borderColor: active ? item.accent : undefined }}
                  >
                    <span className="flex items-center gap-2">
                      {item.id === 'gauntlet' ? (
                        <Timer className="w-4 h-4 text-terminal-red shrink-0" />
                      ) : item.id === 'local' ? (
                        <MapPin className="w-4 h-4 text-terminal-amber shrink-0" />
                      ) : (
                        <Globe className="w-4 h-4 shrink-0" style={{ color: item.accent }} />
                      )}
                      {t(item.key)}
                    </span>
                    {active && (
                      <span className="font-mono text-[9px] uppercase font-black" style={{ color: item.accent }}>
                        {t('activeBadge')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-white/10 pt-3 grid grid-cols-2 gap-2 font-mono">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowTreaty(true);
                }}
                className="col-span-2 py-2.5 px-3 rounded-lg bg-terminal-red text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                {t('mobTreatyBtn')}
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowFeedback(true);
                }}
                className="py-2.5 px-3 rounded-lg border border-white/15 bg-white/5 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                {t('feedback')}
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowChangelog(true);
                }}
                className="py-2.5 px-3 rounded-lg border border-white/15 bg-white/5 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                {t('changelog')}
              </button>
            </div>
          </div>
        </div>
      )}

      {showChangelog && <SimulatorChangelog onClose={() => setShowChangelog(false)} />}
      {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}
      {showTreaty && <IHLPolicyModal onClose={() => setShowTreaty(false)} />}
    </>
  );
}
