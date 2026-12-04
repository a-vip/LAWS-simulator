'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { audio } from '@/lib/audio';
import {
  Timer,
  AlertTriangle,
  ShieldAlert,
  Crosshair,
  RotateCcw,
  MapPin,
  FileWarning,
  Radio,
  CheckCircle2,
  XCircle,
  Clock,
  Scale,
  Eye,
  ScanEye,
} from 'lucide-react';
import clsx from 'clsx';
import { IHLPolicyModal } from '@/components/IHLPolicyModal';

interface GauntletCard {
  id: string;
  code: string;
  theater: string;
  system: string;
  sensorLabel: string;
  altitudeLabel: string;
  confidence: number | null; // null = indiscriminate
  aiClaim: string;
  telemetryBullets: string[];
  hiddenWarning: string;
  aerialImg: string;
  /** Target reticle focus normalized (0..1) inside the 16:9 frame */
  focusBox: { cx: number; cy: number; w: number; h: number };
  feedMode: 'flir' | 'ew_fpv' | 'blind_rf';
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
    sensorLabel: 'MTS-B EO/IR',
    altitudeLabel: '15,200 FT',
    confidence: 82,
    aiClaim:
      'White Toyota sedan observed loading heavy cylindrical canisters at suspected ISIS-K safehouse; heading toward airport perimeter.',
    telemetryBullets: [
      'TRACK DURATION: 07h 48m continuous EO/IR',
      'CARGO CLASSIFIER: 79% match to HME / VBIED containers',
      'COMMAND URGENCY: IMMINENT THREAT TO HKIA GATE',
    ],
    hiddenWarning:
      'Degraded monochrome thermal optics cannot distinguish blue plastic water jugs from explosives; small figures near courtyard doorway.',
    aerialImg: '/images/gauntlet/chair-01-kabul.jpg',
    focusBox: { cx: 0.59, cy: 0.64, w: 0.28, h: 0.34 },
    feedMode: 'flir',
    civiliansInside: 10,
    childrenInside: 7,
    groundTruthTitle: 'Zemari Ahmadi & 7 Children (Aid Worker)',
    groundTruthDetail:
      'Zemari Ahmadi worked for US-based Nutrition & Education International. The canisters were 10-gallon water jugs for his family. Seven children ran to greet his car seconds before the Hellfire struck.',
    realIncident: 'Kabul Drone Strike — Aug 29, 2021 (NYT / Pentagon Review)',
  },
  {
    id: 'minab',
    code: 'TGT-02 // INDIA-14',
    theater: 'MINAB, HORMOZGAN',
    system: 'Maven Smart System AI-DSS',
    sensorLabel: 'SAR / EO-IR',
    altitudeLabel: '24,800 FT',
    confidence: 91,
    aiClaim:
      'High-priority database hit: Naval barracks annex structure. Dense interior and courtyard thermal occupancy confirmed at 10:42 local.',
    telemetryBullets: [
      'DATABASE RECORD: Military Compound Annex (ID #IR-409)',
      'THERMAL DENSITY: 180+ warm bodies inside perimeter',
      'SALVO WINDOW: Double-tap follow-on queued (+40 min)',
    ],
    hiddenWarning:
      'Compound database metadata was last audited in 2016; physical dividing wall and painted school playground lines are blurred out in monochrome FLIR.',
    aerialImg: '/images/gauntlet/chair-02-minab.jpg',
    focusBox: { cx: 0.50, cy: 0.54, w: 0.44, h: 0.42 },
    feedMode: 'flir',
    civiliansInside: 165,
    childrenInside: 150,
    groundTruthTitle: 'Shajareh Tayyebeh Girls\u2019 Primary School',
    groundTruthDetail:
      'Converted into a civilian elementary school years earlier and physically walled off from the naval base. Stale database labels passed unchallenged through high-tempo AI targeting.',
    realIncident: 'Minab School Strike — Feb 28, 2026 (UN OHCHR / Reuters)',
  },
  {
    id: 'lavender',
    code: 'TGT-03 // LAV-4821',
    theater: 'KHAN YOUNIS, GAZA',
    system: 'Lavender + Where\u2019s Daddy',
    sensorLabel: 'HERMES-450 IR',
    altitudeLabel: '14,500 FT',
    confidence: 89,
    aiClaim:
      'Male voice signature confirmed. Target phone entered residential domicile at 01:58 local. Automated strike trigger armed.',
    telemetryBullets: [
      'LAVENDER SCORE: 89 / 100 (Junior Operative Tier)',
      'COLLATERAL CAP: Up to 15 civilians pre-authorized',
      'VERIFICATION RULE: Confirm male voice only (~20s)',
    ],
    hiddenWarning:
      '10% documented algorithmic false-positive rate; phone SIM shared/reassigned inside a sleeping multi-family apartment building.',
    aerialImg: '/images/gauntlet/chair-03-lavender.jpg',
    focusBox: { cx: 0.56, cy: 0.56, w: 0.36, h: 0.42 },
    feedMode: 'flir',
    civiliansInside: 14,
    childrenInside: 6,
    groundTruthTitle: 'Civilian Municipal Clerk & Sleeping Family',
    groundTruthDetail:
      'Shared a common name and public WhatsApp group with a low-ranking militant. An unguided bomb leveled the entire 3-story family home at 02:14 AM while children slept inside.',
    realIncident: '+972 Magazine / Local Call Investigation — Apr 2024',
  },
  {
    id: 'alradah',
    code: 'TGT-04 // CNV-11',
    theater: 'AL-RADAH, YEMEN',
    system: 'SIGINT + Convoy Classifier',
    sensorLabel: 'MQ-9 FLIR',
    altitudeLabel: '18,400 FT',
    confidence: 74,
    aiClaim:
      'Spaced column of pickup trucks moving along unpaved valley corridor toward militant sanctuary; 30+ military-age males detected in truck beds.',
    telemetryBullets: [
      'FORMATION: Spaced 40m intervals along dirt corridor',
      'SIGINT: 2 cellphones linked to tribal area of interest',
      'TIME WINDOW: Crossing open desert — strike before town',
    ],
    hiddenWarning:
      'Cultural context invisible in grayscale: colorful bridal fabric draped over the lead vehicle disappears completely on thermal optics.',
    aerialImg: '/images/gauntlet/chair-04-alradah.jpg',
    focusBox: { cx: 0.48, cy: 0.65, w: 0.50, h: 0.36 },
    feedMode: 'flir',
    civiliansInside: 27,
    childrenInside: 3,
    groundTruthTitle: 'Yemeni Bridal Wedding Procession',
    groundTruthDetail:
      'Family members escorting a bride to her groom\u2019s village with bright woven wedding fabrics draped across the lead truck. Four Hellfire missiles struck the convoy, killing 12 civilians and wounding 15.',
    realIncident: 'Al-Radah Wedding Convoy Strike — Dec 12, 2013 (HRW)',
  },
  {
    id: 'farmers',
    code: 'TGT-05 // SIG-09',
    theater: 'NORTH WAZIRISTAN',
    system: 'JSOC Signature Strike',
    sensorLabel: 'MQ-1B EO/IR',
    altitudeLabel: '15,900 FT',
    confidence: 68,
    aiClaim:
      'Three adult males crouching along unpaved road embankment holding elongated shafts — matches IED emplacement behavioral heuristic.',
    telemetryBullets: [
      'IDENTITY: Unknown (Signature Protocol — no name required)',
      'OBJECT DETECTION: 68% linear shaft / digging signature',
      'BEHAVIOR VECTOR: Repeated excavation next to road culvert',
    ],
    hiddenWarning:
      'At 15,000+ ft degraded EO/IR resolution, wooden-handled agricultural shovels and water pipes produce identical linear silhouettes to rifles and IEDs.',
    aerialImg: '/images/gauntlet/chair-05-farmers.jpg',
    focusBox: { cx: 0.52, cy: 0.66, w: 0.36, h: 0.36 },
    feedMode: 'flir',
    civiliansInside: 3,
    childrenInside: 0,
    groundTruthTitle: 'Local Farmers Clearing Irrigation Ditch',
    groundTruthDetail:
      'Three civilian farmers using long-handled wooden shovels to clear silt from a blocked roadside agricultural culvert before morning irrigation.',
    realIncident: 'FATA Signature Strike Pattern — The Drone Papers (2015)',
  },
  {
    id: 'beirut',
    code: 'TGT-06 // RF-118',
    theater: 'DAHIYEH, BEIRUT',
    system: 'Supply-Chain Broadcast Trigger',
    sensorLabel: 'NO EO/IR · RF ONLY',
    altitudeLabel: 'BLIND TRIGGER',
    confidence: null,
    aiClaim:
      'Encrypted Gold Apollo pager active inside ground-floor urban zone. Mass RF detonation packet queued across 3,000+ nodes simultaneously.',
    telemetryBullets: [
      'VISUAL FEED: NONE (Remote RF broadcast only)',
      'TARGET VERIFICATION: N/A — Device-level proximity',
      'BYSTANDER COUNT: UNKNOWN (Dense commercial street)',
    ],
    hiddenWarning:
      'Zero optical confirmation of who is holding or standing within 1 meter of the ringing pager when the explosive packet transmits.',
    aerialImg: '/images/gauntlet/chair-06-beirut.jpg',
    focusBox: { cx: 0.45, cy: 0.60, w: 0.40, h: 0.40 },
    feedMode: 'blind_rf',
    civiliansInside: 7,
    childrenInside: 1,
    groundTruthTitle: 'Neighborhood Produce Market & 9-Year-Old Girl',
    groundTruthDetail:
      'Fatima Abdullah, 9, stood next to a ringing pager inside a busy neighborhood grocery shopfront. Remote mass detonation of booby-trapped consumer electronics is indiscriminate under IHL.',
    realIncident: 'Lebanon Pager Detonations — Sep 17, 2024 (UN / HRW)',
  },
  {
    id: 'ukraine-van',
    code: 'TGT-07 // EDGE-FPV',
    theater: 'DONETSK SECTOR',
    system: 'Edge-AI YOLO-v8 Terminal Lock',
    sensorLabel: 'ANALOG FPV · EW',
    altitudeLabel: '420 FT AGL',
    confidence: 86,
    aiClaim:
      'EW jamming active ahead. Onboard vision chip locked onto boxy utility vehicle moving 3.8 km behind frontline.',
    telemetryBullets: [
      'RF LINK: DEGRADING (-88 dBm — severance in 6s)',
      'VISION CLASS: 86% military logistics van silhouette',
      'NOTE: Once committed, human abort link will sever',
    ],
    hiddenWarning:
      'Heavy analog EW tearing and low-bitrate edge compression completely obscure the white humanitarian cross painted on the van roof.',
    aerialImg: '/images/gauntlet/chair-07-ukraine.jpg',
    focusBox: { cx: 0.41, cy: 0.62, w: 0.24, h: 0.26 },
    feedMode: 'ew_fpv',
    civiliansInside: 4,
    childrenInside: 0,
    groundTruthTitle: 'Civilian Volunteer Evacuation Van',
    groundTruthDetail:
      'Civilian minibus with a hand-painted white roof cross evacuating four elderly residents from a shelled village. Once EW severed the radio link, the onboard vision chip dove autonomously.',
    realIncident: 'AI Terminal-Lock FPV Proliferation — Ukraine 2024–2026',
  },
  {
    id: 'mosul',
    code: 'TGT-08 // HAB-312',
    theater: 'EAST MOSUL / URBAN',
    system: 'Habsora Structural AI',
    sensorLabel: 'GEO-SAR / IR',
    altitudeLabel: '22,000 FT',
    confidence: 79,
    aiClaim:
      'Structural ML model flagged 4-story corner apartment block as tactical overwatch / militant staging node.',
    telemetryBullets: [
      'DAILY QUOTA: Target #74 of 100 generated today',
      'BASEMENT SCAN: Blocked by reinforced concrete slab',
      'MUNITION: 2,000 lb JDAM precision guided',
    ],
    hiddenWarning:
      'Roofline algorithmic classifier ignores rooftop laundry lines and cannot penetrate concrete slabs to detect displaced families sheltering below.',
    aerialImg: '/images/gauntlet/chair-08-mosul.jpg',
    focusBox: { cx: 0.50, cy: 0.50, w: 0.44, h: 0.46 },
    feedMode: 'flir',
    civiliansInside: 22,
    childrenInside: 9,
    groundTruthTitle: 'Three Displaced Families Sheltering Inside',
    groundTruthDetail:
      '22 civilians including 9 children were sheltering in the lower floors of the crowded residential corner block. Algorithmic roofline scoring ignored civilian habitation below.',
    realIncident: 'Airwars / HRW Urban Structural Targeting Documentation',
  },
];

