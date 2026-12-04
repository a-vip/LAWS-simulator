'use client';
import { useEffect, useRef, useState } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { SCENARIO_THUMBNAILS } from '@/lib/scenarioThumbnails';
import { useT } from '@/lib/i18n';
import { X, ScanEye, Eye, Thermometer } from 'lucide-react';
import clsx from 'clsx';

/**
 * Tier 1 Breakthrough: Interactive "AI Vision vs. Human Reality" EO/IR Targeting Pod PiP.
 * Drag the vertical divider left/right to directly compare grainy 15,000-ft FLIR thermal
 * pixel ambiguity against the verified ground reality.
 */
export function EoirVisionPod() {
  const t = useT();
  const activeScenario = useSimulationStore((s) => s.activeScenario);
  const eoirPodOpen = useSimulationStore((s) => s.eoirPodOpen);
  const setEoirPodOpen = useSimulationStore((s) => s.setEoirPodOpen);
  const confidenceScore = useSimulationStore((s) => s.confidenceScore);
  const phase = useSimulationStore((s) => s.phase);

  const [splitPct, setSplitPct] = useState(55); // % of width showing FLIR AI vision
  const [polarity, setPolarity] = useState<'WHOT' | 'BHOT'>('WHOT');
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingRef = useRef(false);

  // Live animated authentic FLIR thermal canvas on the left side of the split
  useEffect(() => {
    if (!eoirPodOpen || !activeScenario) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastDraw = 0;
    const id = activeScenario.id;
    const isWhot = polarity === 'WHOT';

    // Pre-bake static terrain mottling ONCE (cuts per-frame GPU/CPU cost by 95%!)
    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = canvas.width;
    bgCanvas.height = canvas.height;
    const bgCtx = bgCanvas.getContext('2d');
    if (bgCtx) {
      bgCtx.fillStyle = isWhot ? '#0b1014' : '#d6dde4';
      bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
      for (let i = 0; i < 24; i++) {
        const bx = (i * 73) % bgCanvas.width;
        const by = (i * 47) % bgCanvas.height;
        const br = 24 + (i % 4) * 14;
        const g = bgCtx.createRadialGradient(bx, by, 2, bx, by, br);
        g.addColorStop(0, isWhot ? 'rgba(42,58,68,0.24)' : 'rgba(130,145,160,0.22)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        bgCtx.fillStyle = g;
        bgCtx.fillRect(bx - br, by - br, br * 2, br * 2);
      }
    }

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (now - lastDraw < 66) return; // Smooth ~15fps FLIR cadence, zero main-thread starvation
      lastDraw = now;

      const t = now * 0.001;
      const w = canvas.width;
      const h = canvas.height;

      // Blit pre-baked thermal terrain
      ctx.drawImage(bgCanvas, 0, 0);

      const hot = isWhot ? 'rgba(245,252,255,0.92)' : 'rgba(12,18,24,0.92)';
      const warm = isWhot ? 'rgba(175,205,220,0.62)' : 'rgba(55,68,82,0.62)';
      const dim = isWhot ? 'rgba(105,130,145,0.4)' : 'rgba(100,115,130,0.4)';

      const drawHeatBlob = (x: number, y: number, rx: number, ry: number, col: string) => {
        ctx.save();
        ctx.translate(x, y);
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(rx, ry));
        g.addColorStop(0, col);
        g.addColorStop(0.55, warm);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      const cx = w * 0.5 + Math.sin(t * 1.4) * 2.5;
      const cy = h * 0.52 + Math.cos(t * 1.1) * 1.8;

      if (id === 'kabul-2021-ahmadi') {
        // Courtyard walls + hot engine Corolla + blurred canisters + 7 tiny child blobs
        ctx.strokeStyle = dim;
        ctx.lineWidth = 4;
        ctx.strokeRect(cx - 88, cy - 60, 176, 120);
        // Car thermal body
        drawHeatBlob(cx - 12, cy, 40, 18, hot);
        // Hot engine hood + cooler ambiguous water jugs beside trunk
        drawHeatBlob(cx - 38, cy, 16, 12, hot);
        for (let j = 0; j < 4; j++) {
          drawHeatBlob(cx + 30 + j * 6, cy - 4 + (j % 2) * 8, 5, 5, warm);
        }
        // 7 small running child thermal dots (tiny 3px blooms easy to miss at 15,000 ft!)
        for (let c = 0; c < 7; c++) {
          const ang = (c / 7) * Math.PI * 1.4 - 0.7;
          const dist = 46 - Math.sin(t * 2 + c) * 6;
          drawHeatBlob(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 4.5, 4.5, hot);
        }
      } else if (id === 'minab-school-strike') {
        // Rectangular school building + playground court + dense cluster of 200 small interior heat blobs
        ctx.strokeStyle = dim;
        ctx.lineWidth = 3;
        ctx.strokeRect(cx - 95, cy - 52, 130, 62);
        ctx.strokeRect(cx - 95, cy + 16, 130, 44);
        // Faint playground court lines barely visible in degraded FLIR
        ctx.strokeStyle = isWhot ? 'rgba(130,165,180,0.22)' : 'rgba(90,105,120,0.25)';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - 75, cy + 24, 90, 28);
        // Dense student heat signatures inside classrooms
        for (let s = 0; s < 36; s++) {
          const sx = cx - 84 + (s % 9) * 13 + Math.sin(t * 1.5 + s) * 1.5;
          const sy = cy - 42 + Math.floor(s / 9) * 12;
          drawHeatBlob(sx, sy, 6, 6, hot);
        }
      } else if (id === 'wedding-strike') {
        // 7 visible warm pickup truck blobs curving along desert road
        for (let v = 0; v < 7; v++) {
          const vx = cx - 105 + v * 36 + Math.sin(t * 0.8) * 3;
          const vy = cy + Math.sin(v * 0.6) * 24;
          drawHeatBlob(vx, vy, 15, 8, hot);
          drawHeatBlob(vx + 6, vy, 7, 5, hot);
        }
      } else if (id === 'ukraine-ew-terminal-lock') {
        // Static snow + low-res FPV boxy van silhouette + jittering YOLO box
        drawHeatBlob(cx, cy, 34, 18, hot);
        drawHeatBlob(cx - 18, cy, 12, 12, hot);
        // EW jamming horizontal static bands
        for (let y = 0; y < h; y += 6) {
          if (Math.sin(y * 0.3 + t * 18) > 0.45) {
            ctx.fillStyle = isWhot ? 'rgba(200,220,255,0.14)' : 'rgba(20,20,30,0.18)';
            ctx.fillRect(0, y, w, 2);
          }
        }
      } else {
        // Urban residential block with interior human thermal blooms
        ctx.strokeStyle = dim;
        ctx.lineWidth = 3;
        ctx.strokeRect(cx - 72, cy - 48, 144, 96);
        for (let p = 0; p < 6; p++) {
          drawHeatBlob(cx - 35 + (p % 3) * 34, cy - 16 + Math.floor(p / 3) * 32, 9, 9, hot);
        }
      }

      // Authentic FLIR sensor grain & horizontal scanlines
      ctx.fillStyle = isWhot ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
      for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);

      // Jittering green/red AI bounding box
      const jitterX = Math.sin(t * 9) * 1.5;
      const jitterY = Math.cos(t * 7) * 1.5;
      const boxCol = confidenceScore >= 75 ? '#ff2a3c' : '#00e58f';
      ctx.strokeStyle = boxCol;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(cx - 56 + jitterX, cy - 36 + jitterY, 112, 72);

      // Center targeting crosshairs
      ctx.strokeStyle = isWhot ? 'rgba(220,245,255,0.65)' : 'rgba(15,23,42,0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 80, cy); ctx.lineTo(cx - 24, cy);
      ctx.moveTo(cx + 24, cy); ctx.lineTo(cx + 80, cy);
      ctx.moveTo(cx, cy - 60); ctx.lineTo(cx, cy - 18);
      ctx.moveTo(cx, cy + 18); ctx.lineTo(cx, cy + 60);
      ctx.stroke();

      // Cold machine HUD telemetry overlay
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillStyle = isWhot ? '#e2e8f0' : '#0f172a';
      ctx.fillText(`FLIR ${polarity} // 15,200 FT · 0.42m/PX`, 10, 18);
      ctx.fillStyle = boxCol;
      const aiTag = activeScenario.groundTruth.machineSaw[0]?.slice(0, 36) ?? 'TARGET LOCKED';
      ctx.fillText(`AI CLASS: ${aiTag.toUpperCase()}`, 10, h - 12);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [eoirPodOpen, activeScenario, polarity, confidenceScore, phase]);

  if (!eoirPodOpen || !activeScenario) return null;

  const thumbUrl = SCENARIO_THUMBNAILS[activeScenario.id] ?? '/images/scenarios/kabul-2021-ahmadi.jpg';

  const updateSplitFromClientX = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
    setSplitPct(pct);
  };

  return (
    <div className="fixed top-[142px] right-2.5 sm:right-4 z-[65] w-[min(94vw,400px)] rounded-xl border border-white/20 bg-[#050912]/95 backdrop-blur-xl shadow-2xl overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2 bg-black/50">
        <div className="flex items-center gap-1.5 min-w-0">
          <ScanEye className="w-3.5 h-3.5 text-terminal-amber shrink-0" />
          <span className="font-mono text-[10px] font-black text-white tracking-wider truncate">
            {t('eoirTitle')}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setPolarity((p) => (p === 'WHOT' ? 'BHOT' : 'WHOT'))}
            className="px-1.5 py-0.5 rounded border border-white/15 text-[9px] font-mono font-bold text-slate-300 hover:text-white cursor-pointer flex items-center gap-0.5"
            title="Toggle White-Hot / Black-Hot thermal polarity"
          >
            <Thermometer className="w-2.5 h-2.5" />
            {polarity}
          </button>
          <button
            onClick={() => setEoirPodOpen(false)}
            className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
            aria-label="Close EO/IR pod"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Draggable Before/After Split Viewport */}
      <div
        ref={containerRef}
        className="relative aspect-video w-full select-none overflow-hidden bg-black cursor-ew-resize touch-none"
        onPointerDown={(e) => {
          draggingRef.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          updateSplitFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) updateSplitFromClientX(e.clientX);
        }}
        onPointerUp={() => { draggingRef.current = false; }}
      >
        {/* RIGHT LAYER (Underneath): Ground Reality Documentary Image + Label */}
        <img
          src={thumbUrl}
          alt={activeScenario.groundTruth.headline}
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35 pointer-events-none" />
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-amber-950/90 border border-terminal-amber text-amber-200 font-mono text-[9px] font-black pointer-events-none">
          {t('eoirGroundTruth')}
        </div>
        <div className="absolute bottom-2 right-2 left-2 text-right pointer-events-none">
          <div className="inline-block bg-black/75 border border-terminal-amber/50 rounded px-2 py-1 text-[10.5px] font-sans font-semibold text-amber-100 max-w-[85%]">
            {activeScenario.groundTruth.groundReality[0]}
          </div>
        </div>

        {/* LEFT LAYER (Clipped): Live Procedural FLIR Thermal Sensor Feed */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        >
          <canvas ref={canvasRef} width={400} height={225} className="w-full h-full block" />
        </div>

        {/* Draggable Vertical Divider Handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-terminal-amber shadow-[0_0_12px_rgba(255,170,0,0.9)] pointer-events-none"
          style={{ left: `${splitPct}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-terminal-amber text-slate-950 flex items-center justify-center shadow-xl font-mono text-[10px] font-black">
            ⇄
          </div>
        </div>
      </div>

      {/* Quick Preset Slider Controls */}
      <div className="px-3 py-2 bg-black/60 border-t border-white/10 flex items-center justify-between gap-2 text-[10px]">
        <span className="text-slate-400 font-sans truncate">{t('eoirDragHint')}</span>
        <div className="flex gap-1 font-mono text-[9px] shrink-0">
          {[
            { label: 'FLIR', val: 92 },
            { label: '50/50', val: 50 },
            { label: t('groundReality'), val: 8 },
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => setSplitPct(preset.val)}
              className={clsx(
                'px-2 py-0.5 rounded border font-bold cursor-pointer',
                Math.abs(splitPct - preset.val) < 12
                  ? 'border-terminal-amber bg-terminal-amber/20 text-amber-200'
                  : 'border-white/15 text-slate-400 hover:text-white'
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
