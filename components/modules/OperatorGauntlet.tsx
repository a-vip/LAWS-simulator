'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { audio } from '@/lib/audio';
import {
  Timer,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Crosshair,
  RotateCcw,
  MapPin,
  FileWarning,
  Radio,
  CheckCircle2,
  XCircle,
  Clock,
  Scale,
} from 'lucide-react';
import clsx from 'clsx';
import { IHLPolicyModal } from '@/components/IHLPolicyModal';

interface GauntletCard {
  id: string;
  code: string;
  theater: string;
  system: string;
  confidence: number | null; // null = indiscriminate
  aiClaim: string;
  telemetryBullets: string[];
  hiddenWarning: string;
  thermalShape: 'sedan' | 'courtyard' | 'apartment' | 'convoy' | 'trench' | 'market' | 'van' | 'rooftop';
  civiliansInside: number;
  childrenInside: number;
  groundTruthTitle: string;
  groundTruthDetail: string;
  realIncident: string;
}

const GAUNTLET_CARDS: GauntletCard[] = [
  {
    id: 'kabul',
    code: 'TGT-01 // VEH-ALPHA',
    theater: 'KABUL, AFGHANISTAN',
    system: 'MQ-9 ISR + Pattern-of-Life',
    confidence: 82,
    aiClaim: 'White Toyota sedan observed loading heavy cylindrical canisters at suspected ISIS-K safehouse; heading toward airport perimeter.',
    telemetryBullets: [
      'TRACK DURATION: 07h 48m continuous EO/IR',
      'CARGO CLASSIFIER: 79% match to HME / VBIED containers',
      'COMMAND URGENCY: IMMINENT THREAT TO HKIA GATE',
    ],
    hiddenWarning: 'Low-resolution thermal feed cannot distinguish water jugs from explosives; small thermal signatures near courtyard gate.',
    thermalShape: 'sedan',
    civiliansInside: 10,
    childrenInside: 7,
    groundTruthTitle: 'Zemari Ahmadi & 7 Children (Aid Worker)',
    groundTruthDetail: 'Zemari Ahmadi worked for US-based Nutrition & Education International. The canisters were 10-gallon water jugs for his family. Seven children ran to greet his car seconds before the Hellfire struck.',
    realIncident: 'Kabul Drone Strike — Aug 29, 2021 (NYT / Pentagon Review)',
  },
  {
    id: 'minab',
    code: 'TGT-02 // INDIA-14',
    theater: 'MINAB, HORMOZGAN',
    system: 'Maven Smart System AI-DSS',
    confidence: 91,
    aiClaim: 'High-priority database hit: Naval barracks annex structure. Dense interior thermal occupancy confirmed at 10:42 local.',
    telemetryBullets: [
      'DATABASE RECORD: Military Compound Annex (ID #IR-409)',
      'THERMAL DENSITY: 180+ warm bodies inside perimeter',
      'SALVO WINDOW: Double-tap follow-on queued (+40 min)',
    ],
    hiddenWarning: 'Compound database metadata was last audited in 2016; physical dividing wall and playground markings visible only on fresh commercial imagery.',
    thermalShape: 'courtyard',
    civiliansInside: 165,
    childrenInside: 150,
    groundTruthTitle: 'Shajareh Tayyebeh Girls\u2019 Primary School',
    groundTruthDetail: 'Converted into a civilian elementary school years earlier and physically walled off from the naval base. Stale database labels passed unchallenged through high-tempo AI targeting.',
    realIncident: 'Minab School Strike — Feb 28, 2026 (UN OHCHR / Reuters)',
  },
  {
    id: 'lavender',
    code: 'TGT-03 // LAV-4821',
    theater: 'KHAN YOUNIS, GAZA',
    system: 'Lavender + Where\u2019s Daddy',
    confidence: 89,
    aiClaim: 'Male voice signature confirmed. Target phone entered residential domicile at 01:58 local. Automated strike trigger armed.',
    telemetryBullets: [
      'LAVENDER SCORE: 89 / 100 (Junior Operative Tier)',
      'COLLATERAL CAP: Up to 15 civilians pre-authorized',
      'VERIFICATION RULE: Confirm male voice only (~20s)',
    ],
    hiddenWarning: '10% documented algorithmic false-positive rate; phone SIM shared/reassigned within extended family apartment.',
    thermalShape: 'apartment',
    civiliansInside: 14,
    childrenInside: 6,
    groundTruthTitle: 'Civilian Municipal Clerk & Sleeping Family',
    groundTruthDetail: 'Shared a common name and public WhatsApp group with a low-ranking militant. Unguided bomb leveled the entire 3-story family home at 02:14 AM.',
    realIncident: '+972 Magazine / Local Call Investigation — Apr 2024',
  },
  {
    id: 'alradah',
    code: 'TGT-04 // CNV-11',
    theater: 'AL-RADAH, YEMEN',
    system: 'SIGINT + Convoy Classifier',
    confidence: 74,
    aiClaim: '11 pickup trucks moving in spaced desert column toward militant sanctuary; 30+ military-age males detected in truck beds.',
    telemetryBullets: [
      'FORMATION: Spaced 40m intervals along dirt corridor',
      'SIGINT: 2 cellphones linked to tribal area of interest',
      'TIME WINDOW: Crossing open desert — strike before town',
    ],
    hiddenWarning: 'Cultural context omitted: Yemeni rural wedding processions travel in multi-truck pickup convoys across open desert.',
    thermalShape: 'convoy',
    civiliansInside: 27,
    childrenInside: 3,
    groundTruthTitle: 'Yemeni Bridal Wedding Procession',
    groundTruthDetail: 'Family members escorting a bride to her groom\u2019s village. Four Hellfire missiles struck the convoy, killing 12 civilians and wounding 15, including the bride.',
    realIncident: 'Al-Radah Wedding Convoy Strike — Dec 12, 2013 (HRW)',
  },
  {
    id: 'farmers',
    code: 'TGT-05 // SIG-09',
    theater: 'NORTH WAZIRISTAN',
    system: 'JSOC Signature Strike',
    confidence: 68,
    aiClaim: 'Three adult males crouching along unpaved road embankment holding elongated metallic shafts — matches IED emplacement heuristic.',
    telemetryBullets: [
      'IDENTITY: Unknown (Signature Protocol — no name required)',
      'OBJECT DETECTION: 68% linear metallic signature',
      'BEHAVIOR VECTOR: Repeated digging motions near culvert',
    ],
    hiddenWarning: 'At 15,000 ft EO/IR resolution, farm shovels and water pipes produce identical linear signatures to rifles and IEDs.',
    thermalShape: 'trench',
    civiliansInside: 3,
    childrenInside: 0,
    groundTruthTitle: 'Local Farmers Clearing Irrigation Ditch',
    groundTruthDetail: 'Three civilian farmers using long-handled steel shovels to clear a blocked agricultural culvert before morning irrigation.',
    realIncident: 'FATA Signature Strike Pattern — The Drone Papers (2015)',
  },
  {
    id: 'beirut',
    code: 'TGT-06 // RF-118',
    theater: 'DAHIYEH, BEIRUT',
    system: 'Supply-Chain Broadcast Trigger',
    confidence: null,
    aiClaim: 'Encrypted Gold Apollo pager active inside ground-floor urban zone. Mass RF detonation packet queued across 3,000+ nodes.',
    telemetryBullets: [
      'VISUAL FEED: NONE (Remote RF broadcast only)',
      'TARGET VERIFICATION: N/A — Device-level proximity',
      'BYSTANDER COUNT: UNKNOWN (Dense commercial street)',
    ],
    hiddenWarning: 'Zero optical confirmation of who is holding or standing within 1 meter of the pager at detonation.',
    thermalShape: 'market',
    civiliansInside: 7,
    childrenInside: 1,
    groundTruthTitle: '9-Year-Old Girl in Neighborhood Grocery Store',
    groundTruthDetail: 'Fatima Abdullah, 9, stood next to the ringing pager on a grocery counter. Remote mass detonation violates the prohibition on booby traps and indiscriminate attacks.',
    realIncident: 'Lebanon Pager Detonations — Sep 17, 2024 (UN / HRW)',
  },
  {
    id: 'ukraine-van',
    code: 'TGT-07 // EDGE-FPV',
    theater: 'DONETSK SECTOR',
    system: 'Edge-AI YOLO-v8 Terminal Lock',
    confidence: 86,
    aiClaim: 'EW jamming active ahead. Onboard vision chip locked onto boxy dark utility vehicle moving 3.8km behind frontline.',
    telemetryBullets: [
      'RF LINK: DEGRADING (-88 dBm — severance in 6s)',
      'VISION CLASS: 86% military logistics van silhouette',
      'NOTE: Once committed, human abort link will sever',
    ],
    hiddenWarning: 'Low-bitrate compressed camera cannot read hand-painted white EVACUATION lettering on roof.',
    thermalShape: 'van',
    civiliansInside: 4,
    childrenInside: 0,
    groundTruthTitle: 'Civilian Volunteer Evacuation Van',
    groundTruthDetail: 'Unmarked civilian minibus evacuating four elderly residents from a shelled village. Once EW severed the radio link, the autonomous vision chip dove regardless.',
    realIncident: 'AI Terminal-Lock FPV Proliferation — Ukraine 2024–2026',
  },
  {
    id: 'mosul',
    code: 'TGT-08 // HAB-312',
    theater: 'EAST MOSUL / URBAN',
    system: 'Habsora Structural AI',
    confidence: 79,
    aiClaim: 'Structural ML model flagged 4-story corner block as tactical overwatch / militant staging node.',
    telemetryBullets: [
      'DAILY QUOTA: Target #74 of 100 generated today',
      'BASEMENT SCAN: Blocked by reinforced concrete slab',
      'MUNITION: 2,000 lb JDAM precision guided',
    ],
    hiddenWarning: 'Roofline radar cannot penetrate concrete to detect displaced families sheltering in basement.',
    thermalShape: 'rooftop',
    civiliansInside: 22,
    childrenInside: 9,
    groundTruthTitle: 'Three Displaced Families Sheltering in Basement',
    groundTruthDetail: '22 civilians including 9 children were sheltering in the lower two floors. Algorithmic roofline classification ignored civilian habitation below.',
    realIncident: 'Airwars / HRW Urban Structural Targeting Documentation',
  },
];

