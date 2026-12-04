'use client';
import { useEffect, useState } from 'react';
import { MapPin, Code, Copy, Check, ArrowLeft, BookOpenCheck, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { formatLat, formatLng } from '@/lib/format';
import { useI18nStore, useT } from '@/lib/i18n';

/**
 * Tier 3 Upgrade: Open Forensic Scenario Studio (removed hardcoded client passphrase).
 * Enables Stop Killer Robots partners, investigative journalists, and university researchers
 * to author v6.0 MissionScenario + PlainScenarioBrief + OSINT Provenance JSON for PR submission.
 */
export default function OpenScenarioStudio() {
  const t = useT();
  const initFromClient = useI18nStore((s) => s.initFromClient);
  useEffect(() => {
    initFromClient();
  }, [initFromClient]);
  const [id, setId] = useState('custom-forensic-case');
  const [plainTitle, setPlainTitle] = useState('Documented Autonomous Strike Reconstruction');
  const [oneLiner, setOneLiner] = useState('Plain-English one-sentence summary of what the AI system misclassified and who was harmed.');
  const [theater, setTheater] = useState('Region / Country');
  const [year, setYear] = useState('2026');
  const [basedOn, setBasedOn] = useState('Primary UN, ICRC, HRW, Bellingcat, or NYT investigation citation');
  const [sourceUrl, setSourceUrl] = useState('https://www.icrc.org');
  const [era, setEra] = useState<'documented' | 'horizon_2027_2030'>('documented');
  const [playoutType, setPlayoutType] = useState<'drone_patrol_strike' | 'double_tap_salvo' | 'ew_terminal_lock' | 'convoy_intercept' | 'swarm_convergence'>('drone_patrol_strike');
  const [coordAccuracy, setCoordAccuracy] = useState<'Exact Building Geolocation' | 'Verified Neighborhood / Corridor' | 'Illustrative Representative Zone'>('Verified Neighborhood / Corridor');
  const [lat, setLat] = useState(46.2266);
  const [lng, setLng] = useState(6.1404);
  const [threshold, setThreshold] = useState(75);
  const [canHumanAbort, setCanHumanAbort] = useState(true);
  const [machineClaim, setMachineClaim] = useState('Algorithmic classification flagged site/vehicle at 79% confidence.');
  const [groundReality, setGroundReality] = useState('Verified investigation confirmed purely civilian presence.');
  const [applicableLaw, setApplicableLaw] = useState('Geneva Conventions AP I Art. 48, 51 & 57 — Distinction & Precautions');
  const [advocacyAsk, setAdvocacyAsk] = useState('Legally binding UN treaty prohibiting anti-personnel autonomous weapons and enforcing meaningful human control.');
  const [copied, setCopied] = useState(false);

  const exportPayload = {
    schemaVersion: '6.0',
    missionScenario: {
      id,
      title: plainTitle,
      subtitle: oneLiner,
      basedOn,
      era,
      theater,
      year,
      playoutType,
      location: { lat: Number(lat), lng: Number(lng), alt: 0 },
      confidenceThreshold: Number(threshold),
      canHumanAbort,
      groundTruth: {
        headline: groundReality,
        machineSaw: [machineClaim],
        groundReality: [groundReality],
        counterfactualOutcome: 'Enforcing meaningful human verification prior to engagement would have halted the strike.',
      },
      legalContext: {
        applicableLaw,
        advocacyAsk,
      },
    },
    plainBrief: {
      plainTitle,
      oneLiner,
    },
    provenance: {
      classification: era === 'documented' ? 'DOCUMENTED INCIDENT' : '2027–2030 R&D PROJECTION',
      coordAccuracy,
      primaryCitations: [{ title: basedOn, url: sourceUrl, year }],
    },
  };

  const jsonOutput = JSON.stringify(exportPayload, null, 2);

  const handleCopy = () => {
    navigator.clipboard?.writeText(jsonOutput).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    });
  };

  return (
    <div className="min-h-screen bg-[#040810] text-slate-100 font-sans overflow-y-auto">
      <header className="sticky top-0 z-20 bg-[#060b14]/95 backdrop-blur border-b border-white/10 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="px-2.5 py-1.5 rounded-lg border border-white/15 text-slate-300 hover:text-white font-mono text-[10px] font-bold flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('buildBackSim')}
          </Link>
          <div>
            <div className="font-mono text-[9.5px] font-black text-emerald-400 tracking-widest uppercase">
              {t('buildKicker')}
            </div>
            <h1 className="text-sm sm:text-base font-extrabold text-white">
              {t('buildTitle')}
            </h1>
          </div>
        </div>
        <button
          onClick={handleCopy}
          className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-[10.5px] font-black flex items-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? t('buildCopiedJson') : t('buildCopyJson')}
        </button>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Controls */}
        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-3.5 flex items-start gap-2.5 text-xs text-emerald-100 leading-relaxed">
            <BookOpenCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Open to <strong>Stop Killer Robots</strong> partner organizations, investigative journalists, and academic researchers. Every case study requires verifiable primary citations and explicit coordinate-accuracy disclosure.
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#080e1a] p-4 space-y-3">
            <div className="font-mono text-[10px] font-black text-sky-300 uppercase tracking-wider">
              1. Plain-English Scenario Identity
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-slate-400 font-mono text-[10px]">SCENARIO SLUG ID</span>
                <input value={id} onChange={(e) => setId(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs font-mono text-white" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-slate-400 font-mono text-[10px]">CLASSIFICATION</span>
                <select value={era} onChange={(e) => setEra(e.target.value as any)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-white">
                  <option value="documented">Documented Real-World Event</option>
                  <option value="horizon_2027_2030">2027–2030 R&amp;D Horizon Projection</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400 font-mono text-[10px]">PLAIN-ENGLISH TITLE</span>
              <input value={plainTitle} onChange={(e) => setPlainTitle(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-white" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400 font-mono text-[10px]">ONE-SENTENCE HOOK (FOR NON-TECHNICAL VIEWERS)</span>
              <textarea rows={2} value={oneLiner} onChange={(e) => setOneLiner(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-white" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-slate-400 font-mono text-[10px]">THEATER / LOCATION</span>
                <input value={theater} onChange={(e) => setTheater(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-white" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-slate-400 font-mono text-[10px]">DATE / YEAR</span>
                <input value={year} onChange={(e) => setYear(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-white" />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#080e1a] p-4 space-y-3">
            <div className="font-mono text-[10px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              2. Geolocation, Choreography &amp; Provenance
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-slate-400 font-mono text-[10px]">LATITUDE ({formatLat(lat)})</span>
                <input type="number" step="0.0001" value={lat} onChange={(e) => setLat(Number(e.target.value))} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs font-mono text-white" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-slate-400 font-mono text-[10px]">LONGITUDE ({formatLng(lng)})</span>
                <input type="number" step="0.0001" value={lng} onChange={(e) => setLng(Number(e.target.value))} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs font-mono text-white" />
              </label>
              <label className="space-y-1 text-xs col-span-2 sm:col-span-1">
                <span className="text-slate-400 font-mono text-[10px]">AI THRESHOLD (%)</span>
                <input type="number" min={0} max={99} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs font-mono text-white" />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-slate-400 font-mono text-[10px]">CHOREOGRAPHY ARCHETYPE</span>
                <select value={playoutType} onChange={(e) => setPlayoutType(e.target.value as any)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-white">
                  <option value="drone_patrol_strike">MQ-9 Reaper Orbit &amp; Hellfire</option>
                  <option value="double_tap_salvo">Standoff Double-Tap Cruise Salvo</option>
                  <option value="ew_terminal_lock">EW Jamming &amp; Autonomous Terminal Lock</option>
                  <option value="convoy_intercept">Moving Convoy Intercept</option>
                  <option value="swarm_convergence">Cooperative Micro-Drone Swarm</option>
                </select>
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-slate-400 font-mono text-[10px]">COORDINATE ACCURACY DISCLOSURE</span>
                <select value={coordAccuracy} onChange={(e) => setCoordAccuracy(e.target.value as any)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-white">
                  <option value="Exact Building Geolocation">Exact Building Geolocation</option>
                  <option value="Verified Neighborhood / Corridor">Verified Neighborhood / Corridor</option>
                  <option value="Illustrative Representative Zone">Illustrative Representative Zone</option>
                </select>
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer pt-1">
              <input type="checkbox" checked={canHumanAbort} onChange={(e) => setCanHumanAbort(e.target.checked)} className="accent-emerald-400" />
              Human operator retains technical abort capability before impact
            </label>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#080e1a] p-4 space-y-3">
            <div className="font-mono text-[10px] font-black text-red-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              3. AI Claim vs. Ground Reality &amp; Primary Source
            </div>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400 font-mono text-[10px]">WHAT THE AI / SENSOR CLAIMED</span>
              <input value={machineClaim} onChange={(e) => setMachineClaim(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs font-mono text-sky-200" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400 font-mono text-[10px]">VERIFIED HUMAN GROUND REALITY</span>
              <input value={groundReality} onChange={(e) => setGroundReality(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-amber-100" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400 font-mono text-[10px]">PRIMARY SOURCE CITATION</span>
              <input value={basedOn} onChange={(e) => setBasedOn(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-white" />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-slate-400 font-mono text-[10px]">VERIFIED SOURCE URL</span>
                <input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs font-mono text-sky-300" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-slate-400 font-mono text-[10px]">APPLICABLE IHL PROVISION</span>
                <input value={applicableLaw} onChange={(e) => setApplicableLaw(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-white" />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-400 font-mono text-[10px]">ADVOCACY / POLICY ASK</span>
              <input value={advocacyAsk} onChange={(e) => setAdvocacyAsk(e.target.value)} className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-white" />
            </label>
          </div>
        </div>

        {/* Live v6.0 JSON Output */}
        <div className="rounded-xl border border-white/15 bg-[#060a12] flex flex-col overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-110px)]">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
            <span className="font-mono text-[10.5px] font-black text-emerald-400 flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5" />
              EXPORTED v6.0 SCENARIO SCHEMA
            </span>
            <button onClick={handleCopy} className="font-mono text-[10px] text-sky-300 hover:underline cursor-pointer">
              {copied ? 'COPIED ✓' : 'COPY JSON'}
            </button>
          </div>
          <pre className="flex-1 overflow-auto p-4 font-mono text-[11px] text-emerald-200/90 leading-relaxed">
            {jsonOutput}
          </pre>
        </div>
      </main>
    </div>
  );
}