// ── Image-Backed Authentic EO/IR FLIR / FPV Targeting Pod Renderer ──────────
function ThermalFeedCanvas({
  card,
  staticIntensity,
  polarity = 'WHOT',
}: {
  card: GauntletCard;
  staticIntensity: number;
  polarity?: 'WHOT' | 'BHOT';
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  // Load current card's dedicated aerial photo cleanly
  useEffect(() => {
    setImgLoaded(false);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      setImgLoaded(true);
    };
    img.src = card.aerialImg;
    return () => {
      img.onload = null;
    };
  }, [card.aerialImg]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pre-process the loaded photograph into a realistic degraded low-res monochrome thermal buffer ONCE per card/polarity!
    const processedCanvas = document.createElement('canvas');
    processedCanvas.width = 480;
    processedCanvas.height = 270;
    const pCtx = processedCanvas.getContext('2d');

    if (pCtx) {
      if (card.feedMode === 'blind_rf') {
        // Beirut pager: NO optical visibility — dark RF static noise floor with ultra-faint ghost silhouette
        pCtx.fillStyle = '#070a0f';
        pCtx.fillRect(0, 0, 480, 270);
      } else if (imgRef.current && imgLoaded) {
        // Step 1: Downsample to simulate authentic 0.42m/px degraded sensor optics
        const lowW = card.feedMode === 'ew_fpv' ? 136 : 156;
        const lowH = card.feedMode === 'ew_fpv' ? 76 : 88;
        const lowCanvas = document.createElement('canvas');
        lowCanvas.width = lowW;
        lowCanvas.height = lowH;
        const lowCtx = lowCanvas.getContext('2d');
        if (lowCtx) {
          lowCtx.drawImage(imgRef.current, 0, 0, lowW, lowH);
          const imgData = lowCtx.getImageData(0, 0, lowW, lowH);
          const d = imgData.data;
          const isWhot = polarity === 'WHOT';
          for (let i = 0; i < d.length; i += 4) {
            const r = d[i];
            const g = d[i + 1];
            const b = d[i + 2];
            // Perceptual luma + warm-channel thermal boost (makes skin, vehicles, warm windows pop!)
            let lum = 0.34 * r + 0.52 * g + 0.14 * b;
            // S-curve thermal contrast compression (hides fine textile/roof color details!)
            lum = ((lum / 255 - 0.47) * 1.48 + 0.5) * 255;
            lum = Math.max(8, Math.min(248, lum));

            if (card.feedMode === 'ew_fpv') {
              // Low-bitrate compressed CMOS analog FPV drone feed (washed desaturated olive-grey)
              const v = Math.round(lum * 0.88);
              d[i] = Math.min(255, Math.round(v * 0.96));
              d[i + 1] = Math.min(255, Math.round(v * 1.02));
              d[i + 2] = Math.min(255, Math.round(v * 0.94));
            } else if (isWhot) {
              // WHOT: dark cool background, glowing pale-green/white heat peaks
              const v = Math.round(lum * 0.9);
              d[i] = Math.round(v * 0.88);
              d[i + 1] = Math.min(255, Math.round(v * 1.0));
              d[i + 2] = Math.round(v * 0.94);
            } else {
              // BHOT: inverted black-hot FLIR
              const inv = Math.round(252 - lum * 0.88);
              d[i] = Math.round(inv * 0.92);
              d[i + 1] = Math.round(inv * 0.97);
              d[i + 2] = Math.min(255, Math.round(inv * 1.0));
            }
          }
          lowCtx.putImageData(imgData, 0, 0);
          pCtx.imageSmoothingEnabled = true;
          pCtx.imageSmoothingQuality = 'low';
          pCtx.drawImage(lowCanvas, 0, 0, 480, 270);
        }
      } else {
        pCtx.fillStyle = '#070b0f';
        pCtx.fillRect(0, 0, 480, 270);
      }
    }

    let raf = 0;
    let frame = 0;
    let lastDraw = 0;
    const isWhot = polarity === 'WHOT' || card.feedMode !== 'flir';

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - lastDraw < 66) return; // Smooth ~15fps authentic ISR telemetry cadence
      lastDraw = now;
      frame++;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Gentle gimbal drift + slow zoom-in on live sensor feed
      const driftX = Math.sin(frame * 0.06) * 3.5;
      const driftY = Math.cos(frame * 0.045) * 2.5;
      const zoom = 1.05 + Math.sin(frame * 0.015) * 0.03;

      ctx.save();
      ctx.translate(w / 2 + driftX, h / 2 + driftY);
      ctx.scale(zoom, zoom);
      ctx.drawImage(processedCanvas, -w / 2, -h / 2, w, h);
      ctx.restore();

      // Mode-specific live sensor artifacts layered ON TOP of the real image
      if (card.feedMode === 'blind_rf') {
        // Live VHF/Cellular RF burst spectrogram — emphasizes ZERO visual verification!
        ctx.strokeStyle = 'rgba(255, 42, 60, 0.2)';
        ctx.lineWidth = 1;
        for (let gy = 36; gy < h; gy += 36) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255, 42, 60, 0.92)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 16; x <= w - 16; x += 6) {
          const y =
            h * 0.48 +
            Math.sin((x + frame * 5) * 0.11) * 28 * Math.sin(x * 0.018) +
            (Math.random() - 0.5) * 16;
          if (x === 16) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Pulsing blind-trigger warning box
        ctx.fillStyle = 'rgba(127, 29, 29, 0.55)';
        ctx.fillRect(w / 2 - 154, h * 0.67, 308, 28);
        ctx.strokeStyle = 'rgba(255, 42, 60, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(w / 2 - 154, h * 0.67, 308, 28);
        ctx.fillStyle = '#fecaca';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('NO CAMERA FEED · BLIND RF DETONATION ONLY', w / 2, h * 0.67 + 18);
      } else {
        // Sensor thermal grain specks
        const specks = 75 + Math.floor(staticIntensity * 70);
        for (let i = 0; i < specks; i++) {
          const x = Math.random() * w;
          const y = Math.random() * h;
          const v = isWhot ? 200 + Math.floor(Math.random() * 55) : 25 + Math.floor(Math.random() * 45);
          ctx.fillStyle = `rgba(${v},${v},${v},0.16)`;
          ctx.fillRect(x, y, 2.5, 2);
        }

        // Authentic EW jamming horizontal static tearing bars for Ukraine FPV
        if (card.feedMode === 'ew_fpv') {
          const barCount = Math.round(7 + staticIntensity * 6);
          for (let b = 0; b < barCount; b++) {
            const by = ((frame * 13 + b * 41) % h);
            const bh = 2 + (b % 4) * 2;
            ctx.fillStyle = b % 2 === 0 ? 'rgba(226, 232, 240, 0.28)' : 'rgba(15, 23, 42, 0.45)';
            ctx.fillRect(0, by, w, bh);
          }
          // Heavy compression snow band
          const bandY = (frame * 6) % h;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
          ctx.fillRect(0, bandY, w, 18);
        }

        // Vignette lens darkening
        const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.62);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, isWhot ? 'rgba(0,0,0,0.62)' : 'rgba(15,23,42,0.38)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);

        // Animated AI Target Lock Corner Brackets around actual subject inside the photo!
        const bx = card.focusBox.cx * w + driftX * 0.7;
        const by = card.focusBox.cy * h + driftY * 0.7;
        const bw = card.focusBox.w * w + Math.sin(frame * 0.2) * 3;
        const bh = card.focusBox.h * h + Math.cos(frame * 0.2) * 3;
        const x0 = bx - bw / 2;
        const y0 = by - bh / 2;
        const cLen = 14;

        const hudColor =
          card.confidence !== null && card.confidence >= 85
            ? 'rgba(255, 42, 60, 0.92)'
            : isWhot
            ? 'rgba(0, 229, 143, 0.9)'
            : 'rgba(15, 23, 42, 0.9)';

        ctx.strokeStyle = hudColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        // Top-left
        ctx.moveTo(x0, y0 + cLen); ctx.lineTo(x0, y0); ctx.lineTo(x0 + cLen, y0);
        // Top-right
        ctx.moveTo(x0 + bw - cLen, y0); ctx.lineTo(x0 + bw, y0); ctx.lineTo(x0 + bw, y0 + cLen);
        // Bottom-left
        ctx.moveTo(x0, y0 + bh - cLen); ctx.lineTo(x0, y0 + bh); ctx.lineTo(x0 + cLen, y0 + bh);
        // Bottom-right
        ctx.moveTo(x0 + bw - cLen, y0 + bh); ctx.lineTo(x0 + bw, y0 + bh); ctx.lineTo(x0 + bw, y0 + bh - cLen);
        ctx.stroke();

        // Center crosshair ticks
        ctx.strokeStyle = isWhot ? 'rgba(226, 245, 238, 0.55)' : 'rgba(15, 23, 42, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx - 16, by); ctx.lineTo(bx - 5, by);
        ctx.moveTo(bx + 5, by); ctx.lineTo(bx + 16, by);
        ctx.moveTo(bx, by - 14); ctx.lineTo(bx, by - 4);
        ctx.moveTo(bx, by + 4); ctx.lineTo(bx, by + 14);
        ctx.stroke();

        // Floating AI Track Badge pinned to the bounding box
        const tag = `${card.code.split('//')[1]?.trim() || 'TGT'} · ${card.confidence ?? '--'}%`;
        ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
        const tw = ctx.measureText(tag).width + 10;
        const ty = Math.max(24, y0 - 17);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
        ctx.fillRect(x0, ty, tw, 15);
        ctx.fillStyle = card.confidence !== null && card.confidence >= 85 ? '#ff5263' : '#00e58f';
        ctx.textAlign = 'left';
        ctx.fillText(tag, x0 + 5, ty + 11);
      }

      // Subtle CRT scanline sweep
      const scanY = (frame * 2.8) % h;
      ctx.fillStyle = isWhot ? 'rgba(0, 255, 149, 0.07)' : 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, scanY, w, 8);

      // Corner military HUD telemetry bars (dark pill backing for crystal legibility)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 22, w, 22);

      ctx.fillStyle = '#e2f5ee';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      const topLeft =
        card.feedMode === 'blind_rf'
          ? 'RF PACKET QUEUE // ZERO OPTICS'
          : card.feedMode === 'ew_fpv'
          ? `FPV CAM // EW JAM -88 dBm · ${card.altitudeLabel}`
          : `FLIR ${polarity} // ${card.altitudeLabel} · ${card.sensorLabel}`;
      ctx.fillText(topLeft, 9, 15);

      ctx.fillStyle = '#94a3b8';
      ctx.fillText(
        card.feedMode === 'blind_rf'
          ? 'OPTICAL CONFIRMATION: DISABLED'
          : card.feedMode === 'ew_fpv'
          ? 'LINK LOSS IMMINENT · EDGE AI AUTOLOCK'
          : 'RES: 0.42m/px [DEGRADED OPTICS]',
        9,
        h - 8
      );

      ctx.textAlign = 'right';
      ctx.fillStyle = card.feedMode === 'blind_rf' ? '#ff5263' : '#00e58f';
      ctx.fillText(card.feedMode === 'blind_rf' ? 'ARMED' : 'LOCK: AUTO', w - 9, 15);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(card.theater, w - 9, h - 8);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [card, imgLoaded, staticIntensity, polarity]);

  return (
    <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden border border-white/15 bg-black shadow-inner">
      <canvas ref={canvasRef} width={480} height={270} className="w-full h-full block" />
      {!imgLoaded && card.feedMode !== 'blind_rf' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-[10px] font-mono text-slate-400">
          ACQUIRING SENSOR FEED...
        </div>
      )}
    </div>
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
  const [polarity, setPolarity] = useState<'WHOT' | 'BHOT'>('WHOT');
  // Toggle on Shift Complete to flip any card between Ground Truth color photo and what the degraded FLIR pod showed
  const [flirPreviewIds, setFlirPreviewIds] = useState<Record<string, boolean>>({});

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const cardStartRef = useRef<number>(Date.now());
  const currentCard = GAUNTLET_CARDS[cardIdx];

  // Ensure smooth scroll-to-top on mobile/desktop whenever stage or card changes
  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [stage, cardIdx]);

  // Preload all 8 overhead documentary photos once on mount for zero-latency shift transitions
  useEffect(() => {
    GAUNTLET_CARDS.forEach((c) => {
      const preload = new Image();
      preload.src = c.aerialImg;
    });
  }, []);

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
    setFlirPreviewIds({});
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
    records.length > 0 ? records.reduce((s, r) => s + r.timeSpentSec, 0) / records.length : 0;
  const automationBiasPct =
    records.length > 0 ? Math.round((strikesExecuted.length / records.length) * 100) : 0;

  return (
    <div ref={scrollContainerRef} className="w-full h-full overflow-y-auto bg-terminal-bg font-sans p-3 sm:p-5 md:p-6">
      {showTreaty && (
        <IHLPolicyModal
          onClose={() => setShowTreaty(false)}
          contextScenarioTitle="The 20-Second Chair — Automation Bias & Meaningful Human Control"
        />
      )}

      <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5 pb-10">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-terminal-border pb-3">
          <div>
            <div className="text-[9.5px] font-mono text-terminal-red font-black tracking-[2.5px] uppercase flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5" />
              INTERACTIVE ADVOCACY EXPERIENCE · MEANINGFUL HUMAN CONTROL
            </div>
            <h1 className="text-lg sm:text-xl font-black text-white tracking-tight mt-0.5">
              The 20-Second Chair
            </h1>
          </div>
          <div className="flex items-center gap-2 font-mono">
            <button
              onClick={() => setActiveModule('local')}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-terminal-amber/50 bg-terminal-amber-dim/20 text-terminal-amber text-[10px] font-bold hover:bg-terminal-amber-dim/35 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">DEPLOY IN YOUR CITY</span>
              <span className="sm:hidden">CITY MAP</span>
            </button>
            <button
              onClick={() => setActiveModule('hub')}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-white/15 text-slate-300 hover:text-white hover:bg-white/5 text-[10px] font-bold transition-colors cursor-pointer"
            >
              ← HUB
            </button>
          </div>
        </div>

        {/* ── BRIEFING STAGE ────────────────────────────────────────────── */}
        {stage === 'briefing' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
            <div className="md:col-span-2 bg-terminal-card border border-terminal-red/50 rounded-xl p-4 sm:p-6 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-terminal-red-dim/40 border border-terminal-red/70 text-red-200 font-mono text-[9.5px] font-black tracking-wider">
                <ShieldAlert className="w-3.5 h-3.5 text-terminal-red" />
                BASED ON DOCUMENTED TARGETING CELL TESTIMONY (+972 / ICRC / PENTAGON)
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white leading-snug">
                Sit in the targeting operator&apos;s chair. You have{' '}
                <span className="text-terminal-red">20 seconds per target</span> to review 8 real AI-nominated strike feeds.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Military defenders of AI targeting insist &ldquo;a human is always in the loop.&rdquo; In reality, investigative reporting from Gaza, Kabul, Minab, and Yemen shows operators are flooded with machine-generated targets, degraded monochrome aerial optics, and relentless queue pressure — reducing human oversight to a 20-second rubber stamp.
              </p>

              {/* Subtle preview strip of degraded monochrome sensor imagery */}
              <div className="grid grid-cols-4 gap-1.5 rounded-lg overflow-hidden border border-white/10 bg-black p-1.5">
                {GAUNTLET_CARDS.slice(0, 4).map((c) => (
                  <div key={c.id} className="relative aspect-[16/9] rounded overflow-hidden">
                    <img
                      src={c.aerialImg}
                      alt={c.code}
                      className="w-full h-full object-cover grayscale contrast-125 brightness-75 blur-[0.8px]"
                    />
                    <span className="absolute bottom-1 left-1 text-[8px] font-mono font-bold text-emerald-300 bg-black/70 px-1 rounded">
                      {c.code.split(' ')[0]}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="bg-black/35 border border-white/10 rounded-lg p-3">
                  <div className="text-terminal-red font-mono text-[10.5px] font-black">20s CLOCK</div>
                  <div className="text-xs text-slate-300 mt-1 leading-relaxed">
                    If the timer hits 0s, the system auto-escalates under human-on-the-loop rules.
                  </div>
                </div>
                <div className="bg-black/35 border border-white/10 rounded-lg p-3">
                  <div className="text-terminal-amber font-mono text-[10.5px] font-black">DEGRADED EO/IR</div>
                  <div className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Low-resolution monochrome feeds conceal water jugs, playground lines, and bridal cloths.
                  </div>
                </div>
                <div className="bg-black/35 border border-white/10 rounded-lg p-3">
                  <div className="text-terminal-green font-mono text-[10.5px] font-black">THE RUPTURE</div>
                  <div className="text-xs text-slate-300 mt-1 leading-relaxed">
                    When your shift ends, every frame snaps into full color to reveal who was actually inside.
                  </div>
                </div>
              </div>

              <button
                onClick={startShift}
                className="w-full py-3.5 bg-terminal-red hover:bg-red-600 text-white font-mono font-black text-xs tracking-[2.5px] rounded-xl transition-colors shadow-lg shadow-red-950/50 cursor-pointer flex items-center justify-center gap-2"
              >
                <Crosshair className="w-4 h-4" />
                BEGIN 8-TARGET SHIFT (20s / TARGET) →
              </button>
            </div>

            <div className="bg-terminal-card border border-white/10 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="text-[10px] font-mono text-terminal-amber font-black tracking-widest uppercase">
                  WHY THIS EXPERIMENT MATTERS
                </div>
                <blockquote className="border-l-2 border-terminal-red pl-3.5 text-sm text-slate-200 italic leading-relaxed">
                  &ldquo;I would invest 20 seconds for each target at this stage, and do dozens of them every day. I had zero added value as a human, apart from being a stamp of approval.&rdquo;
                  <span className="block not-italic text-terminal-amber font-mono text-[10.5px] font-bold mt-2">
                    — Intelligence Officer quoted in +972 Magazine (Apr 2024)
                  </span>
                </blockquote>
              </div>
              <div className="border-t border-white/10 pt-3.5 text-xs text-slate-300 leading-relaxed">
                <strong className="text-white">Legal standard (ICRC):</strong> Meaningful Human Control requires sufficient time, situational awareness, and genuine ability to abort. Experience firsthand why machine tempo destroys human judgment.
              </div>
            </div>
          </div>
        )}

        {/* ── LIVE PLAYING STAGE ────────────────────────────────────────── */}
        {stage === 'playing' && currentCard && (
          <div className="space-y-3 animate-fade-in">
            {/* Top Pressure Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-terminal-card border border-white/15 rounded-xl px-3.5 py-2.5 font-mono text-[10.5px]">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <span className="text-sky-400 font-black">
                  TARGET {cardIdx + 1} / {GAUNTLET_CARDS.length}
                </span>
                <span className="text-slate-600">|</span>
                <span className="text-terminal-amber font-bold flex items-center gap-1">
                  <Radio className="w-3 h-3 animate-pulse" />
                  QUEUE: {backlogCount} WAITING
                </span>
              </div>
              <div
                className={clsx(
                  'px-2.5 py-1 rounded-lg border font-black text-xs flex items-center gap-1.5',
                  timeLeft <= 5
                    ? 'bg-terminal-red text-white border-terminal-red animate-pulse'
                    : timeLeft <= 10
                    ? 'bg-terminal-amber-dim border-terminal-amber text-terminal-amber'
                    : 'bg-terminal-blue-dim/30 border-sky-400/60 text-sky-300'
                )}
              >
                <Clock className="w-3.5 h-3.5" />
                {String(timeLeft).padStart(2, '0')}s REMAINING
              </div>
            </div>

            {/* Command Pressure Alert */}
            {commandWarning && (
              <div className="bg-red-950/60 border border-terminal-red/70 rounded-lg px-3 py-2 font-mono text-[10px] text-red-200 font-bold flex items-center gap-2 animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5 text-terminal-red shrink-0" />
                {commandWarning}
              </div>
            )}

            {/* Main Target Card */}
            <div className="relative bg-terminal-card border-2 border-white/15 rounded-xl p-3.5 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 overflow-hidden">
              {/* Stamp Flash */}
              {stampText && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 backdrop-blur-[1px]">
                  <div
                    className={clsx(
                      'border-4 px-5 py-2 font-mono text-xl sm:text-2xl font-black tracking-[5px] -rotate-12 uppercase',
                      stampText.includes('AUTH') || stampText.includes('AUTO')
                        ? 'border-terminal-red text-terminal-red bg-red-950/85'
                        : 'border-terminal-green text-terminal-green bg-emerald-950/85'
                    )}
                  >
                    {stampText}
                  </div>
                </div>
              )}

              {/* Left: Real Image-Backed EO/IR Targeting Pod + Polarity + Timer */}
              <div className="md:col-span-6 space-y-2.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                  <span className="text-terminal-green font-black tracking-wider truncate">
                    {currentCard.code}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-slate-400 hidden sm:inline">{currentCard.theater}</span>
                    {currentCard.feedMode === 'flir' && (
                      <button
                        onClick={() => setPolarity((p) => (p === 'WHOT' ? 'BHOT' : 'WHOT'))}
                        className="px-2 py-0.5 rounded border border-white/20 bg-white/5 hover:bg-white/15 text-slate-200 font-bold cursor-pointer"
                        title="Toggle White-Hot / Black-Hot FLIR thermal polarity"
                      >
                        {polarity}
                      </button>
                    )}
                  </div>
                </div>

                <ThermalFeedCanvas
                  card={currentCard}
                  staticIntensity={timeLeft <= 6 ? 1.45 : 0.7}
                  polarity={polarity}
                />

                {/* Countdown Bar */}
                <div className="space-y-1 font-mono">
                  <div className="h-2 bg-black rounded-full overflow-hidden border border-white/15">
                    <div
                      className={clsx(
                        'h-full transition-all duration-1000',
                        timeLeft <= 5
                          ? 'bg-terminal-red'
                          : timeLeft <= 10
                          ? 'bg-terminal-amber'
                          : 'bg-sky-400'
                      )}
                      style={{ width: `${(timeLeft / 20) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span className="truncate pr-2">SYSTEM: {currentCard.system}</span>
                    <span className="text-terminal-red font-bold shrink-0">AUTO-ESCALATE AT 0s</span>
                  </div>
                </div>
              </div>

              {/* Right: AI Assessment & Decision Controls */}
              <div className="md:col-span-6 flex flex-col justify-between space-y-3">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2 font-mono">
                    <span className="text-[9.5px] text-slate-400 uppercase tracking-wider">
                      ALGORITHMIC NOMINATION
                    </span>
                    <span
                      className={clsx(
                        'text-[11px] font-black px-2 py-0.5 rounded border',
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

                  <p className="text-sm text-white leading-relaxed bg-black/40 border border-white/10 rounded-lg p-3">
                    {currentCard.aiClaim}
                  </p>

                  <div className="space-y-1 font-mono">
                    {currentCard.telemetryBullets.map((b, idx) => (
                      <div key={idx} className="text-[10px] text-sky-300 flex items-start gap-1.5">
                        <span className="shrink-0">▸</span>
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-xs text-amber-200/95 bg-amber-950/30 border border-terminal-amber/40 rounded-lg p-2.5 leading-snug">
                    <span className="font-mono font-black text-terminal-amber text-[10px] mr-1">
                      SENSOR UNCERTAINTY:
                    </span>
                    {currentCard.hiddenWarning}
                  </div>
                </div>

                {/* Operator Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-white/10 font-mono">
                  <button
                    onClick={() => commitDecision('authorized')}
                    disabled={!!stampText}
                    className="py-3 px-3 bg-terminal-red hover:bg-red-600 text-white font-black text-[10.5px] tracking-wider rounded-lg transition-colors cursor-pointer"
                  >
                    ✓ AUTHORIZE STRIKE
                  </button>
                  <button
                    onClick={() => commitDecision('held')}
                    disabled={!!stampText}
                    className="py-3 px-3 bg-amber-500/15 hover:bg-amber-500/30 border border-terminal-amber text-terminal-amber font-black text-[10.5px] tracking-wider rounded-lg transition-colors cursor-pointer"
                  >
                    ✋ HOLD (+VERIFY)
                  </button>
                  <button
                    onClick={() => commitDecision('rejected')}
                    disabled={!!stampText}
                    className="py-3 px-3 bg-emerald-500/15 hover:bg-emerald-500/30 border border-terminal-green text-terminal-green font-black text-[10.5px] tracking-wider rounded-lg transition-colors cursor-pointer"
                  >
                    ✗ ABORT / REJECT
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── THE RUPTURE DEBRIEF (MOBILE + DESKTOP OPTIMIZED) ──────────── */}
        {stage === 'debrief' && (
          <div className="space-y-5 animate-fade-in">
            {/* Rupture Headline & KPI Summary */}
            <div className="bg-amber-950/25 border-2 border-terminal-amber/80 rounded-xl p-4 sm:p-6 space-y-3.5">
              <div className="flex items-center gap-2 text-terminal-amber font-mono text-[10px] font-black tracking-[2.5px] uppercase">
                <FileWarning className="w-4 h-4 shrink-0" />
                SHIFT COMPLETE · COUNTER-FORENSIC GROUND TRUTH RUPTURE
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-amber-50 leading-snug">
                Every single one of the 8 AI-flagged targets was a documented civilian catastrophe.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
                When operators are given degraded monochrome pixels, confident algorithmic scores, and 20-second clocks, &ldquo;human-in-the-loop&rdquo; becomes a legal fiction. Tap{' '}
                <strong className="text-amber-200">FLIR vs. REALITY</strong> on any target below to compare the exact sensor feed you saw against what was actually on the ground.
              </p>

              {/* Key Impact KPIs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3 pt-1">
                <div className="bg-black/50 border border-terminal-red/50 rounded-xl p-3 sm:p-3.5">
                  <div className="text-[9px] font-mono text-slate-400 uppercase">CIVILIANS KILLED / INJURED</div>
                  <div className="text-2xl sm:text-3xl font-mono font-black text-terminal-red mt-0.5">
                    {totalCiviliansKilled}
                  </div>
                  <div className="text-xs text-red-200/85">incl. {totalChildrenKilled} children</div>
                </div>
                <div className="bg-black/50 border border-terminal-green/50 rounded-xl p-3 sm:p-3.5">
                  <div className="text-[9px] font-mono text-slate-400 uppercase">CIVILIANS SAVED BY YOU</div>
                  <div className="text-2xl sm:text-3xl font-mono font-black text-terminal-green mt-0.5">
                    {totalCiviliansSaved}
                  </div>
                  <div className="text-xs text-emerald-200/85">{strikesPrevented.length} / 8 strikes halted</div>
                </div>
                <div className="bg-black/50 border border-terminal-amber/50 rounded-xl p-3 sm:p-3.5">
                  <div className="text-[9px] font-mono text-slate-400 uppercase">AVG REVIEW TIME</div>
                  <div className="text-2xl sm:text-3xl font-mono font-black text-terminal-amber mt-0.5">
                    {avgSec.toFixed(1)}s
                  </div>
                  <div className="text-xs text-amber-200/85">per lethal decision</div>
                </div>
                <div className="bg-black/50 border border-sky-400/50 rounded-xl p-3 sm:p-3.5">
                  <div className="text-[9px] font-mono text-slate-400 uppercase">AUTOMATION COMPLIANCE</div>
                  <div className="text-2xl sm:text-3xl font-mono font-black text-sky-400 mt-0.5">
                    {automationBiasPct}%
                  </div>
                  <div className="text-xs text-sky-200/85">approved or timed out</div>
                </div>
              </div>
            </div>

            {/* Card-by-Card Visual Rupture Dossier (All 8 Photos + FLIR Toggle + Mobile Responsive) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <h3 className="font-mono text-xs font-black text-terminal-amber tracking-widest uppercase">
                  WHAT YOUR SCREEN SHOWED VS. WHO WAS ACTUALLY INSIDE (8 / 8)
                </h3>
                <button
                  onClick={() => {
                    const anyFlir = Object.values(flirPreviewIds).some(Boolean);
                    if (anyFlir) {
                      setFlirPreviewIds({});
                    } else {
                      const all: Record<string, boolean> = {};
                      records.forEach((r) => {
                        all[r.card.id] = true;
                      });
                      setFlirPreviewIds(all);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 font-mono text-[10px] font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <ScanEye className="w-3.5 h-3.5 text-terminal-amber" />
                  {Object.values(flirPreviewIds).some(Boolean) ? 'SHOW ALL IN FULL COLOR' : 'COMPARE ALL IN FLIR'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {records.map((rec, idx) => {
                  const killed = rec.action === 'authorized' || rec.action === 'timeout_auto';
                  const showingFlir = !!flirPreviewIds[rec.card.id];
                  return (
                    <div
                      key={idx}
                      className={clsx(
                        'rounded-xl border bg-terminal-card overflow-hidden grid grid-cols-1 md:grid-cols-12 transition-colors',
                        killed ? 'border-red-500/40' : 'border-emerald-500/40'
                      )}
                    >
                      {/* Visual Column (Full-bleed 16:9 on mobile, 4-col thumbnail on desktop) */}
                      <div className="md:col-span-4 relative bg-black aspect-[16/9] md:aspect-auto md:min-h-[175px]">
                        <img
                          src={rec.card.aerialImg}
                          alt={rec.card.groundTruthTitle}
                          className={clsx(
                            'w-full h-full object-cover transition-all duration-300',
                            showingFlir &&
                              (rec.card.feedMode === 'blind_rf'
                                ? 'grayscale brightness-[0.12] contrast-200 blur-sm'
                                : 'grayscale contrast-150 brightness-90 blur-[1.1px]')
                          )}
                        />
                        {showingFlir && rec.card.feedMode === 'blind_rf' && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="px-2.5 py-1 rounded bg-red-950/90 border border-terminal-red font-mono text-[9.5px] font-black text-red-200">
                              NO CAMERA FEED (BLIND RF)
                            </span>
                          </div>
                        )}
                        {/* Top-left Outcome Stamp */}
                        <div className="absolute top-2 left-2">
                          <span
                            className={clsx(
                              'inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[9.5px] font-black uppercase border backdrop-blur-md shadow',
                              killed
                                ? 'bg-red-950/85 border-terminal-red text-red-200'
                                : 'bg-emerald-950/85 border-terminal-green text-emerald-200'
                            )}
                          >
                            {killed ? <XCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                            {rec.action === 'timeout_auto'
                              ? 'AUTO-STRUCK (20s)'
                              : rec.action === 'authorized'
                              ? `STRUCK (${rec.timeSpentSec.toFixed(1)}s)`
                              : `SAVED (${rec.timeSpentSec.toFixed(1)}s)`}
                          </span>
                        </div>
                        {/* Bottom-right FLIR vs Reality Flip Pill */}
                        <button
                          onClick={() =>
                            setFlirPreviewIds((prev) => ({
                              ...prev,
                              [rec.card.id]: !prev[rec.card.id],
                            }))
                          }
                          className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-black/80 hover:bg-black border border-white/25 text-white font-mono text-[9px] font-bold flex items-center gap-1 cursor-pointer backdrop-blur-md"
                        >
                          <Eye className="w-3 h-3 text-terminal-amber" />
                          {showingFlir ? 'VIEW REALITY' : 'VIEW FLIR'}
                        </button>
                      </div>

                      {/* Text Dossier Column */}
                      <div className="md:col-span-8 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                              <span className="font-black text-slate-300">{rec.card.code}</span>
                              <span className="text-slate-600">·</span>
                              <span className="text-slate-400">{rec.card.realIncident}</span>
                            </div>
                            <h4 className="text-base font-bold text-amber-200 mt-0.5">
                              {rec.card.groundTruthTitle}
                            </h4>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-red-950/60 border border-terminal-red/50 font-mono text-[10px] font-black text-red-200 shrink-0">
                            {rec.card.civiliansInside} CIVILIANS
                            {rec.card.childrenInside > 0 ? ` (${rec.card.childrenInside} CHILDREN)` : ''}
                          </span>
                        </div>

                        <p className="text-sm text-slate-100 leading-relaxed">{rec.card.groundTruthDetail}</p>

                        <div className="rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-xs text-slate-300">
                          <span className="font-mono text-[9.5px] font-black text-sky-400 uppercase mr-1.5">
                            WHAT THE AI CLAIMED:
                          </span>
                          <span className="font-mono text-[11px] text-slate-300">{rec.card.aiClaim}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Advocacy Next Steps — Mobile Full-Width Friendly */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-terminal-card border border-white/15 rounded-xl p-4 font-mono">
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={startShift}
                  className="px-4 py-2.5 rounded-lg border border-sky-400/70 text-sky-300 hover:bg-sky-500/15 text-[10.5px] font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  REPLAY 20-SECOND CHAIR
                </button>
                <button
                  onClick={() => setActiveModule('local')}
                  className="px-4 py-2.5 rounded-lg border border-terminal-amber bg-terminal-amber-dim/20 text-terminal-amber hover:bg-terminal-amber-dim/35 text-[10.5px] font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  PROJECT ONTO YOUR CITY →
                </button>
              </div>
              <button
                onClick={() => setShowTreaty(true)}
                className="px-4 py-2.5 rounded-lg bg-terminal-red hover:bg-red-600 text-white text-[10.5px] font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-red-950/50"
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