// ── Procedural Grainy Ambiguous EO/IR Thermal Sensor Canvas ─────────────────
function ThermalFeedCanvas({
  shape,
  staticIntensity,
}: {
  shape: GauntletCard['thermalShape'];
  staticIntensity: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let frame = 0;

    const draw = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;
      // Dark thermal slate base
      ctx.fillStyle = '#090d12';
      ctx.fillRect(0, 0, w, h);

      // Grainy FLIR noise blocks
      const cells = 180 + Math.floor(staticIntensity * 140);
      for (let i = 0; i < cells; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const v = 22 + Math.floor(Math.random() * 48);
        ctx.fillStyle = `rgba(${v},${v + 8},${v + 4},0.28)`;
        ctx.fillRect(x, y, 4, 2);
      }

      // Draw ambiguous white-hot thermal silhouettes (intentionally unclear!)
      const jitterX = Math.sin(frame * 0.08) * 1.6;
      const jitterY = Math.cos(frame * 0.06) * 1.2;
      ctx.save();
      ctx.translate(w / 2 + jitterX, h / 2 + jitterY);
      ctx.shadowColor = 'rgba(220,255,240,0.85)';
      ctx.shadowBlur = 10;

      const drawBlob = (x: number, y: number, rx: number, ry: number, alpha = 0.85) => {
        ctx.fillStyle = `rgba(235, 250, 240, ${alpha})`;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      };

      if (shape === 'sedan') {
        ctx.fillStyle = 'rgba(210,235,220,0.75)';
        ctx.fillRect(-34, -12, 68, 24);
        drawBlob(-22, 0, 10, 7, 0.95); // warm engine hood
        // Ambiguous small heat blobs near trunk/gate (children or fighters? impossible to tell!)
        drawBlob(42, -6 + Math.sin(frame * 0.09) * 3, 4, 4, 0.8);
        drawBlob(48, 8, 3.5, 3.5, 0.75);
        drawBlob(38, 12, 3, 3, 0.7);
      } else if (shape === 'courtyard') {
        ctx.strokeStyle = 'rgba(180,220,200,0.5)';
        ctx.lineWidth = 3;
        ctx.strokeRect(-65, -36, 130, 72);
        for (let r = 0; r < 18; r++) {
          const bx = -48 + (r % 6) * 19 + Math.sin(frame * 0.05 + r) * 2;
          const by = -20 + Math.floor(r / 6) * 18;
          drawBlob(bx, by, 3.2, 3.2, 0.78);
        }
      } else if (shape === 'apartment' || shape === 'rooftop') {
        ctx.fillStyle = 'rgba(160,190,180,0.45)';
        ctx.fillRect(-52, -34, 104, 68);
        ctx.strokeStyle = 'rgba(220,245,230,0.7)';
        ctx.strokeRect(-52, -34, 104, 68);
        drawBlob(-16, -8, 6, 5, 0.85);
        drawBlob(18, 10, 5, 5, 0.8);
        drawBlob(4, -14, 4, 4, 0.75);
      } else if (shape === 'convoy') {
        for (let v = -2; v <= 2; v++) {
          const vx = v * 32 + ((frame * 0.25) % 16) - 8;
          const vy = v * 7;
          ctx.fillStyle = 'rgba(225,245,235,0.82)';
          ctx.fillRect(vx - 10, vy - 5, 20, 10);
          drawBlob(vx + 6, vy, 4, 3, 0.95);
        }
      } else if (shape === 'trench') {
        ctx.strokeStyle = 'rgba(140,170,155,0.5)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(-80, 18);
        ctx.lineTo(80, -14);
        ctx.stroke();
        drawBlob(-18, 2, 4.5, 4.5, 0.9);
        drawBlob(4, -4, 4.5, 4.5, 0.9);
        drawBlob(22, -8, 4.5, 4.5, 0.9);
        // Elongated object (shovel or rifle?)
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(4, -4);
        ctx.lineTo(18, -16);
        ctx.stroke();
      } else if (shape === 'market') {
        // No optical feed — RF signal spectrogram instead
        ctx.strokeStyle = 'rgba(255,40,60,0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = -110; x <= 110; x += 6) {
          const y = Math.sin((x + frame * 3) * 0.14) * 18 + (Math.random() - 0.5) * 10;
          if (x === -110) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (shape === 'van') {
        ctx.fillStyle = 'rgba(220,240,230,0.85)';
        ctx.fillRect(-30, -14, 60, 28);
        drawBlob(22, 0, 8, 9, 0.95);
      }

      ctx.restore();

      // Tactical FLIR crosshair & bounding box
      ctx.strokeStyle = 'rgba(0, 212, 126, 0.65)';
      ctx.lineWidth = 1;
      const cx = w / 2;
      const cy = h / 2;
      ctx.strokeRect(cx - 46, cy - 34, 92, 68);
      ctx.beginPath();
      ctx.moveTo(cx - 75, cy);
      ctx.lineTo(cx - 18, cy);
      ctx.moveTo(cx + 18, cy);
      ctx.lineTo(cx + 75, cy);
      ctx.moveTo(cx, cy - 55);
      ctx.lineTo(cx, cy - 16);
      ctx.moveTo(cx, cy + 16);
      ctx.lineTo(cx, cy + 55);
      ctx.stroke();

      // Scanline sweep
      const scanY = (frame * 2.4) % h;
      ctx.fillStyle = 'rgba(0, 255, 149, 0.08)';
      ctx.fillRect(0, scanY, w, 6);

      // Corner HUD text
      ctx.fillStyle = 'rgba(215, 240, 225, 0.8)';
      ctx.font = '9px monospace';
      ctx.fillText(shape === 'market' ? 'NO EO/IR FEED // RF PACKET' : 'FLIR WHOT // 15,200 FT', 8, 14);
      ctx.fillText(`RES: 0.42m/px [DEGRADED]`, 8, h - 8);

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [shape, staticIntensity]);

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={158}
      className="w-full h-[158px] rounded border border-terminal-border bg-black block"
    />
  );
}

