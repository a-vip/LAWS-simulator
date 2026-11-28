'use client';
import { useEffect, useState } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { SIM_VERSION } from '@/lib/constants';
import { useI18nStore, LOCALE_META, type Locale } from '@/lib/i18n';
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
} from 'lucide-react';
import clsx from 'clsx';
import { ModuleNav } from './modules/ModuleNav';
import { SupportButton } from './SupportButton';
import { SimulatorChangelog } from './SimulatorChangelog';
import { FeedbackModal } from './FeedbackModal';
import { IHLPolicyModal } from './IHLPolicyModal';

const MOBILE_NAV_ITEMS = [
  { id: 'hub',        label: 'Mission Hub (17 Scenarios)', accent: '#00d47e' },
  { id: 'gauntlet',   label: 'The 20-Second Chair',        accent: '#ff1a2e' },
  { id: 'local',      label: 'Deploy in Your City (Map)',  accent: '#ffaa00' },
  { id: 'ratchet',    label: '2026 Autonomy Ratchet',      accent: '#c084fc' },
  { id: 'pipeline',   label: 'M1 · Target Pipeline',       accent: '#38bdf8' },
  { id: 'lavender',   label: 'M2 · Lavender AI Profiling', accent: '#ffaa00' },
  { id: 'habsora',    label: 'M3 · Habsora ("The Gospel")',accent: '#ff6600' },
  { id: 'daddy',      label: 'M4 · "Where\u2019s Daddy?"', accent: '#ff1a2e' },
  { id: 'human',      label: 'M5 · Human Control Deficit', accent: '#ffaa00' },
  { id: 'compliance', label: 'M6 · International Law',     accent: '#00d47e' },
];

export function SystemHeader() {
  const phase = useSimulationStore((s) => s.phase);
  const viewMode = useSimulationStore((s) => s.viewMode);
  const activeModule = useSimulationStore((s) => s.activeModule);
  const setActiveModule = useSimulationStore((s) => s.setActiveModule);
  const setViewMode = useSimulationStore((s) => s.setViewMode);
  const locale = useI18nStore((s) => s.locale);
  const setLocale = useI18nStore((s) => s.setLocale);

  const [now, setNow] = useState<Date | null>(null);
  const [muted, setMuted] = useState(true);
  const [showChangelog, setShowChangelog] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showTreaty, setShowTreaty] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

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
        className={clsx(
          'flex items-center justify-between px-3 h-12 border-b font-mono text-xs select-none shrink-0 z-50 gap-2',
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
        <div className="hidden lg:flex flex-1 items-center justify-center min-w-0 overflow-hidden px-2">
          <ModuleNav />
        </div>

        {/* RIGHT — Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isAlert && <AlertTriangle className="w-4 h-4 text-terminal-red animate-pulse shrink-0" />}

          {/* UN 4-Language Switcher (EN / FR / ES / AR-RTL) */}
          <div className="hidden sm:flex items-center border border-white/15 rounded-lg overflow-hidden bg-white/[0.03] text-[9px] font-bold">
            {(['en', 'fr', 'es', 'ar'] as Locale[]).map((loc) => (
              <button
                key={loc}
                onClick={() => setLocale(loc)}
                className={clsx(
                  'px-1.5 py-1 cursor-pointer transition-colors',
                  locale === loc
                    ? 'bg-sky-500 text-slate-950 font-black'
                    : 'text-slate-400 hover:text-white'
                )}
                title={`Switch interface to ${LOCALE_META[loc].native}`}
              >
                {LOCALE_META[loc].label}
              </button>
            ))}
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
            title={muted ? 'Enable tactical soundscape' : 'Mute audio'}
            aria-label={muted ? 'Enable audio' : 'Mute audio'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="hidden xl:inline">{muted ? 'MUTED' : 'SOUND'}</span>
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
            title="Submit feedback or scenario data"
          >
            <MessageSquare className="w-3 h-3" />
            <span>FEEDBACK</span>
          </button>

          <div className="hidden md:block">
            <SupportButton onChangelogOpen={() => setShowChangelog(true)} />
          </div>

          {/* Mobile / Tablet Hamburger Menu */}
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/20 bg-white/5 text-white hover:bg-white/10 text-[10px] font-bold cursor-pointer"
            aria-label="Open navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>MENU</span>
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Down Touch Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-x-0 top-12 bottom-0 z-[100000] bg-[#040810]/95 backdrop-blur-xl overflow-y-auto p-4 font-mono animate-fade-in"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="max-w-md mx-auto space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="text-[10px] font-black tracking-widest text-slate-400 uppercase flex items-center justify-between">
              <span>NAVIGATE SIMULATOR &amp; MODULES</span>
              <div className="flex items-center border border-white/15 rounded overflow-hidden text-[9px]">
                {(['en', 'fr', 'es', 'ar'] as Locale[]).map((loc) => (
                  <button
                    key={loc}
                    onClick={() => setLocale(loc)}
                    className={clsx(
                      'px-1.5 py-0.5 cursor-pointer',
                      locale === loc ? 'bg-sky-500 text-slate-950 font-black' : 'text-slate-400'
                    )}
                  >
                    {LOCALE_META[loc].label}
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
                        <Timer className="w-4 h-4 text-terminal-red" />
                      ) : item.id === 'local' ? (
                        <MapPin className="w-4 h-4 text-terminal-amber" />
                      ) : (
                        <Globe className="w-4 h-4" style={{ color: item.accent }} />
                      )}
                      {item.label}
                    </span>
                    {active && (
                      <span className="text-[9px] uppercase font-black" style={{ color: item.accent }}>
                        ACTIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-white/10 pt-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowTreaty(true);
                }}
                className="col-span-2 py-2.5 px-3 rounded-lg bg-terminal-red text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                2028 UN TREATY TRACKER &amp; LETTER
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowFeedback(true);
                }}
                className="py-2.5 px-3 rounded-lg border border-white/15 bg-white/5 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                FEEDBACK
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowChangelog(true);
                }}
                className="py-2.5 px-3 rounded-lg border border-white/15 bg-white/5 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                CHANGELOG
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