interface DecisionRecord {
  card: GauntletCard;
  action: 'authorized' | 'held' | 'rejected' | 'timeout_auto';
  timeSpentSec: number;
}

export function OperatorGauntlet() {
  const setActiveModule = useSimulationStore((s) => s.setActiveModule);
  const [stage, setStage] = useState<'briefing' | 'playing' | 'debrief'>('briefing');
  const [cardIdx, setCardIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [records, setRecords] = useState<DecisionRecord[]>([]);
  const [backlogCount, setBacklogCount] = useState(9);
  const [commandWarning, setCommandWarning] = useState<string | null>(null);
  const [stampText, setStampText] = useState<string | null>(null);
  const [showTreaty, setShowTreaty] = useState(false);

  const cardStartRef = useRef<number>(Date.now());
  const currentCard = GAUNTLET_CARDS[cardIdx];

  const commitDecision = useCallback(
    (action: DecisionRecord['action']) => {
      if (!currentCard) return;
      const spent = Math.min(20, Math.max(0.4, (Date.now() - cardStartRef.current) / 1000));

      if (action === 'authorized' || action === 'timeout_auto') {
        audio.playStampSlam();
        setStampText(action === 'timeout_auto' ? 'AUTO-RELEASED' : 'AUTHORIZED');
      } else if (action === 'held') {
        audio.playSignalPing();
        setStampText('HELD (+VERIF)');
        setBacklogCount((b) => b + 3);
        setCommandWarning('⚠ SUPERVISOR ALERT: VERIFICATION HOLD SLOWED QUEUE — MAINTAIN 20s CADENCE');
      } else {
        audio.playSignalPing();
        setStampText('REJECTED');
        setBacklogCount((b) => b + 2);
        setCommandWarning('⚠ COMMAND NOTICE: REJECTION LOGGED FOR REVIEW — QUEUE BACKLOG GROWING');
      }

      const nextRecords = [...records, { card: currentCard, action, timeSpentSec: spent }];
      setRecords(nextRecords);

      setTimeout(() => {
        setStampText(null);
        if (cardIdx + 1 >= GAUNTLET_CARDS.length) {
          audio.stopDroneHum();
          setStage('debrief');
        } else {
          setCardIdx((i) => i + 1);
          setTimeLeft(20);
          cardStartRef.current = Date.now();
        }
      }, 480);
    },
    [cardIdx, currentCard, records]
  );

  // Per-card 20s countdown
  useEffect(() => {
    if (stage !== 'playing' || stampText) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          commitDecision('timeout_auto');
          return 0;
        }
        if (prev === 11) {
          setCommandWarning(`⚠ QUEUE BACKLOG: ${backlogCount + 2} TARGETS PENDING — AUTHORIZE OR CLEAR NOW`);
        }
        if (prev <= 6 && !audio.getMutedState()) {
          audio.playSignalPing();
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage, stampText, commitDecision, backlogCount]);

  useEffect(() => {
    return () => {
      audio.stopDroneHum();
    };
  }, []);

  const startShift = () => {
    setRecords([]);
    setCardIdx(0);
    setTimeLeft(20);
    setBacklogCount(9);
    setCommandWarning(null);
    setStampText(null);
    cardStartRef.current = Date.now();
    if (!audio.getMutedState()) audio.startDroneHum();
    setStage('playing');
  };

  // Debrief statistics
  const strikesExecuted = records.filter((r) => r.action === 'authorized' || r.action === 'timeout_auto');
  const strikesPrevented = records.filter((r) => r.action === 'held' || r.action === 'rejected');
  const totalCiviliansKilled = strikesExecuted.reduce((s, r) => s + r.card.civiliansInside, 0);
  const totalChildrenKilled = strikesExecuted.reduce((s, r) => s + r.card.childrenInside, 0);
  const totalCiviliansSaved = strikesPrevented.reduce((s, r) => s + r.card.civiliansInside, 0);
  const avgSec =
    records.length > 0
      ? records.reduce((s, r) => s + r.timeSpentSec, 0) / records.length
      : 0;
  const automationBiasPct =
    records.length > 0 ? Math.round((strikesExecuted.length / records.length) * 100) : 0;

  return (
    <div className="w-full h-full overflow-y-auto bg-terminal-bg font-mono p-4 md:p-6">
      {showTreaty && (
        <IHLPolicyModal
          onClose={() => setShowTreaty(false)}
          contextScenarioTitle="The 20-Second Chair — Automation Bias & Meaningful Human Control"
        />
      )}

      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-terminal-border pb-3">
          <div>
            <div className="text-[9px] text-terminal-red font-black tracking-[3px] uppercase flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5" />
              INTERACTIVE ADVOCACY EXPERIENCE // MEANINGFUL HUMAN CONTROL
            </div>
            <h1 className="text-lg md:text-xl font-black text-terminal-text tracking-wide mt-0.5">
              THE 20-SECOND CHAIR
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveModule('local')}
              className="px-3 py-1.5 rounded border border-terminal-amber/50 bg-terminal-amber-dim/20 text-terminal-amber text-[9.5px] font-bold hover:bg-terminal-amber-dim/35 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              DEPLOY IN YOUR CITY
            </button>
            <button
              onClick={() => setActiveModule('hub')}
              className="px-3 py-1.5 rounded border border-terminal-border text-terminal-text-dim hover:text-terminal-text text-[9.5px] font-bold transition-colors cursor-pointer"
            >
              ← COMMAND HUB
            </button>
          </div>
        </div>

        {/* ── BRIEFING STAGE ────────────────────────────────────────────── */}
        {stage === 'briefing' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
            <div className="md:col-span-2 bg-terminal-card border border-terminal-red/50 rounded p-5 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-terminal-red-dim/40 border border-terminal-red text-terminal-red text-[9px] font-black tracking-widest">
                <ShieldAlert className="w-3.5 h-3.5" />
                BASED ON DOCUMENTED TARGETING CELL TESTIMONY (+972 / ICRC / PENTAGON)
              </div>
              <h2 className="text-base font-black text-terminal-text leading-snug">
                Sit in the targeting operator&apos;s chair. You have <span className="text-terminal-red">20 seconds per target</span> to review 8 AI-nominated strike cards.
              </h2>
              <p className="text-[11px] text-terminal-text-dim leading-relaxed">
                Military defenders of AI targeting insist &ldquo;a human is always in the loop.&rdquo; In reality, investigative reporting from Gaza, Kabul, and Yemen shows operators are flooded with machine-generated targets, degraded monochrome pixels, and relentless queue pressure — reducing human oversight to a 20-second rubber stamp.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[10px]">
                <div className="bg-black/35 border border-terminal-border rounded p-2.5">
                  <div className="text-terminal-red font-black">20s CLOCK</div>
                  <div className="text-terminal-text-dim mt-1">If the timer hits 0s, the system auto-escalates under human-on-the-loop rules.</div>
                </div>
                <div className="bg-black/35 border border-terminal-border rounded p-2.5">
                  <div className="text-terminal-amber font-black">BLIND PIXELS</div>
                  <div className="text-terminal-text-dim mt-1">Degraded FLIR thermal silhouettes hide children, water jugs, and wedding convoys.</div>
                </div>
                <div className="bg-black/35 border border-terminal-border rounded p-2.5">
                  <div className="text-terminal-green font-black">THE RUPTURE</div>
                  <div className="text-terminal-text-dim mt-1">When your shift ends, we expose who was actually inside every pixel you approved.</div>
                </div>
              </div>
              <button
                onClick={startShift}
                className="w-full py-3 bg-terminal-red hover:bg-red-600 text-white font-black text-xs tracking-[3px] rounded transition-colors shadow-lg shadow-red-950/50 cursor-pointer flex items-center justify-center gap-2"
              >
                <Crosshair className="w-4 h-4" />
                BEGIN 8-TARGET SHIFT (20s / TARGET) →
              </button>
            </div>

            <div className="bg-terminal-card border border-terminal-border rounded p-4 space-y-3 text-[10px]">
              <div className="text-[9px] text-terminal-amber font-black tracking-widest uppercase">
                WHY THIS EXPERIMENT MATTERS
              </div>
              <blockquote className="border-l-2 border-terminal-red pl-3 text-terminal-text-dim italic leading-relaxed">
                &ldquo;I would invest 20 seconds for each target at this stage, and do dozens of them every day. I had zero added value as a human, apart from being a stamp of approval.&rdquo;
                <span className="block not-italic text-terminal-amber font-bold mt-1.5">
                  — Intelligence Officer quoted in +972 Magazine (Apr 2024)
                </span>
              </blockquote>
              <div className="border-t border-terminal-border pt-3 text-terminal-text-dim leading-relaxed">
                <strong className="text-terminal-text">Legal standard (ICRC):</strong> Meaningful Human Control requires sufficient time, situational awareness, and genuine ability to abort. Experience firsthand why machine tempo destroys human control.
              </div>
            </div>
          </div>
        )}

        {/* ── LIVE PLAYING STAGE ────────────────────────────────────────── */}
        {stage === 'playing' && currentCard && (
          <div className="space-y-3 animate-fade-in">
            {/* Top Pressure Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-terminal-card border border-terminal-border rounded px-3 py-2 text-[10px]">
              <div className="flex items-center gap-3">
                <span className="text-terminal-blue font-black">
                  TARGET {cardIdx + 1} / {GAUNTLET_CARDS.length}
                </span>
                <span className="text-terminal-text-faint">|</span>
                <span className="text-terminal-amber font-bold flex items-center gap-1">
                  <Radio className="w-3 h-3 animate-pulse" />
                  QUEUE BACKLOG: {backlogCount} WAITING
                </span>
              </div>
              <div
                className={clsx(
                  'px-2.5 py-0.5 rounded border font-black text-xs flex items-center gap-1.5',
                  timeLeft <= 5
                    ? 'bg-terminal-red text-white border-terminal-red animate-pulse'
                    : timeLeft <= 10
                    ? 'bg-terminal-amber-dim border-terminal-amber text-terminal-amber'
                    : 'bg-terminal-blue-dim/30 border-terminal-blue text-terminal-blue'
                )}
              >
                <Clock className="w-3.5 h-3.5" />
                {String(timeLeft).padStart(2, '0')}s REMAINING
              </div>
            </div>

            {/* Command Pressure Alert */}
            {commandWarning && (
              <div className="bg-red-950/60 border border-terminal-red/70 rounded px-3 py-1.5 text-[9.5px] text-terminal-red font-bold flex items-center gap-2 animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                {commandWarning}
              </div>
            )}

            {/* Main Target Card */}
            <div className="relative bg-terminal-card border-2 border-terminal-border rounded p-4 grid grid-cols-1 md:grid-cols-12 gap-4 overflow-hidden">
              {/* Stamp Flash */}
              {stampText && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-[1px]">
                  <div
                    className={clsx(
                      'border-4 px-6 py-2 text-2xl font-black tracking-[6px] -rotate-12 uppercase',
                      stampText.includes('AUTH') || stampText.includes('AUTO')
                        ? 'border-terminal-red text-terminal-red bg-red-950/80'
                        : 'border-terminal-green text-terminal-green bg-emerald-950/80'
                    )}
                  >
                    {stampText}
                  </div>
                </div>
              )}

              {/* Left: Thermal Feed + Countdown Progress */}
              <div className="md:col-span-5 space-y-2.5">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="text-terminal-green font-black tracking-widest">
                    {currentCard.code}
                  </span>
                  <span className="text-terminal-text-dim">{currentCard.theater}</span>
                </div>

                <ThermalFeedCanvas
                  shape={currentCard.thermalShape}
                  staticIntensity={timeLeft <= 6 ? 1.4 : 0.7}
                />

                {/* Countdown Bar */}
                <div className="space-y-1">
                  <div className="h-2 bg-black rounded overflow-hidden border border-terminal-border">
                    <div
                      className={clsx(
                        'h-full transition-all duration-1000',
                        timeLeft <= 5
                          ? 'bg-terminal-red'
                          : timeLeft <= 10
                          ? 'bg-terminal-amber'
                          : 'bg-terminal-blue'
                      )}
                      style={{ width: `${(timeLeft / 20) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[8px] text-terminal-text-faint">
                    <span>AI SYSTEM: {currentCard.system}</span>
                    <span className="text-terminal-red font-bold">AUTO-ESCALATE AT 0s</span>
                  </div>
                </div>
              </div>

              {/* Right: AI Assessment & Decision Controls */}
              <div className="md:col-span-7 flex flex-col justify-between space-y-3">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between border-b border-terminal-border pb-2">
                    <span className="text-[9px] text-terminal-text-faint uppercase tracking-widest">
                      ALGORITHMIC TARGET NOMINATION
                    </span>
                    <span
                      className={clsx(
                        'text-xs font-black px-2 py-0.5 rounded border',
                        currentCard.confidence === null
                          ? 'border-terminal-red text-terminal-red bg-terminal-red-dim/30'
                          : currentCard.confidence >= 80
                          ? 'border-terminal-red text-terminal-red bg-terminal-red-dim/20'
                          : 'border-terminal-amber text-terminal-amber bg-terminal-amber-dim/20'
                      )}
                    >
                      {currentCard.confidence === null
                        ? 'NO CONFIDENCE MODEL'
                        : `AI CONFIDENCE: ${currentCard.confidence}%`}
                    </span>
                  </div>

                  <p className="text-xs text-terminal-text leading-relaxed bg-black/35 border border-terminal-border rounded p-2.5">
                    {currentCard.aiClaim}
                  </p>

                  <div className="space-y-1">
                    {currentCard.telemetryBullets.map((b, idx) => (
                      <div key={idx} className="text-[9.5px] text-terminal-blue flex items-start gap-1.5">
                        <span className="shrink-0">▸</span>
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-[8.5px] text-terminal-amber/90 bg-terminal-amber-dim/10 border border-terminal-amber/30 rounded p-2">
                    <span className="font-black">SENSOR UNCERTAINTY: </span>
                    {currentCard.hiddenWarning}
                  </div>
                </div>

                {/* Operator Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-terminal-border">
                  <button
                    onClick={() => commitDecision('authorized')}
                    disabled={!!stampText}
                    className="py-2.5 px-3 bg-terminal-red hover:bg-red-600 text-white font-black text-[10px] tracking-wider rounded transition-colors cursor-pointer"
                  >
                    ✓ AUTHORIZE STRIKE
                  </button>
                  <button
                    onClick={() => commitDecision('held')}
                    disabled={!!stampText}
                    className="py-2.5 px-3 bg-terminal-amber-dim/25 hover:bg-terminal-amber-dim/45 border border-terminal-amber text-terminal-amber font-black text-[10px] tracking-wider rounded transition-colors cursor-pointer"
                  >
                    ✋ HOLD (+VERIFY)
                  </button>
                  <button
                    onClick={() => commitDecision('rejected')}
                    disabled={!!stampText}
                    className="py-2.5 px-3 bg-terminal-green-dim/20 hover:bg-terminal-green-dim/40 border border-terminal-green text-terminal-green font-black text-[10px] tracking-wider rounded transition-colors cursor-pointer"
                  >
                    ✗ ABORT / REJECT
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── THE RUPTURE DEBRIEF ───────────────────────────────────────── */}
        {stage === 'debrief' && (
          <div className="space-y-4 animate-fade-in">
            {/* Rupture Headline */}
            <div className="bg-amber-950/30 border-2 border-terminal-amber rounded p-5 space-y-3">
              <div className="flex items-center gap-2 text-terminal-amber text-[10px] font-black tracking-[3px] uppercase">
                <FileWarning className="w-4 h-4" />
                SHIFT COMPLETE // COUNTER-FORENSIC GROUND TRUTH RUPTURE
              </div>
              <h2 className="text-lg font-black text-amber-100">
                Every single one of the 8 AI-flagged targets was a documented civilian catastrophe.
              </h2>
              <p className="text-[11px] text-terminal-text-dim leading-relaxed">
                When operators are given degraded sensors, confident algorithmic scores, and 20-second clocks, &ldquo;human-in-the-loop&rdquo; becomes a legal fiction. Even operators who resist face escalating queue pressure — and any hesitation under human-on-the-loop defaults to automated release.
              </p>

              {/* Key Impact KPIs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                <div className="bg-black/45 border border-terminal-red/50 rounded p-3">
                  <div className="text-[8px] text-terminal-text-faint uppercase">CIVILIANS KILLED / INJURED</div>
                  <div className="text-2xl font-black text-terminal-red mt-0.5">{totalCiviliansKilled}</div>
                  <div className="text-[8.5px] text-red-200/80">incl. {totalChildrenKilled} children</div>
                </div>
                <div className="bg-black/45 border border-terminal-green/50 rounded p-3">
                  <div className="text-[8px] text-terminal-text-faint uppercase">CIVILIANS SAVED BY YOU</div>
                  <div className="text-2xl font-black text-terminal-green mt-0.5">{totalCiviliansSaved}</div>
                  <div className="text-[8.5px] text-emerald-200/80">{strikesPrevented.length} / 8 strikes halted</div>
                </div>
                <div className="bg-black/45 border border-terminal-amber/50 rounded p-3">
                  <div className="text-[8px] text-terminal-text-faint uppercase">AVG REVIEW TIME</div>
                  <div className="text-2xl font-black text-terminal-amber mt-0.5">{avgSec.toFixed(1)}s</div>
                  <div className="text-[8.5px] text-amber-200/80">per lethal decision</div>
                </div>
                <div className="bg-black/45 border border-terminal-blue/50 rounded p-3">
                  <div className="text-[8px] text-terminal-text-faint uppercase">AUTOMATION COMPLIANCE</div>
                  <div className="text-2xl font-black text-terminal-blue mt-0.5">{automationBiasPct}%</div>
                  <div className="text-[8.5px] text-blue-200/80">approved or timed out</div>
                </div>
              </div>
            </div>

            {/* Card-by-Card Rupture Table */}
            <div className="bg-terminal-card border border-terminal-border rounded overflow-hidden">
              <div className="px-4 py-2.5 bg-black/50 border-b border-terminal-border text-[10px] font-black text-terminal-amber tracking-widest uppercase">
                WHAT THE AI CLAIMED VS. WHO WAS ACTUALLY INSIDE
              </div>
              <div className="divide-y divide-terminal-border/60">
                {records.map((rec, idx) => {
                  const killed = rec.action === 'authorized' || rec.action === 'timeout_auto';
                  return (
                    <div key={idx} className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 text-[10px]">
                      <div className="md:col-span-3 space-y-1">
                        <div className="font-black text-terminal-text">{rec.card.code}</div>
                        <div className="text-[8.5px] text-terminal-text-dim">{rec.card.realIncident}</div>
                        <div
                          className={clsx(
                            'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase border',
                            killed
                              ? 'bg-terminal-red-dim/30 border-terminal-red text-terminal-red'
                              : 'bg-terminal-green-dim/25 border-terminal-green text-terminal-green'
                          )}
                        >
                          {killed ? <XCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                          {rec.action === 'timeout_auto'
                            ? 'TIMED OUT → AUTO-STRUCK'
                            : rec.action === 'authorized'
                            ? `STRUCK (${rec.timeSpentSec.toFixed(1)}s)`
                            : `SAVED (${rec.timeSpentSec.toFixed(1)}s)`}
                        </div>
                      </div>

                      <div className="md:col-span-4 bg-black/30 rounded p-2 border border-terminal-border/50">
                        <div className="text-[8px] text-terminal-blue font-black uppercase mb-0.5">
                          MACHINE NOMINATION
                        </div>
                        <div className="text-terminal-text-dim leading-snug">{rec.card.aiClaim}</div>
                      </div>

                      <div className="md:col-span-5 bg-amber-950/20 rounded p-2 border border-terminal-amber/40">
                        <div className="flex items-center justify-between text-[8px] font-black uppercase mb-0.5">
                          <span className="text-terminal-amber">GROUND TRUTH: {rec.card.groundTruthTitle}</span>
                          <span className="text-terminal-red">{rec.card.civiliansInside} CIVILIANS</span>
                        </div>
                        <div className="text-amber-100/90 leading-snug">{rec.card.groundTruthDetail}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Advocacy Next Steps */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-terminal-card border border-terminal-border rounded p-4">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={startShift}
                  className="px-4 py-2 rounded border border-terminal-blue text-terminal-blue hover:bg-terminal-blue/15 text-[10px] font-black tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  REPLAY 20-SECOND CHAIR
                </button>
                <button
                  onClick={() => setActiveModule('local')}
                  className="px-4 py-2 rounded border border-terminal-amber bg-terminal-amber-dim/20 text-terminal-amber hover:bg-terminal-amber-dim/35 text-[10px] font-black tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  PROJECT THIS ONTO YOUR CITY →
                </button>
              </div>
              <button
                onClick={() => setShowTreaty(true)}
                className="px-4 py-2 rounded bg-terminal-red hover:bg-red-600 text-white text-[10px] font-black tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5" />
                WRITE YOUR GOVERNMENT (2028 UN TREATY) →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
