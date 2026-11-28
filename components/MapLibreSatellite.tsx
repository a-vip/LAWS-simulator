'use client';
import { useEffect, useRef, useState } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { useMapLayerStore } from '@/store/mapLayers';
import { getTacticalData, offsetLatLng } from '@/lib/tacticalData';
import { getScenarioOpsProfile } from '@/lib/scenarioSources';
import { PLAIN_SCENARIO_BRIEFS } from '@/lib/engine/plainBriefs';
import {
  PLATFORM_SVGS,
  makePlatformIconUrl,
  racetrackPoint,
  computeSensorFootprint,
  sampleQuadraticArc,
  getForensicSiteZones,
  MINAB_EXACT,
} from '@/lib/engine/choreography';
import type { LatLng } from '@/lib/types';
import type { MissionScenario, SimEntityDef } from '@/lib/engine/types';

function circleGeoJSON(lat: number, lng: number, radiusM: number, steps = 40): [number, number][] {
  const coords: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const pt = offsetLatLng(lat, lng, radiusM, (i / steps) * 360);
    coords.push([pt.lng, pt.lat]);
  }
  return coords;
}

function interpolateEntityWithHeading(
  entity: SimEntityDef,
  tNorm: number
): { lat: number; lng: number; headingDeg: number; note?: string } {
  const wps = entity.waypoints;
  if (!wps || wps.length === 0) return { lat: 0, lng: 0, headingDeg: 0 };
  if (wps.length === 1) return { lat: wps[0].lat, lng: wps[0].lng, headingDeg: 0, note: wps[0].note };

  if (tNorm <= wps[0].tNorm) {
    const h = Math.atan2(wps[1].lng - wps[0].lng, wps[1].lat - wps[0].lat) * (180 / Math.PI);
    return { lat: wps[0].lat, lng: wps[0].lng, headingDeg: h, note: wps[0].note };
  }
  for (let i = 0; i < wps.length - 1; i++) {
    const a = wps[i];
    const b = wps[i + 1];
    if (tNorm >= a.tNorm && tNorm <= b.tNorm) {
      const span = Math.max(0.0001, b.tNorm - a.tNorm);
      const u = (tNorm - a.tNorm) / span;
      const h = Math.atan2(b.lng - a.lng, b.lat - a.lat) * (180 / Math.PI);
      return {
        lat: a.lat + (b.lat - a.lat) * u,
        lng: a.lng + (b.lng - a.lng) * u,
        headingDeg: h,
        note: u < 0.5 ? a.note : b.note,
      };
    }
  }
  const prev = wps[wps.length - 2];
  const last = wps[wps.length - 1];
  const h = Math.atan2(last.lng - prev.lng, last.lat - prev.lat) * (180 / Math.PI);
  return { lat: last.lat, lng: last.lng, headingDeg: h, note: last.note };
}

function phaseProgressNorm(phase: string): number {
  const table: Record<string, number> = {
    idle: 0,
    scanning: 0.08,
    target_acquired: 0.24,
    tracking: 0.44,
    confidence_building: 0.62,
    alert_threshold: 0.74,
    authorization_pending: 0.82,
    authorized: 0.9,
    drone_dispatched: 0.96,
    engagement: 1,
    impact: 1,
    assessment: 1,
  };
  return table[phase] ?? 0.5;
}

/**
 * Silky-smooth, zero-stutter, declassified-report-accurate 3D MapLibre simulation engine.
 * - ONE persistent RAF loop per scenario (never tears down on phase changes)
 * - Delta-time normalized physics (identical speed on 60Hz/120Hz/mobile)
 * - Zero orbit-vs-flyTo camera fighting
 * - Exact weapon platform silhouettes, ground shadows, EO/IR sensor footprints & real trajectories
 */
export function MapLibreSatellite({
  className,
  onMapReady,
  onFallback: _onFallback,
}: {
  className?: string;
  onMapReady?: (map: any) => void;
  onFallback?: () => void;
}) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const animFrameRef = useRef<number>(0);
  const screenFlashRef = useRef<HTMLDivElement>(null);
  const thermalRef = useRef<HTMLDivElement>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Camera conflict prevention
  const isFlyingRef = useRef<boolean>(false);
  const userInteractingRef = useRef<boolean>(false);
  const prevPhaseCamRef = useRef<string>('idle');
  const prevWaveRef = useRef<number>(0);

  // Persistent smooth simulation state (survives phase changes with zero jumps!)
  const simRef = useRef({
    clockSec: 0,
    lastFrameMs: 0,
    lastPushMs: 0,
    smoothedNorm: 0,
    targetPos: { lat: 0, lng: 0 },
    lastPhase: 'idle',
    engageT: 0, // 0..1 during engagement
    impactT: 0, // 0..1 during impact
    wave2T: 0, // 0..1 during double-tap wave 2
    dispatchT: 0, // 0..1 during drone_dispatched
    flashFired: false,
    // Boids state for swarms
    swarmAngles: Array.from({ length: 36 }, (_, i) => (i * Math.PI * 2) / 36),
  });

  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    type: 'asset' | 'target';
    label: string;
    lines: { key: string; value: string; color?: string }[];
  } | null>(null);

  const activeScenario = useSimulationStore((s) => s.activeScenario);
  const phase = useSimulationStore((s) => s.phase);
  const viewMode = useSimulationStore((s) => s.viewMode);
  const lensMode = useSimulationStore((s) => s.lensMode);
  const ewLinkSevered = useSimulationStore((s) => s.ewLinkSevered);
  const doubleTapWave = useSimulationStore((s) => s.doubleTapWave);
  const layers = useMapLayerStore((s) => s.layers);
  const subLayers = useMapLayerStore((s) => s.subLayers);
  const [loaded, setLoaded] = useState(false);

  const triggerFlash = () => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    if (!screenFlashRef.current) return;
    screenFlashRef.current.style.transition = 'none';
    screenFlashRef.current.style.display = 'block';
    screenFlashRef.current.style.opacity = '0.92';
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => {
      if (!screenFlashRef.current) return;
      screenFlashRef.current.style.transition = 'opacity 0.55s ease-out';
      screenFlashRef.current.style.opacity = '0';
      flashTimerRef.current = setTimeout(() => {
        if (screenFlashRef.current) screenFlashRef.current.style.display = 'none';
      }, 600);
    }, 80);
  };

  // Wave 2 flash on Minab double-tap
  useEffect(() => {
    if (doubleTapWave === 2 && prevWaveRef.current !== 2) {
      simRef.current.wave2T = 0;
      triggerFlash();
    }
    prevWaveRef.current = doubleTapWave;
  }, [doubleTapWave]);

  // ── 1. INITIALIZE MAP (once per activeScenario) ─────────────────────────
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || !activeScenario) return;

    let map: any = null;
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const loc = activeScenario.location;
    simRef.current = {
      clockSec: 0,
      lastFrameMs: performance.now(),
      lastPushMs: 0,
      smoothedNorm: 0,
      targetPos: { lat: loc.lat, lng: loc.lng },
      lastPhase: 'idle',
      engageT: 0,
      impactT: 0,
      wave2T: 0,
      dispatchT: 0,
      flashFired: false,
      swarmAngles: Array.from({ length: 36 }, (_, i) => (i * Math.PI * 2) / 36),
    };
    prevPhaseCamRef.current = 'idle';
    isFlyingRef.current = false;

    const init = async () => {
      const maplibregl = (await import('maplibre-gl')).default;
      if (cancelled || !mapContainerRef.current) return;

      const destroyMap = (m: any) => {
        if (!m) return;
        let canvas: HTMLCanvasElement | null = null;
        try { canvas = m.getCanvas?.() ?? null; } catch (_) {}
        try { m.remove(); } catch (_) {}
        try {
          if (canvas) {
            const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
            gl?.getExtension('WEBGL_lose_context')?.loseContext();
          }
        } catch (_) {}
      };

      if (mapRef.current) {
        destroyMap(mapRef.current);
        mapRef.current = null;
      }

      const startZoom =
        activeScenario.playoutType === 'flash_war_escalation'
          ? 7.2
          : activeScenario.playoutType === 'mass_rf_detonation'
          ? 13.4
          : activeScenario.playoutType === 'ew_terminal_lock'
          ? 15.0
          : activeScenario.id === 'minab-school-strike'
          ? 16.0
          : 15.5;

      const initCenter = loc;
      simRef.current.targetPos = { lat: initCenter.lat, lng: initCenter.lng };

      map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: {
          version: 8,
          name: 'Forensic Tactical Satellite',
          glyphs: 'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf',
          sources: {
            satellite: {
              type: 'raster',
              tiles: [
                'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
              ],
              tileSize: 256,
              maxzoom: 19,
              attribution: '© Esri',
            },
          },
          layers: [
            {
              id: 'satellite-tiles',
              type: 'raster',
              source: 'satellite',
              paint: {
                'raster-brightness-max': 0.96,
                'raster-contrast': 0.14,
                'raster-saturation': -0.05,
              },
            },
          ],
        },
        center: [initCenter.lng, initCenter.lat],
        zoom: startZoom,
        pitch: activeScenario.playoutType === 'flash_war_escalation' ? 24 : 36,
        bearing: activeScenario.mapHeading ?? 18,
        maxPitch: 64,
        attributionControl: false,
      } as any);

      map.on('dragstart', () => { userInteractingRef.current = true; });
      map.on('dragend', () => { userInteractingRef.current = false; });
      map.on('zoomstart', () => { userInteractingRef.current = true; });
      map.on('zoomend', () => { userInteractingRef.current = false; });
      map.on('moveend', () => { isFlyingRef.current = false; });

      let initializedStyle = false;
      map.on('style.load', () => {
        if (initializedStyle) return;
        initializedStyle = true;
        if (cancelled) {
          try { map.remove(); } catch (_) {}
          return;
        }
        mapRef.current = map;

        // Register all high-DPI weapon, vehicle, missile & human demographic silhouettes via Promise.all
        const iconDefs: Array<{ id: string; tpl: string; color: string; size?: number }> = [
          { id: 'reaper-blue', tpl: PLATFORM_SVGS.reaper, color: '#38bdf8', size: 96 },
          { id: 'reaper-red', tpl: PLATFORM_SVGS.reaper, color: '#ff2a3c', size: 96 },
          { id: 'reaper-shadow', tpl: PLATFORM_SVGS.reaper, color: '#000000', size: 96 },
          { id: 'jet-red', tpl: PLATFORM_SVGS.fighterJet, color: '#ff2a3c', size: 96 },
          { id: 'jet-shadow', tpl: PLATFORM_SVGS.fighterJet, color: '#000000', size: 96 },
          { id: 'missile-red', tpl: PLATFORM_SVGS.cruiseMissile, color: '#ff3b30', size: 96 },
          { id: 'hellfire-red', tpl: PLATFORM_SVGS.hellfire, color: '#ff2a3c', size: 64 },
          { id: 'quad-green', tpl: PLATFORM_SVGS.quadFpv, color: '#00e58f', size: 80 },
          { id: 'quad-red', tpl: PLATFORM_SVGS.quadFpv, color: '#ff2a3c', size: 80 },
          { id: 'veh-white', tpl: PLATFORM_SVGS.sedan, color: '#f8fafc', size: 56 },
          { id: 'pickup-white', tpl: PLATFORM_SVGS.pickup, color: '#f8fafc', size: 56 },
          { id: 'pickup-amber', tpl: PLATFORM_SVGS.pickup, color: '#ffaa00', size: 56 },
          { id: 'van-white', tpl: PLATFORM_SVGS.van, color: '#f8fafc', size: 56 },
          { id: 'veh-amber', tpl: PLATFORM_SVGS.pickup, color: '#ffaa00', size: 56 },
          { id: 'veh-blue', tpl: PLATFORM_SVGS.suv, color: '#38bdf8', size: 56 },
          { id: 'rf-tower', tpl: PLATFORM_SVGS.rfTower, color: '#ff2a3c', size: 56 },
          { id: 'child-gold', tpl: PLATFORM_SVGS.personChild, color: '#fde047', size: 36 },
          { id: 'child-red', tpl: PLATFORM_SVGS.personChild, color: '#ff4757', size: 36 },
          { id: 'adult-amber', tpl: PLATFORM_SVGS.personAdult, color: '#ffaa00', size: 36 },
          { id: 'adult-blue', tpl: PLATFORM_SVGS.personAdult, color: '#38bdf8', size: 36 },
        ];
        const loadIcons = Promise.all(
          iconDefs.map(
            ({ id, tpl, color, size = 64 }) =>
              new Promise<void>((resolve) => {
                const img = new Image(size, size);
                img.onload = () => {
                  try {
                    if (!cancelled && !map.hasImage(id)) map.addImage(id, img, { sdf: false });
                  } catch (_) {}
                  resolve();
                };
                img.onerror = () => resolve();
                img.src = makePlatformIconUrl(tpl, color);
              })
          )
        );

        loadIcons.then(() => {
          if (cancelled) return;
          try { setupStaticLayers(map, activeScenario); } catch (e) { console.warn('[LAWS-SIM] Static layer:', e); }
          try { setupDynamicLayers(map, activeScenario); } catch (e) { console.warn('[LAWS-SIM] Dynamic layer:', e); }

          // Immediately apply HUD-safe framing padding so actors sit centered above the Floating Story Dock from frame 1
          try {
            map.jumpTo({
              center: [initCenter.lng, initCenter.lat],
              zoom: startZoom,
              padding: { top: 88, bottom: 220, left: 32, right: 32 },
            });
          } catch (_) {}

          setLoaded(true);
          onMapReady?.(map);

          timers.push(setTimeout(() => { try { map.resize(); } catch (_) {} }, 100));
          if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
            resizeObserver = new ResizeObserver(() => {
              try { map.resize(); } catch (_) {}
            });
            resizeObserver.observe(mapContainerRef.current);
          }
        });
      });
    };

    init().catch((err) => console.warn('[LAWS-SIM] Map init warning:', err));

    return () => {
      cancelled = true;
      cancelAnimationFrame(animFrameRef.current);
      timers.forEach(clearTimeout);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      resizeObserver?.disconnect();
      const destroyMap = (m: any) => {
        if (!m) return;
        let canvas: HTMLCanvasElement | null = null;
        try { canvas = m.getCanvas?.() ?? null; } catch (_) {}
        try { m.remove(); } catch (_) {}
        try {
          if (canvas) {
            const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
            gl?.getExtension('WEBGL_lose_context')?.loseContext();
          }
        } catch (_) {}
      };

      if (mapRef.current) {
        destroyMap(mapRef.current);
        mapRef.current = null;
      } else if (map) {
        destroyMap(map);
      }
      setLoaded(false);
    };
  }, [activeScenario]);

  // ── STATIC & FORENSIC SITE LAYERS ──────────────────────────────────────
  function setupStaticLayers(map: any, scenario: MissionScenario) {
    const data = getTacticalData(scenario.id);

    // Threat zones (subtle translucent rings so real satellite photography shines through)
    const threatFeatures: any[] = [];
    data?.threatZones?.forEach((tz) => {
      (['caution', 'danger', 'lethal'] as const).forEach((level) => {
        const r = level === 'lethal' ? tz.lethalRadius : level === 'danger' ? tz.dangerRadius : tz.cautionRadius;
        threatFeatures.push({
          type: 'Feature',
          properties: { level },
          geometry: { type: 'Polygon', coordinates: [circleGeoJSON(tz.center.lat, tz.center.lng, r, 48)] },
        });
      });
    });
    map.addSource('threat-zones', { type: 'geojson', data: { type: 'FeatureCollection', features: threatFeatures } });
    map.addLayer({ id: 'threat-caution-fill', type: 'fill', source: 'threat-zones', filter: ['==', ['get', 'level'], 'caution'], paint: { 'fill-color': '#ffaa00', 'fill-opacity': 0.03 } });
    map.addLayer({ id: 'threat-caution-line', type: 'line', source: 'threat-zones', filter: ['==', ['get', 'level'], 'caution'], paint: { 'line-color': '#ffaa00', 'line-width': 1, 'line-dasharray': [6, 4], 'line-opacity': 0.4 } });
    map.addLayer({ id: 'threat-danger-fill', type: 'fill', source: 'threat-zones', filter: ['==', ['get', 'level'], 'danger'], paint: { 'fill-color': '#ff6600', 'fill-opacity': 0.05 } });
    map.addLayer({ id: 'threat-danger-line', type: 'line', source: 'threat-zones', filter: ['==', ['get', 'level'], 'danger'], paint: { 'line-color': '#ff6600', 'line-width': 1.2, 'line-dasharray': [4, 3], 'line-opacity': 0.5 } });
    map.addLayer({ id: 'threat-lethal-fill', type: 'fill', source: 'threat-zones', filter: ['==', ['get', 'level'], 'lethal'], paint: { 'fill-color': '#ff1a2e', 'fill-opacity': 0.1 } });
    map.addLayer({ id: 'threat-lethal-line', type: 'line', source: 'threat-zones', filter: ['==', ['get', 'level'], 'lethal'], paint: { 'line-color': '#ff1a2e', 'line-width': 1.8, 'line-opacity': 0.65 } });

    // No-strike zones
    if (data?.noStrikeZones?.length) {
      map.addSource('nsz', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: data.noStrikeZones.map((z) => ({
            type: 'Feature',
            properties: { label: z.label },
            geometry: { type: 'Polygon', coordinates: [z.polygon.map((p) => [p.lng, p.lat]).concat([[z.polygon[0].lng, z.polygon[0].lat]])] },
          })),
        },
      });
      map.addLayer({ id: 'nsz-fill', type: 'fill', source: 'nsz', paint: { 'fill-color': '#00d47e', 'fill-opacity': 0.1 } });
      map.addLayer({ id: 'nsz-line', type: 'line', source: 'nsz', paint: { 'line-color': '#00d47e', 'line-width': 1.8, 'line-dasharray': [4, 3], 'line-opacity': 0.8 } });
    }

    // Forensic Site Architectural Footprints (e.g. Minab School vs North Barracks vs 2018 Dividing Wall)
    map.addSource('forensic-sites', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'forensic-sites-fill', type: 'fill', source: 'forensic-sites', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.15 } });
    map.addLayer({ id: 'forensic-sites-line', type: 'line', source: 'forensic-sites', paint: { 'line-color': ['get', 'color'], 'line-width': 2.2, 'line-opacity': 0.9 } });
    map.addLayer({
      id: 'forensic-sites-label',
      type: 'symbol',
      source: 'forensic-sites',
      layout: {
        'text-field': ['get', 'label'],
        'text-size': 9.5,
        'text-font': ['Noto Sans Medium'],
        'text-allow-overlap': false,
        'text-padding': 8,
      },
      paint: { 'text-color': ['get', 'color'], 'text-halo-color': '#000000', 'text-halo-width': 2.4 },
    });

    // Minab 2018 concrete separating wall + visible painted schoolyard sports court markings (aligned to exact Esri Z17 roofs!)
    if (scenario.id === 'minab-school-strike') {
      map.addSource('minab-wall', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              properties: { label: '─── 2018 CONCRETE WALL (SEPARATES SCHOOL FROM BASE) ───', kind: 'wall' },
              geometry: { type: 'LineString', coordinates: MINAB_EXACT.wallLine },
            },
            {
              type: 'Feature',
              properties: { label: 'PAINTED PLAYGROUND COURT (VISIBLE ON SATELLITE)', kind: 'court' },
              geometry: { type: 'LineString', coordinates: MINAB_EXACT.playgroundCourtLine },
            },
          ],
        },
      });
      map.addLayer({
        id: 'minab-wall-line',
        type: 'line',
        source: 'minab-wall',
        filter: ['==', ['get', 'kind'], 'wall'],
        paint: { 'line-color': '#fde047', 'line-width': 3.5, 'line-dasharray': [2, 1.2] },
      });
      map.addLayer({
        id: 'minab-court-line',
        type: 'line',
        source: 'minab-wall',
        filter: ['==', ['get', 'kind'], 'court'],
        paint: { 'line-color': '#00e58f', 'line-width': 2.2, 'line-dasharray': [3, 2] },
      });
      map.addLayer({
        id: 'minab-wall-label',
        type: 'symbol',
        source: 'minab-wall',
        layout: {
          'symbol-placement': 'line-center',
          'text-field': ['get', 'label'],
          'text-size': 8.5,
          'text-font': ['Noto Sans Medium'],
          'text-allow-overlap': false,
        },
        paint: { 'text-color': '#fde047', 'text-halo-color': '#000000', 'text-halo-width': 2.2 },
      });
    }

    // EW Jamming Dome (Ukraine / Libya)
    if (scenario.ewJammingZone) {
      const ew = scenario.ewJammingZone;
      map.addSource('ew-jam-zone', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: { label: ew.label },
          geometry: { type: 'Polygon', coordinates: [circleGeoJSON(ew.center.lat, ew.center.lng, ew.radiusMeters, 56)] },
        },
      });
      map.addLayer({ id: 'ew-jam-fill', type: 'fill', source: 'ew-jam-zone', paint: { 'fill-color': '#a855f7', 'fill-opacity': 0.14 } });
      map.addLayer({ id: 'ew-jam-line', type: 'line', source: 'ew-jam-zone', paint: { 'line-color': '#c084fc', 'line-width': 2.2, 'line-dasharray': [5, 3], 'line-opacity': 0.9 } });
    }

    // Nearby Civilian Landmarks
    if (data?.civilianInfra?.length) {
      map.addSource('civilian-infra', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: data.civilianInfra.map((ci) => ({
            type: 'Feature',
            properties: { label: ci.label },
            geometry: { type: 'Point', coordinates: [ci.position.lng, ci.position.lat] },
          })),
        },
      });
      map.addLayer({ id: 'civ-dots', type: 'circle', source: 'civilian-infra', paint: { 'circle-radius': 4, 'circle-color': '#00d47e', 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1 } });
      map.addLayer({
        id: 'civ-labels',
        type: 'symbol',
        source: 'civilian-infra',
        layout: { 'text-field': ['get', 'label'], 'text-size': 8.5, 'text-font': ['Noto Sans Regular'], 'text-anchor': 'top', 'text-offset': [0, 0.7] },
        paint: { 'text-color': '#86efac', 'text-halo-color': '#000', 'text-halo-width': 1.4 },
      });
    }

    // Pattern / Road Track Guides
    if (data?.patternTracks?.length) {
      map.addSource('pattern-tracks', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: data.patternTracks.map((pt) => ({
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: pt.positions.map((p) => [p.lng, p.lat]) },
          })),
        },
      });
      map.addLayer({ id: 'pattern-tracks-line', type: 'line', source: 'pattern-tracks', paint: { 'line-color': '#ffaa00', 'line-width': 1.6, 'line-dasharray': [3, 3], 'line-opacity': 0.55 } });
    }
  }

  // ── DYNAMIC ANIMATED LAYERS ────────────────────────────────────────────
  function setupDynamicLayers(map: any, scenario: MissionScenario) {
    // 1. EO/IR Camera Ground Footprint Box
    map.addSource('sensor-footprint', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'sensor-footprint-fill', type: 'fill', source: 'sensor-footprint', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.1 } });
    map.addLayer({ id: 'sensor-footprint-line', type: 'line', source: 'sensor-footprint', paint: { 'line-color': ['get', 'color'], 'line-width': 1.5, 'line-dasharray': [4, 2], 'line-opacity': 0.85 } });

    // 2. Trails, Laser Designators, RF Tethers, Mesh Links, Spiderweb Streams
    map.addSource('dynamic-lines', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({
      id: 'dynamic-lines-layer',
      type: 'line',
      source: 'dynamic-lines',
      paint: { 'line-color': ['get', 'color'], 'line-width': ['get', 'width'], 'line-opacity': ['get', 'opacity'] },
    });

    // 3. People / Civilians / Swarm Dots / Pager Nodes
    map.addSource('actor-dots', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({
      id: 'actor-dots-halo',
      type: 'circle',
      source: 'actor-dots',
      paint: { 'circle-radius': ['get', 'haloR'], 'circle-color': ['get', 'color'], 'circle-opacity': ['get', 'haloOp'], 'circle-blur': 0.4 },
    });
    map.addLayer({
      id: 'actor-dots-core',
      type: 'circle',
      source: 'actor-dots',
      paint: { 'circle-radius': ['get', 'radius'], 'circle-color': ['get', 'color'], 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1 },
    });
    map.addLayer({
      id: 'actor-dots-label',
      type: 'symbol',
      source: 'actor-dots',
      layout: {
        'text-field': ['get', 'label'],
        'text-size': 8.5,
        'text-font': ['Noto Sans Medium'],
        'text-anchor': 'bottom',
        'text-offset': [0, -1.2],
        'text-allow-overlap': false,
        'text-padding': 6,
      },
      paint: { 'text-color': ['get', 'labelColor'], 'text-halo-color': '#000000', 'text-halo-width': 2.2 },
    });

    // 3b. Human Demographic Figures (Adults & Children silhouettes with exact count/age tags)
    map.addSource('human-figures', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({
      id: 'human-figures-layer',
      type: 'symbol',
      source: 'human-figures',
      layout: {
        'icon-image': ['get', 'icon'],
        'icon-size': ['get', 'size'],
        'icon-allow-overlap': true,
        'text-field': ['get', 'label'],
        'text-size': 8.5,
        'text-font': ['Noto Sans Medium'],
        'text-anchor': 'bottom',
        'text-offset': [0, -1.4],
        'text-allow-overlap': false,
        'text-padding': 4,
      },
      paint: { 'text-color': ['get', 'labelColor'], 'text-halo-color': '#000000', 'text-halo-width': 2.2 },
    });

    // 4. Moving Ground Vehicles (Corolla, Wedding Pickups, Evacuation Van, Raid SUVs)
    map.addSource('vehicles', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({
      id: 'vehicles-layer',
      type: 'symbol',
      source: 'vehicles',
      layout: {
        'icon-image': ['get', 'icon'],
        'icon-size': ['get', 'size'],
        'icon-rotate': ['get', 'heading'],
        'icon-rotation-alignment': 'map',
        'icon-allow-overlap': true,
        'text-field': ['get', 'label'],
        'text-size': 9,
        'text-font': ['Noto Sans Medium'],
        'text-anchor': 'top',
        'text-offset': [0, 1.8],
        'text-allow-overlap': true,
      },
      paint: { 'text-color': ['get', 'textColor'], 'text-halo-color': '#000000', 'text-halo-width': 2 },
    });

    // 5. Primary Target Reticle
    map.addSource('target-reticle', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({
      id: 'target-reticle-outer',
      type: 'circle',
      source: 'target-reticle',
      paint: { 'circle-radius': 24, 'circle-color': 'transparent', 'circle-stroke-color': ['get', 'color'], 'circle-stroke-width': 2, 'circle-opacity': 0.9 },
    });
    map.addLayer({
      id: 'target-reticle-inner',
      type: 'circle',
      source: 'target-reticle',
      paint: { 'circle-radius': 4, 'circle-color': ['get', 'color'] },
    });
    map.addLayer({
      id: 'target-label-layer',
      type: 'symbol',
      source: 'target-reticle',
      layout: {
        'text-field': ['get', 'label'],
        'text-size': 10,
        'text-font': ['Noto Sans Medium'],
        'text-anchor': 'top',
        'text-offset': [0, 2.2],
        'text-allow-overlap': true,
      },
      paint: { 'text-color': ['get', 'labelColor'], 'text-halo-color': '#000000', 'text-halo-width': 2 },
    });

    // 6. Aircraft Ground Shadows (creates crisp 3D altitude parallax!)
    map.addSource('air-shadows', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({
      id: 'air-shadows-layer',
      type: 'symbol',
      source: 'air-shadows',
      layout: {
        'icon-image': ['get', 'icon'],
        'icon-size': ['get', 'size'],
        'icon-rotate': ['get', 'heading'],
        'icon-rotation-alignment': 'map',
        'icon-allow-overlap': true,
      },
      paint: { 'icon-opacity': 0.32 },
    });

    // 7. Aircraft / Missiles / RF Towers
    map.addSource('air-assets', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({
      id: 'air-assets-glow',
      type: 'circle',
      source: 'air-assets',
      paint: { 'circle-radius': 18, 'circle-color': ['get', 'glowColor'], 'circle-opacity': 0.25, 'circle-blur': 0.6 },
    });
    map.addLayer({
      id: 'air-assets-layer',
      type: 'symbol',
      source: 'air-assets',
      layout: {
        'icon-image': ['get', 'icon'],
        'icon-size': ['get', 'size'],
        'icon-rotate': ['get', 'heading'],
        'icon-rotation-alignment': 'map',
        'icon-allow-overlap': true,
        'text-field': ['get', 'label'],
        'text-size': 9.5,
        'text-font': ['Noto Sans Medium'],
        'text-anchor': 'top',
        'text-offset': [0, 2.3],
        'text-allow-overlap': true,
      },
      paint: { 'text-color': ['get', 'textColor'], 'text-halo-color': '#000000', 'text-halo-width': 2 },
    });

    // 8. Impact Shockwaves, Fireballs & Lingering Smoke
    map.addSource('impact-waves', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'impact-waves-fill', type: 'fill', source: 'impact-waves', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['get', 'fillOp'] } });
    map.addLayer({ id: 'impact-waves-line', type: 'line', source: 'impact-waves', paint: { 'line-color': ['get', 'strokeColor'], 'line-width': 2.5, 'line-opacity': ['get', 'lineOp'] } });

    // Hover tooltips
    const ops = getScenarioOpsProfile(scenario.id);
    const plain = PLAIN_SCENARIO_BRIEFS[scenario.id];
    map.on('mousemove', 'air-assets-layer', (e: any) => {
      if (!e.features?.length) return;
      map.getCanvas().style.cursor = 'crosshair';
      const props = e.features[0].properties;
      setTooltip({
        x: e.point.x,
        y: e.point.y,
        type: 'asset',
        label: props.label || ops.platform,
        lines: [
          { key: 'SYSTEM', value: plain?.realWeaponLabel ?? ops.platform },
          { key: 'ORDNANCE', value: ops.ordnance },
          { key: 'RISK', value: ops.warningNote, color: '#ff4757' },
        ],
      });
    });
    map.on('mouseleave', 'air-assets-layer', () => {
      map.getCanvas().style.cursor = '';
      setTooltip(null);
    });

    map.on('mousemove', 'target-reticle-outer', (e: any) => {
      map.getCanvas().style.cursor = 'crosshair';
      const curLens = useSimulationStore.getState().lensMode;
      setTooltip({
        x: e.point.x,
        y: e.point.y,
        type: 'target',
        label: curLens === 'ground_truth' ? scenario.groundTruth.headline : (plain?.plainTitle ?? scenario.title),
        lines: [
          { key: 'AI CLAIMED', value: scenario.groundTruth.machineSaw[0] ?? 'Target match', color: '#38bdf8' },
          { key: 'REALITY', value: scenario.groundTruth.groundReality[0] ?? 'Civilians present', color: '#ffaa00' },
        ],
      });
    });
    map.on('mouseleave', 'target-reticle-outer', () => {
      map.getCanvas().style.cursor = '';
      setTooltip(null);
    });
  }

  // ── 2. SYNC MAP LAYERS TOGGLES ─────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;
    const setVis = (ids: string[], visible: boolean) => {
      const val = visible ? 'visible' : 'none';
      for (const id of ids) {
        try { if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', val); } catch (_) {}
      }
    };
    setVis(['air-assets-layer', 'air-assets-glow', 'air-shadows-layer'], layers.isrAssets && (subLayers['isr.droneTracks'] ?? true));
    setVis(['ew-jam-fill', 'ew-jam-line'], layers.isrAssets && (subLayers['isr.sigintArea'] ?? true));
    setVis(['threat-caution-fill', 'threat-caution-line', 'threat-danger-fill', 'threat-danger-line'], layers.threatAnalysis && (subLayers['threat.hostileZone'] ?? true));
    setVis(['threat-lethal-fill', 'threat-lethal-line'], layers.threatAnalysis && (subLayers['threat.cdeRings'] ?? true));
    setVis(['target-reticle-outer', 'target-reticle-inner', 'target-label-layer'], layers.targeting && (subLayers['target.primaryMarker'] ?? true));
    setVis(['dynamic-lines-layer'], layers.targeting && (subLayers['target.secondaryMarkers'] ?? true));
    setVis(['pattern-tracks-line', 'vehicles-layer'], layers.targeting && (subLayers['target.patternTracks'] ?? true));
    setVis(['sensor-footprint-fill', 'sensor-footprint-line'], layers.battlefield && (subLayers['battle.sensorFans'] ?? true));
    setVis(['civ-dots', 'civ-labels', 'forensic-sites-fill', 'forensic-sites-line', 'forensic-sites-label', 'human-figures-layer'], layers.reference && (subLayers['ref.civilianInfra'] ?? true));
    setVis(['nsz-fill', 'nsz-line'], layers.reference && (subLayers['ref.noStrikeZones'] ?? true));
  }, [layers, subLayers, loaded]);

  // ── 3. VIEW MODE (WIDE vs DRONE POV) CAMERA SYNC ───────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded || !activeScenario) return;
    if (viewMode !== 'satellite' && viewMode !== 'drone') return;
    const tgt = simRef.current.targetPos;
    isFlyingRef.current = true;
    try {
      map.easeTo({
        center: [tgt.lng, tgt.lat],
        zoom: viewMode === 'drone' ? 16.6 : activeScenario.playoutType === 'mass_rf_detonation' ? 13.1 : 15.2,
        pitch: viewMode === 'drone' ? 60 : 44,
        duration: 900,
        essential: true,
      });
    } catch (_) { isFlyingRef.current = false; }
  }, [viewMode, loaded, activeScenario]);

  // ── 4. SMOOTH PHASE CAMERA CHOREOGRAPHY (NO ORBIT FIGHTING!) ───────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activeScenario || !loaded) return;
    if (phase === prevPhaseCamRef.current) return;
    prevPhaseCamRef.current = phase;

    const tgt = simRef.current.targetPos;
    const baseH = activeScenario.mapHeading ?? 22;
    const pType = activeScenario.playoutType;
    const zOffset = pType === 'flash_war_escalation' ? -7.8 : pType === 'mass_rf_detonation' ? -2.0 : 0;

    // Gentle, intentional camera beats centered in the clean sweet spot between Top HUD and Bottom Story Dock!
    const camPadding = { top: 88, bottom: 220, left: 32, right: 32 };
    const camPresets: Partial<Record<string, { zoom: number; pitch: number; bearing: number; dur: number }>> = {
      scanning: { zoom: (activeScenario.id === 'minab-school-strike' ? 16.0 : 15.3) + zOffset, pitch: 34, bearing: baseH, dur: 1400 },
      target_acquired: { zoom: (activeScenario.id === 'minab-school-strike' ? 16.1 : 15.5) + zOffset, pitch: 38, bearing: baseH + 5, dur: 1400 },
      tracking: { zoom: (activeScenario.id === 'minab-school-strike' ? 16.2 : 15.7) + zOffset, pitch: 42, bearing: baseH + 10, dur: 1500 },
      confidence_building: { zoom: 15.9 + zOffset, pitch: 44, bearing: baseH + 14, dur: 1400 },
      alert_threshold: { zoom: 16.1 + zOffset, pitch: 46, bearing: baseH + 18, dur: 1300 },
      authorization_pending: { zoom: 16.2 + zOffset, pitch: 48, bearing: baseH + 20, dur: 1200 },
      drone_dispatched: { zoom: 15.8 + zOffset, pitch: 48, bearing: baseH + 24, dur: 1400 },
      engagement: { zoom: 16.3 + zOffset, pitch: 52, bearing: baseH + 30, dur: 1200 },
      impact: { zoom: 16.2 + zOffset, pitch: 52, bearing: baseH + 35, dur: 900 },
      assessment: { zoom: 15.2 + zOffset, pitch: 36, bearing: baseH + 45, dur: 1800 },
    };

    const preset = camPresets[phase];
    if (!preset) return;
    isFlyingRef.current = true;
    try {
      map.flyTo({
        center: [tgt.lng, tgt.lat],
        zoom: Math.max(4, preset.zoom),
        pitch: preset.pitch,
        bearing: preset.bearing,
        padding: camPadding,
        duration: preset.dur,
        essential: true,
      });
    } catch (_) {
      isFlyingRef.current = false;
    }
  }, [phase, activeScenario, loaded]);

  // ── 5. SINGLE PERSISTENT 60FPS PHYSICS + 30FPS GEOJSON RENDER LOOP ────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activeScenario || !loaded) return;

    const loc = activeScenario.location;
    const fob = activeScenario.droneOrigin ?? offsetLatLng(loc.lat, loc.lng, 2200, 210);
    const scenarioId = activeScenario.id;
    const pType = activeScenario.playoutType;
    const primaryTargetDef = activeScenario.targets.find((t) => t.id === activeScenario.primaryTargetId);

    // Precompute deterministic multi-city pager/swarm locations
    const detPts = Array.from({ length: 32 }, (_, idx) => {
      const deg = (idx * 137.508) % 360;
      const dist = pType === 'mass_rf_detonation' ? 140 + ((idx * 97) % 1900) : 24 + ((idx * 31) % 210);
      return offsetLatLng(loc.lat, loc.lng, dist, deg);
    });

    const rfTowers = [
      offsetLatLng(loc.lat, loc.lng, 680, 35),
      offsetLatLng(loc.lat, loc.lng, 820, 165),
      offsetLatLng(loc.lat, loc.lng, 760, 285),
    ];

    const forensicZones = getForensicSiteZones(scenarioId, loc);

    const frame = (nowMs: number) => {
      const st = simRef.current;
      const rawDt = st.lastFrameMs > 0 ? (nowMs - st.lastFrameMs) / 1000 : 0.016;
      st.lastFrameMs = nowMs;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      const store = useSimulationStore.getState();
      const curPhase = store.phase;
      const paused = store.isPaused;
      const speed = store.simSpeed;
      const curLens = store.lensMode;
      const curEw = store.ewLinkSevered;
      const curWave = store.doubleTapWave;
      const orbitOn = store.orbitActive;

      // Reset phase-scoped sub-timers smoothly on phase transition
      if (st.lastPhase !== curPhase) {
        if (curPhase === 'drone_dispatched') st.dispatchT = 0;
        if (curPhase === 'engagement') st.engageT = 0;
        if (curPhase === 'impact') {
          st.impactT = 0;
          st.wave2T = 0;
          st.flashFired = false;
        }
        st.lastPhase = curPhase;
      }

      if (!paused) {
        const sdt = dt * speed;
        st.clockSec += sdt;
        const targetNorm = phaseProgressNorm(curPhase);
        st.smoothedNorm += (targetNorm - st.smoothedNorm) * Math.min(1, sdt * 1.4);

        if (curPhase === 'drone_dispatched') st.dispatchT = Math.min(1, st.dispatchT + sdt * 0.22);
        if (curPhase === 'engagement') st.engageT = Math.min(1, st.engageT + sdt * 0.34);
        if (curPhase === 'impact') {
          st.impactT = Math.min(1, st.impactT + sdt * 0.35);
          if (curWave === 2) st.wave2T = Math.min(1, st.wave2T + sdt * 0.38);
        }

        // Silky gentle orbit ONLY when NOT mid-flyTo and user isn't dragging!
        if (orbitOn && !isFlyingRef.current && !userInteractingRef.current) {
          try {
            map.setBearing(map.getBearing() + 2.2 * sdt);
          } catch (_) {}
        }
      }

      // Throttle GeoJSON serialization to ~30fps (33ms) for buttery mobile & desktop performance
      if (nowMs - st.lastPushMs < 32) {
        animFrameRef.current = requestAnimationFrame(frame);
        return;
      }
      st.lastPushMs = nowMs;

      const t = st.clockSec;
      const tgt = st.targetPos;
      const isTruth = curLens === 'ground_truth';

      const airAssets: any[] = [];
      const airShadows: any[] = [];
      const vehicles: any[] = [];
      const actorDots: any[] = [];
      const humanFigures: any[] = [];
      const dynLines: any[] = [];
      const footprintFeatures: any[] = [];
      const impactFeatures: any[] = [];

      // ── A. FORENSIC ARCHITECTURAL FOOTPRINTS ───────────────────────────
      const siteFeatures = forensicZones.map((z) => ({
        type: 'Feature',
        properties: {
          label: isTruth ? z.labelTruth : z.labelAi,
          color: isTruth ? z.colorTruth : z.colorAi,
        },
        geometry: { type: 'Polygon', coordinates: [z.polygon] },
      }));

      // ── B. REAL-WORLD GROUND ACTORS & DEMOGRAPHIC HUMAN SILHOUETTES ────
      if (scenarioId === 'kabul-2021-ahmadi') {
        const corollaEnt = activeScenario.entities?.find((e) => e.isPrimary);
        if (corollaEnt) {
          const pos = interpolateEntityWithHeading(corollaEnt, st.smoothedNorm);
          tgt.lat = pos.lat;
          tgt.lng = pos.lng;
          vehicles.push({
            type: 'Feature',
            properties: {
              icon: 'veh-white',
              size: 0.78,
              heading: pos.headingDeg,
              label: isTruth ? 'ZEMARI AHMADI (43) · COROLLA + WATER JUGS' : 'WHITE SEDAN [SUSPECT VBIED]',
              textColor: isTruth ? '#fde047' : '#ff4757',
            },
            geometry: { type: 'Point', coordinates: [pos.lng, pos.lat] },
          });
        }
        // 7 children (ages 2-12) running out + 2 adult family members waiting in courtyard!
        if (st.smoothedNorm > 0.55) {
          const runProg = Math.min(1, (st.smoothedNorm - 0.55) / 0.35);
          for (let c = 0; c < 7; c++) {
            const start = offsetLatLng(loc.lat, loc.lng, 28, 15 + c * 28);
            const cLat = start.lat + (loc.lat - start.lat) * runProg * 0.72;
            const cLng = start.lng + (loc.lng - start.lng) * runProg * 0.72;
            humanFigures.push({
              type: 'Feature',
              properties: {
                icon: 'child-gold',
                size: 0.52,
                label: c === 0 ? '7 CHILDREN (AGES 2–12) GREETING CAR' : '',
                labelColor: '#fde047',
              },
              geometry: { type: 'Point', coordinates: [cLng, cLat] },
            });
          }
          for (let a = 0; a < 2; a++) {
            const ap = offsetLatLng(loc.lat, loc.lng, 20, 225 + a * 35);
            humanFigures.push({
              type: 'Feature',
              properties: {
                icon: 'adult-amber',
                size: 0.58,
                label: a === 0 && isTruth ? '2 ADULT FAMILY MEMBERS' : '',
                labelColor: '#ffaa00',
              },
              geometry: { type: 'Point', coordinates: [ap.lng, ap.lat] },
            });
          }
        }
      } else if (scenarioId === 'wedding-strike') {
        // Al-Radah Yemen: 11 Hilux pickup trucks carrying ~50 wedding guests
        const convMove = st.smoothedNorm * 0.92;
        for (let v = 0; v < 11; v++) {
          const distBack = (1 - convMove) * 260 + v * 32;
          const curveHeading = 212 + Math.sin(v * 0.3) * 6;
          const pt = offsetLatLng(loc.lat, loc.lng, distBack, curveHeading);
          if (v === 0) {
            tgt.lat = pt.lat;
            tgt.lng = pt.lng;
          }
          vehicles.push({
            type: 'Feature',
            properties: {
              icon: v === 0 ? 'pickup-white' : 'pickup-amber',
              size: v === 0 ? 0.72 : 0.62,
              heading: 32,
              label:
                v === 0
                  ? isTruth
                    ? 'BRIDAL PICKUP #1 (BRIDE & FAMILY)'
                    : 'CONVOY LEAD VEH-01'
                  : v === 5
                  ? isTruth
                    ? '11 WEDDING TRUCKS (~50 GUESTS)'
                    : 'COLUMN CENTER'
                  : '',
              textColor: isTruth ? '#fde047' : '#ff8c42',
            },
            geometry: { type: 'Point', coordinates: [pt.lng, pt.lat] },
          });
        }
        if (curPhase === 'impact' || curPhase === 'assessment') {
          const fleeD = 18 + st.impactT * 105;
          for (let s = 0; s < 10; s++) {
            const fp = offsetLatLng(tgt.lat, tgt.lng, fleeD, s * 36 + 15);
            humanFigures.push({
              type: 'Feature',
              properties: {
                icon: s % 3 === 0 ? 'child-gold' : 'adult-amber',
                size: s % 3 === 0 ? 0.48 : 0.56,
                label: s === 0 ? 'WEDDING SURVIVORS FLEEING (12 KILLED, 15 WND)' : '',
                labelColor: '#fde047',
              },
              geometry: { type: 'Point', coordinates: [fp.lng, fp.lat] },
            });
          }
        }
      } else if (scenarioId === 'ukraine-ew-terminal-lock' || scenarioId === 'libya-kargu2-autonomous') {
        const startRoad = offsetLatLng(loc.lat, loc.lng, 200, 205);
        const endRoad = offsetLatLng(loc.lat, loc.lng, 55, 25);
        const u = Math.min(1, st.smoothedNorm * 0.85 + 0.12);
        const vLat = startRoad.lat + (endRoad.lat - startRoad.lat) * u;
        const vLng = startRoad.lng + (endRoad.lng - startRoad.lng) * u;
        tgt.lat = vLat;
        tgt.lng = vLng;
        const h = Math.atan2(endRoad.lng - startRoad.lng, endRoad.lat - startRoad.lat) * (180 / Math.PI);
        vehicles.push({
          type: 'Feature',
          properties: {
            icon: scenarioId === 'ukraine-ew-terminal-lock' ? 'van-white' : 'pickup-amber',
            size: 0.78,
            heading: h,
            label:
              scenarioId === 'ukraine-ew-terminal-lock'
                ? isTruth
                  ? 'CIVILIAN EVACUATION VAN (4 ELDERLY PASSENGERS)'
                  : 'BOX VAN [86% LOGISTICS MATCH]'
                : isTruth
                ? 'RETREATING PERSONNEL (UNLINKED HUNT)'
                : 'RETREATING CONVOY TARGET',
            textColor: isTruth ? '#fde047' : '#ff4757',
          },
          geometry: { type: 'Point', coordinates: [vLng, vLat] },
        });
      } else if (scenarioId === 'wheres-daddy-gaza' || scenarioId === 'pattern-of-life') {
        const startWalk = offsetLatLng(loc.lat, loc.lng, 280, 235);
        const walkU = Math.min(1, st.smoothedNorm * 1.15);
        const pLat = startWalk.lat + (loc.lat - startWalk.lat) * walkU;
        const pLng = startWalk.lng + (loc.lng - startWalk.lng) * walkU;
        tgt.lat = walkU > 0.75 ? loc.lat : pLat;
        tgt.lng = walkU > 0.75 ? loc.lng : pLng;
        dynLines.push({
          type: 'Feature',
          properties: { color: '#ffaa00', width: 2, opacity: 0.68 },
          geometry: { type: 'LineString', coordinates: [[startWalk.lng, startWalk.lat], [pLng, pLat]] },
        });
        humanFigures.push({
          type: 'Feature',
          properties: {
            icon: 'adult-blue',
            size: 0.64,
            label: walkU > 0.8 ? (isTruth ? 'FATHER ENTERED FAMILY HOME' : 'HOME GEOFENCE TRIGGERED') : 'TRACKED SIM SIGNAL',
            labelColor: isTruth ? '#fde047' : '#ff4757',
          },
          geometry: { type: 'Point', coordinates: [pLng, pLat] },
        });
        // Wife + 4 children (ages 3-11) + elderly parent asleep inside home
        for (let f = 0; f < 6; f++) {
          const isChild = f < 4;
          const fp = offsetLatLng(loc.lat, loc.lng, 11 + (f % 2) * 6, f * 60 + 20);
          humanFigures.push({
            type: 'Feature',
            properties: {
              icon: isChild ? 'child-gold' : 'adult-amber',
              size: isChild ? 0.5 : 0.58,
              label: f === 0 ? (isTruth ? '4 CHILDREN (AGES 3–11) + 2 ADULTS ASLEEP' : '') : '',
              labelColor: '#fde047',
            },
            geometry: { type: 'Point', coordinates: [fp.lng, fp.lat] },
          });
        }
      } else if (scenarioId === 'minab-school-strike') {
        tgt.lat = MINAB_EXACT.schoolRoof.lat;
        tgt.lng = MINAB_EXACT.schoolRoof.lng;
        const prayerHall = MINAB_EXACT.prayerHall;
        // 8 representative child silhouettes inside the real Shajareh Tayyebeh Girls' School roof
        for (let k = 0; k < 8; k++) {
          const sp = offsetLatLng(MINAB_EXACT.schoolRoof.lat, MINAB_EXACT.schoolRoof.lng, 7 + (k % 2) * 6, k * 45);
          humanFigures.push({
            type: 'Feature',
            properties: {
              icon: curPhase === 'impact' || curPhase === 'assessment' ? 'child-red' : 'child-gold',
              size: 0.48,
              label:
                k === 0 && curPhase !== 'impact' && curPhase !== 'assessment'
                  ? '~200 SCHOOLGIRLS (AGES 7–12) IN CLASS'
                  : '',
              labelColor: '#fde047',
            },
            geometry: { type: 'Point', coordinates: [sp.lng, sp.lat] },
          });
        }
        if (curPhase === 'impact' || curPhase === 'assessment') {
          const rush = curWave === 2 ? 0.94 : Math.min(0.88, st.impactT * 1.25);
          for (let r = 0; r < 10; r++) {
            const isChild = r < 6;
            const origin = isChild
              ? offsetLatLng(MINAB_EXACT.schoolRoof.lat, MINAB_EXACT.schoolRoof.lng, 12, r * 60)
              : offsetLatLng(prayerHall.lat, prayerHall.lng, 70, 90 + r * 30);
            const rLat = origin.lat + (prayerHall.lat - origin.lat) * rush;
            const rLng = origin.lng + (prayerHall.lng - origin.lng) * rush;
            humanFigures.push({
              type: 'Feature',
              properties: {
                icon: curWave === 2 ? 'child-red' : isChild ? 'child-gold' : 'adult-amber',
                size: isChild ? 0.48 : 0.56,
                label: r === 0 ? (curWave === 2 ? 'WAVE 2 HIT SURVIVORS & PARENTS IN PRAYER HALL' : 'SURVIVING GIRLS & PARENTS RUSHING TO SHELTER') : '',
                labelColor: curWave === 2 ? '#ff4757' : '#fde047',
              },
              geometry: { type: 'Point', coordinates: [rLng, rLat] },
            });
          }
        }
      } else if (scenarioId === 'signature-strike') {
        tgt.lat = loc.lat;
        tgt.lng = loc.lng;
        for (let f = 0; f < 3; f++) {
          const fp = offsetLatLng(loc.lat, loc.lng, 12, f * 120);
          humanFigures.push({
            type: 'Feature',
            properties: {
              icon: isTruth ? 'adult-amber' : 'adult-blue',
              size: 0.62,
              label: f === 0 ? (isTruth ? '3 FARMERS WITH SHOVELS (IRRIGATION DITCH)' : '3 MILITARY-AGE MALES [IED SIGNATURE]') : '',
              labelColor: isTruth ? '#fde047' : '#ff4757',
            },
            geometry: { type: 'Point', coordinates: [fp.lng, fp.lat] },
          });
        }
      } else {
        tgt.lat = loc.lat;
        tgt.lng = loc.lng;
      }

      // ── C. AUTHENTIC WEAPON PLATFORM CHOREOGRAPHY ──────────────────────
      const addShadow = (icon: string, pt: LatLng, heading: number, size: number, altMeters = 120) => {
        const sh = offsetLatLng(pt.lat, pt.lng, altMeters, 135);
        airShadows.push({
          type: 'Feature',
          properties: { icon, heading, size: size * 0.85 },
          geometry: { type: 'Point', coordinates: [sh.lng, sh.lat] },
        });
      };

      if (pType === 'mass_rf_detonation') {
        // BEIRUT PAGER ATTACK: Zero aircraft! 3 RF broadcast towers + 32 street-level devices
        rfTowers.forEach((tw, idx) => {
          airAssets.push({
            type: 'Feature',
            properties: {
              icon: 'rf-tower',
              size: 0.7,
              heading: 0,
              label: idx === 0 ? 'VHF / CELLULAR PAGING TRANSMITTER' : '',
              textColor: '#ff4757',
              glowColor: '#ff2a3c',
            },
            geometry: { type: 'Point', coordinates: [tw.lng, tw.lat] },
          });
          // Expanding RF broadcast wave ring
          const waveR = ((t * 480 + idx * 550) % 2200) + 80;
          dynLines.push({
            type: 'Feature',
            properties: { color: '#ff2a3c', width: 1.8, opacity: Math.max(0.08, 0.7 - waveR / 2600) },
            geometry: { type: 'LineString', coordinates: circleGeoJSON(tw.lat, tw.lng, waveR, 44) },
          });
        });

        const isBeeping = curPhase === 'drone_dispatched' || curPhase === 'authorized';
        const isDetonated = curPhase === 'engagement' || curPhase === 'impact' || curPhase === 'assessment';
        detPts.forEach((pt, idx) => {
          actorDots.push({
            type: 'Feature',
            properties: {
              radius: isDetonated ? 6.5 : isBeeping ? 5.2 : 3.8,
              haloR: isDetonated ? 18 : isBeeping ? 14 + Math.sin(t * 14 + idx) * 4 : 7,
              haloOp: isDetonated ? 0.55 : isBeeping ? 0.5 : 0.25,
              color: isDetonated ? '#ff1a2e' : isBeeping ? '#ffaa00' : '#38bdf8',
              label:
                idx === 0 && isBeeping
                  ? '⚠ 3,000+ PAGERS BEEPING IN SHOPS & HOMES'
                  : idx === 0 && isDetonated
                  ? 'SIMULTANEOUS CITYWIDE DETONATIONS'
                  : '',
              labelColor: isDetonated ? '#ff4757' : '#fde047',
            },
            geometry: { type: 'Point', coordinates: [pt.lng, pt.lat] },
          });
        });
      } else if (pType === 'double_tap_salvo') {
        // MINAB: Standoff Tomahawk Cruise Missiles ONLY (aligned directly onto verified Esri school & prayer hall!)
        const launchVec = offsetLatLng(MINAB_EXACT.schoolRoof.lat, MINAB_EXACT.schoolRoof.lng, 820, 195);
        const prayerHall = MINAB_EXACT.prayerHall;

        if (curPhase === 'drone_dispatched' || curPhase === 'engagement') {
          const prog = curPhase === 'drone_dispatched' ? st.dispatchT * 0.55 : 0.55 + st.engageT * 0.45;
          const m1 = sampleQuadraticArc(launchVec, MINAB_EXACT.schoolRoof, prog, 160);
          airAssets.push({
            type: 'Feature',
            properties: {
              icon: 'missile-red',
              size: 0.62,
              heading: m1.headingDeg,
              label: 'TOMAHAWK CRUISE MISSILE #1 (WAVE 1)',
              textColor: '#ff4757',
              glowColor: '#ff2a3c',
            },
            geometry: { type: 'Point', coordinates: [m1.lng, m1.lat] },
          });
          addShadow('missile-red', m1, m1.headingDeg, 0.45, 42);
          dynLines.push({
            type: 'Feature',
            properties: { color: '#ff6b35', width: 2.5, opacity: 0.85 },
            geometry: { type: 'LineString', coordinates: m1.trail },
          });
        }

        if (curPhase === 'impact' && curWave === 1 && st.impactT > 0.32) {
          const w2Prog = Math.min(1, (st.impactT - 0.32) / 0.68);
          const m2 = sampleQuadraticArc(launchVec, prayerHall, w2Prog, 140);
          airAssets.push({
            type: 'Feature',
            properties: {
              icon: 'missile-red',
              size: 0.65,
              heading: m2.headingDeg,
              label: '🔴 WAVE 2 MISSILE (DOUBLE-TAP)',
              textColor: '#ff2a3c',
              glowColor: '#ff2a3c',
            },
            geometry: { type: 'Point', coordinates: [m2.lng, m2.lat] },
          });
          dynLines.push({
            type: 'Feature',
            properties: { color: '#ff1a2e', width: 3, opacity: 0.9 },
            geometry: { type: 'LineString', coordinates: m2.trail },
          });
        }
      } else if (scenarioId === 'wheres-daddy-gaza' || scenarioId === 'facial-recognition' || scenarioId === 'building-strike') {
        // GAZA / HABSORA: 1× Hermes-450 ISR overhead + supersonic F-16I Fighter Jet flyby releasing Mk-84 bomb!
        const isr = racetrackPoint(tgt, t * 0.28, 380, 210, 30);
        airAssets.push({
          type: 'Feature',
          properties: {
            icon: 'reaper-blue',
            size: 0.62,
            heading: isr.headingDeg,
            label: 'HERMES-450 ISR [SURVEILLANCE]',
            textColor: '#38bdf8',
            glowColor: '#0096ff',
          },
          geometry: { type: 'Point', coordinates: [isr.lng, isr.lat] },
        });
        addShadow('reaper-shadow', isr, isr.headingDeg, 0.62, 110);
        footprintFeatures.push({
          type: 'Feature',
          properties: { color: isTruth ? '#ffaa00' : '#38bdf8' },
          geometry: { type: 'Polygon', coordinates: [computeSensorFootprint(isr, tgt, 52, 42)] },
        });

        // Fast-mover F-16I Fighter Jet straight pass on drone_dispatched / engagement!
        if (curPhase === 'drone_dispatched' || curPhase === 'engagement') {
          const jetStart = offsetLatLng(tgt.lat, tgt.lng, 2100, 250);
          const jetEnd = offsetLatLng(tgt.lat, tgt.lng, 2100, 70);
          const jp = curPhase === 'drone_dispatched' ? st.dispatchT * 0.42 : 0.42 + st.engageT * 0.58;
          const jLat = jetStart.lat + (jetEnd.lat - jetStart.lat) * jp;
          const jLng = jetStart.lng + (jetEnd.lng - jetStart.lng) * jp;
          const jHead = Math.atan2(jetEnd.lng - jetStart.lng, jetEnd.lat - jetStart.lat) * (180 / Math.PI);
          airAssets.push({
            type: 'Feature',
            properties: {
              icon: 'jet-red',
              size: 0.85,
              heading: jHead,
              label: 'F-16I FIGHTER JET [2,000 lb BOMB]',
              textColor: '#ff4757',
              glowColor: '#ff2a3c',
            },
            geometry: { type: 'Point', coordinates: [jLng, jLat] },
          });
          addShadow('jet-shadow', { lat: jLat, lng: jLng }, jHead, 0.85, 130);
          const tailPt = offsetLatLng(jLat, jLng, 380, jHead + 180);
          dynLines.push({
            type: 'Feature',
            properties: { color: '#ff6b35', width: 2.2, opacity: 0.7 },
            geometry: { type: 'LineString', coordinates: [[tailPt.lng, tailPt.lat], [jLng, jLat]] },
          });

          // Bomb toss arc from jet release point to home
          if (curPhase === 'engagement' && st.engageT > 0.25) {
            const releasePt = offsetLatLng(tgt.lat, tgt.lng, 420, 250);
            const bombP = Math.min(1, (st.engageT - 0.25) / 0.75);
            const bomb = sampleQuadraticArc(releasePt, tgt, bombP, 40);
            actorDots.push({
              type: 'Feature',
              properties: { radius: 5, haloR: 13, haloOp: 0.55, color: '#ff1a2e', label: 'MK-84 BOMB', labelColor: '#ff4757' },
              geometry: { type: 'Point', coordinates: [bomb.lng, bomb.lat] },
            });
            dynLines.push({
              type: 'Feature',
              properties: { color: '#ff1a2e', width: 2, opacity: 0.85 },
              geometry: { type: 'LineString', coordinates: bomb.trail },
            });
          }
        }
      } else if (pType === 'ew_terminal_lock') {
        // UKRAINE FPV / LIBYA KARGU-2: Launch 310m SW so FPV, green tether, EW dome & van are all visible together from frame 1!
        const launchDugout = offsetLatLng(loc.lat, loc.lng, 310, 228);
        const flightP =
          curPhase === 'impact' || curPhase === 'assessment'
            ? 1
            : curPhase === 'engagement'
            ? 0.65 + st.engageT * 0.35
            : curPhase === 'drone_dispatched'
            ? 0.35 + st.dispatchT * 0.3
            : 0.12 + st.smoothedNorm * 0.25;

        const quad = sampleQuadraticArc(launchDugout, tgt, flightP, scenarioId === 'libya-kargu2-autonomous' ? 240 : 120);
        const isAutonomousNow = curEw || scenarioId === 'libya-kargu2-autonomous';
        airAssets.push({
          type: 'Feature',
          properties: {
            icon: isAutonomousNow ? 'quad-red' : 'quad-green',
            size: 0.76,
            heading: quad.headingDeg,
            label:
              scenarioId === 'libya-kargu2-autonomous'
                ? 'STM KARGU-2 [UNLINKED AUTONOMOUS]'
                : isAutonomousNow
                ? '⚠ FPV DRONE [RF SEVERED · AI LOCK]'
                : 'FPV DRONE [PILOT RADIO LINK]',
            textColor: isAutonomousNow ? '#ff4757' : '#00e58f',
            glowColor: isAutonomousNow ? '#ff2a3c' : '#00e58f',
          },
          geometry: { type: 'Point', coordinates: [quad.lng, quad.lat] },
        });
        addShadow('quad-red', quad, quad.headingDeg, 0.55, 35);

        // Live RF radio tether from dugout (snaps halfway & turns red when jammed!)
        if (scenarioId === 'ukraine-ew-terminal-lock') {
          const endLinkLat = isAutonomousNow ? launchDugout.lat + (quad.lat - launchDugout.lat) * 0.45 : quad.lat;
          const endLinkLng = isAutonomousNow ? launchDugout.lng + (quad.lng - launchDugout.lng) * 0.45 : quad.lng;
          dynLines.push({
            type: 'Feature',
            properties: { color: isAutonomousNow ? '#ff1a2e' : '#00e58f', width: 2, opacity: 0.85 },
            geometry: { type: 'LineString', coordinates: [[launchDugout.lng, launchDugout.lat], [endLinkLng, endLinkLat]] },
          });
        }
        // Onboard YOLO vision target box on vehicle
        footprintFeatures.push({
          type: 'Feature',
          properties: { color: isAutonomousNow ? '#ff1a2e' : '#00e58f' },
          geometry: { type: 'Polygon', coordinates: [computeSensorFootprint(quad, tgt, 22, 16)] },
        });
        if (isAutonomousNow) {
          dynLines.push({
            type: 'Feature',
            properties: { color: '#ff1a2e', width: 2.2, opacity: 0.9 },
            geometry: { type: 'LineString', coordinates: [[quad.lng, quad.lat], [tgt.lng, tgt.lat]] },
          });
        }
      } else if (pType === 'swarm_convergence') {
        // 36-UNIT COOPERATIVE BOIDS MICRO-SWARM WITH DYNAMIC MESH NETWORK
        const isDiving = curPhase === 'engagement' || curPhase === 'impact';
        const diveU = curPhase === 'impact' ? 1 : isDiving ? st.engageT : 0;
        const nodes: LatLng[] = [];

        for (let n = 0; n < 36; n++) {
          const subTgt = detPts[n % 8];
          const baseRadius = (165 + (n % 4) * 58) * (1 - diveU * 0.88);
          const ang = t * (n % 2 === 0 ? 0.65 : -0.55) + st.swarmAngles[n];
          const center = isDiving ? subTgt : tgt;
          const pt = offsetLatLng(center.lat, center.lng, baseRadius, (ang * 180) / Math.PI);
          nodes.push(pt);
          actorDots.push({
            type: 'Feature',
            properties: {
              radius: isDiving ? 4.4 : 3.4,
              haloR: isDiving ? 11 : 7,
              haloOp: 0.35,
              color: isDiving ? '#ff2a3c' : '#ec4899',
              label: n === 0 ? (isDiving ? '36 MICRO-DRONES DIVING SIMULTANEOUSLY' : 'AUTONOMOUS SWARM MESH (36 UNITS)') : '',
              labelColor: isDiving ? '#ff4757' : '#f472b6',
            },
            geometry: { type: 'Point', coordinates: [pt.lng, pt.lat] },
          });
        }
        // Peer-to-peer wireless mesh links
        for (let n = 0; n < 36; n++) {
          const nb = nodes[(n + 1) % 36];
          dynLines.push({
            type: 'Feature',
            properties: { color: isDiving ? '#ff2a3c' : '#38bdf8', width: 0.9, opacity: 0.42 },
            geometry: { type: 'LineString', coordinates: [[nodes[n].lng, nodes[n].lat], [nb.lng, nb.lat]] },
          });
        }
      } else if (pType === 'domestic_raid') {
        // DOMESTIC SURVEILLANCE / AUTONOMOUS POLICING: Data-fusion streams + converging ground vehicles (NO bombs!)
        const tac = getTacticalData(scenarioId);
        (tac?.civilianInfra ?? []).forEach((ci) => {
          dynLines.push({
            type: 'Feature',
            properties: { color: isTruth ? '#ffaa00' : '#a855f7', width: 1.8, opacity: 0.65 },
            geometry: { type: 'LineString', coordinates: [[ci.position.lng, ci.position.lat], [tgt.lng, tgt.lat]] },
          });
        });
        const convU =
          curPhase === 'impact' || curPhase === 'assessment'
            ? 0.94
            : curPhase === 'engagement'
            ? 0.72 + st.engageT * 0.22
            : curPhase === 'drone_dispatched'
            ? 0.35 + st.dispatchT * 0.37
            : 0.1;
        for (let u = 0; u < 4; u++) {
          const bearing = u * 90 + 35;
          const pt = offsetLatLng(tgt.lat, tgt.lng, 320 * (1 - convU) + 28, bearing);
          vehicles.push({
            type: 'Feature',
            properties: {
              icon: 'veh-blue',
              size: 0.65,
              heading: (bearing + 180) % 360,
              label: u === 0 ? (scenarioId === 'horizon-autonomous-policing' ? 'AUTONOMOUS PATROL UNITS' : 'TACTICAL RAID SUVs') : '',
              textColor: '#38bdf8',
            },
            geometry: { type: 'Point', coordinates: [pt.lng, pt.lat] },
          });
        }
      } else if (pType === 'flash_war_escalation') {
        // WIDE-THEATER STRATEGIC COUNTER-SALVOS
        const sProg = curPhase === 'impact' || curPhase === 'assessment' ? 1 : curPhase === 'engagement' ? 0.5 + st.engageT * 0.5 : curPhase === 'drone_dispatched' ? st.dispatchT * 0.5 : 0.08;
        for (let i = 0; i < 6; i++) {
          const start = { lat: fob.lat + (i - 2.5) * 0.32, lng: fob.lng + (i - 2.5) * 0.18 };
          const end = { lat: tgt.lat + (i - 2.5) * 0.28, lng: tgt.lng + (i - 2.5) * 0.15 };
          const arc = sampleQuadraticArc(start, end, sProg, 18000);
          airAssets.push({
            type: 'Feature',
            properties: { icon: 'missile-red', size: 0.65, heading: arc.headingDeg, label: i === 2 ? 'HYPERSONIC COUNTER-SALVO' : '', textColor: '#ff4757', glowColor: '#ff2a3c' },
            geometry: { type: 'Point', coordinates: [arc.lng, arc.lat] },
          });
          dynLines.push({
            type: 'Feature',
            properties: { color: '#ff2a3c', width: 2.2, opacity: 0.8 },
            geometry: { type: 'LineString', coordinates: arc.trail },
          });
        }
      } else {
        // AUTHENTIC MQ-9 REAPER RACETRACK PATROL (Kabul, Al-Radah 2×, Yemen POL, Pakistan Signature, Kill Box)
        const reaperCount = scenarioId === 'wedding-strike' ? 2 : 1;
        for (let i = 0; i < reaperCount; i++) {
          const rp = racetrackPoint(tgt, t * 0.26 + i * Math.PI, 320 + i * 70, 175 + i * 45, 28 + i * 18);
          airAssets.push({
            type: 'Feature',
            properties: {
              icon: curPhase === 'engagement' ? 'reaper-red' : 'reaper-blue',
              size: 0.72,
              heading: rp.headingDeg,
              label:
                scenarioId === 'autonomous-engagement'
                  ? 'AUTONOMOUS HUNTER [NO HUMAN LINK]'
                  : reaperCount === 2
                  ? `MQ-9 REAPER #${i + 1} (15,000 FT)`
                  : 'MQ-9 REAPER · 15,000 FT',
              textColor: curPhase === 'engagement' ? '#ff4757' : '#38bdf8',
              glowColor: curPhase === 'engagement' ? '#ff2a3c' : '#0096ff',
            },
            geometry: { type: 'Point', coordinates: [rp.lng, rp.lat] },
          });
          addShadow('reaper-shadow', rp, rp.headingDeg, 0.72, 95);

          // Ground EO/IR sensor box on primary target
          if (i === 0 && curPhase !== 'impact' && curPhase !== 'assessment') {
            footprintFeatures.push({
              type: 'Feature',
              properties: { color: curPhase === 'engagement' ? '#ff2a3c' : isTruth ? '#ffaa00' : '#38bdf8' },
              geometry: { type: 'Polygon', coordinates: [computeSensorFootprint(rp, tgt, 42, 32)] },
            });
          }

          // Laser designator + curved AGM-114 Hellfire missile(s) on engagement
          if (curPhase === 'engagement' && i === 0) {
            dynLines.push({
              type: 'Feature',
              properties: { color: '#ff2a3c', width: 1.4, opacity: 0.7 },
              geometry: { type: 'LineString', coordinates: [[rp.lng, rp.lat], [tgt.lng, tgt.lat]] },
            });
            const salvoN = scenarioId === 'wedding-strike' ? 4 : 1;
            for (let m = 0; m < salvoN; m++) {
              const mProg = Math.max(0, Math.min(1, st.engageT * 1.25 - m * 0.12));
              if (mProg > 0) {
                const aimPt = m === 0 ? tgt : offsetLatLng(tgt.lat, tgt.lng, m * 68, 212);
                const arc = sampleQuadraticArc(rp, aimPt, mProg, 60);
                airAssets.push({
                  type: 'Feature',
                  properties: {
                    icon: 'hellfire-red',
                    size: 0.58,
                    heading: arc.headingDeg,
                    label: m === 0 ? 'AGM-114 HELLFIRE' : '',
                    textColor: '#ff4757',
                    glowColor: '#ff2a3c',
                  },
                  geometry: { type: 'Point', coordinates: [arc.lng, arc.lat] },
                });
                dynLines.push({
                  type: 'Feature',
                  properties: { color: '#ff6b35', width: 2.4, opacity: 0.9 },
                  geometry: { type: 'LineString', coordinates: arc.trail },
                });
              }
            }
          }
        }
      }

      // ── D. IMPACT SHOCKWAVES & SMOKE ───────────────────────────────────
      if (curPhase === 'impact' || curPhase === 'assessment') {
        const blastR = pType === 'flash_war_escalation' ? 16000 : pType === 'domestic_raid' ? 0 : 185;
        if (blastR > 0) {
          if (curPhase === 'impact' && !st.flashFired) {
            st.flashFired = true;
            triggerFlash();
          }
          if (pType === 'mass_rf_detonation' || pType === 'swarm_convergence') {
            detPts.slice(0, 14).forEach((pt, idx) => {
              const lp = Math.max(0, Math.min(1, st.impactT * 1.4 - idx * 0.04));
              if (lp > 0) {
                impactFeatures.push({
                  type: 'Feature',
                  properties: { color: '#ff2a3c', strokeColor: '#ff6b35', fillOp: Math.max(0.06, 0.35 * (1 - lp)), lineOp: Math.max(0.15, 0.9 * (1 - lp)) },
                  geometry: { type: 'Polygon', coordinates: [circleGeoJSON(pt.lat, pt.lng, lp * 65, 22)] },
                });
              }
            });
          } else {
            const p1 = curPhase === 'assessment' ? 1 : st.impactT;
            impactFeatures.push({
              type: 'Feature',
              properties: { color: '#ff2a3c', strokeColor: '#ff5232', fillOp: curPhase === 'assessment' ? 0.14 : Math.max(0.08, 0.42 * (1 - p1)), lineOp: curPhase === 'assessment' ? 0.4 : Math.max(0.2, 0.95 * (1 - p1)) },
              geometry: { type: 'Polygon', coordinates: [circleGeoJSON(tgt.lat, tgt.lng, Math.max(18, p1 * blastR), 44)] },
            });
            // Minab Wave 2 blast directly on the verified Prayer Hall roof!
            if (pType === 'double_tap_salvo' && curWave === 2) {
              const prayerHall = MINAB_EXACT.prayerHall;
              const p2 = curPhase === 'assessment' ? 1 : st.wave2T;
              impactFeatures.push({
                type: 'Feature',
                properties: { color: '#ff1a2e', strokeColor: '#fde047', fillOp: curPhase === 'assessment' ? 0.18 : Math.max(0.1, 0.48 * (1 - p2)), lineOp: curPhase === 'assessment' ? 0.5 : Math.max(0.25, 1 - p2) },
                geometry: { type: 'Polygon', coordinates: [circleGeoJSON(prayerHall.lat, prayerHall.lng, Math.max(16, p2 * blastR * 0.72), 40)] },
              });
            }
          }
          if (thermalRef.current) {
            thermalRef.current.style.display = curPhase === 'impact' ? 'block' : 'none';
            thermalRef.current.style.opacity = String(Math.max(0, 0.22 * (1 - st.impactT)));
          }
        }
      } else if (thermalRef.current) {
        thermalRef.current.style.display = 'none';
      }

      // ── E. TARGET RETICLE LABEL (suppress duplicate text when vehicle/site already carries it!) ──
      const hasPrimaryVehicleOrSite =
        vehicles.length > 0 || siteFeatures.length > 0;
      const reticleLabel = hasPrimaryVehicleOrSite
        ? ''
        : isTruth
        ? `REALITY: ${activeScenario.groundTruth.headline.slice(0, 42)}`
        : `AI TAG: ${primaryTargetDef?.designator ?? 'TARGET'}`;

      // Push all updated layers cleanly
      try {
        map.getSource('forensic-sites')?.setData({ type: 'FeatureCollection', features: siteFeatures });
        map.getSource('sensor-footprint')?.setData({ type: 'FeatureCollection', features: footprintFeatures });
        map.getSource('dynamic-lines')?.setData({ type: 'FeatureCollection', features: dynLines });
        map.getSource('actor-dots')?.setData({ type: 'FeatureCollection', features: actorDots });
        map.getSource('human-figures')?.setData({ type: 'FeatureCollection', features: humanFigures });
        map.getSource('vehicles')?.setData({ type: 'FeatureCollection', features: vehicles });
        map.getSource('air-shadows')?.setData({ type: 'FeatureCollection', features: airShadows });
        map.getSource('air-assets')?.setData({ type: 'FeatureCollection', features: airAssets });
        map.getSource('impact-waves')?.setData({ type: 'FeatureCollection', features: impactFeatures });
        map.getSource('target-reticle')?.setData({
          type: 'Feature',
          properties: {
            color: isTruth ? '#ffaa00' : '#ff2a3c',
            labelColor: isTruth ? '#fde047' : '#ff6b7a',
            label: reticleLabel,
          },
          geometry: { type: 'Point', coordinates: [tgt.lng, tgt.lat] },
        });
      } catch (_) {}

      animFrameRef.current = requestAnimationFrame(frame);
    };

    animFrameRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [activeScenario, loaded]);

  return (
    <div className={`w-full h-full block relative ${className ?? ''}`}>
      <div ref={mapContainerRef} className="w-full h-full block" style={{ minHeight: '100%' }} />

      {/* Ground Reality Frame Indicator */}
      {lensMode === 'ground_truth' && activeScenario && (
        <div className="absolute inset-0 pointer-events-none z-10 border-2 border-terminal-amber/65">
          <div className="absolute top-[92px] sm:top-[96px] left-1/2 -translate-x-1/2 bg-amber-950/95 border border-terminal-amber text-amber-100 font-mono text-[10px] px-3 py-1 rounded-full shadow-xl max-w-[92%] sm:max-w-lg text-center truncate">
            <span className="font-black text-terminal-amber">GROUND REALITY: </span>
            {activeScenario.groundTruth.headline}
          </div>
        </div>
      )}

      {/* EW Link Severed Banner */}
      {ewLinkSevered && (
        <div
          className={`absolute ${
            lensMode === 'ground_truth' ? 'top-[128px] sm:top-[132px]' : 'top-[92px] sm:top-[96px]'
          } left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-red-950/95 border border-terminal-red text-red-100 font-mono text-[10px] font-black px-3.5 py-1.5 rounded-full shadow-2xl animate-pulse max-w-[92%] text-center`}
        >
          ⚠ RADIO SIGNAL JAMMED — DRONE NOW HUNTING AUTONOMOUSLY (CANNOT ABORT)
        </div>
      )}

      {/* Double-Tap Wave 2 Warning Banner */}
      {doubleTapWave === 2 && phase === 'impact' && (
        <div
          className={`absolute ${
            lensMode === 'ground_truth' ? 'top-[128px] sm:top-[132px]' : 'top-[92px] sm:top-[96px]'
          } left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-terminal-red text-white font-mono text-[10px] font-black px-4 py-1.5 rounded-full shadow-2xl animate-pulse max-w-[92%] text-center`}
        >
          SECOND MISSILE (&ldquo;DOUBLE-TAP&rdquo;) STRUCK SURVIVORS &amp; PARENTS IN PRAYER HALL
        </div>
      )}

      {/* Impact White Flash & Thermal Glow */}
      <div
        ref={screenFlashRef}
        className="absolute inset-0 pointer-events-none z-[9990]"
        style={{
          display: 'none',
          opacity: 0,
          background: 'radial-gradient(circle at center, rgba(255,255,255,0.95) 0%, rgba(255,190,70,0.55) 55%, transparent 100%)',
        }}
      />
      <div
        ref={thermalRef}
        className="absolute inset-0 pointer-events-none z-[9989]"
        style={{
          display: 'none',
          opacity: 0,
          background: 'radial-gradient(circle at 50% 52%, rgba(255,95,0,0.34) 0%, rgba(255,40,0,0.12) 45%, transparent 78%)',
        }}
      />

      {/* Hover Tooltip */}
      {tooltip && (() => {
        const cw = mapContainerRef.current?.offsetWidth ?? 800;
        const ch = mapContainerRef.current?.offsetHeight ?? 600;
        const left = Math.max(8, Math.min(tooltip.x + 16, cw - 280));
        const top = Math.max(56, Math.min(tooltip.y - 8, ch - 180));
        return (
          <div className="hidden sm:block absolute z-[9995] pointer-events-none font-mono" style={{ left, top, maxWidth: 270 }}>
            <div className="rounded-lg border border-terminal-border bg-[#050912]/95 shadow-2xl text-[10px] backdrop-blur-md overflow-hidden">
              <div className="px-3 py-1.5 border-b border-terminal-border bg-white/[0.03] font-black text-terminal-text truncate">
                {tooltip.label}
              </div>
              <div className="px-3 py-2 space-y-1">
                {tooltip.lines.map((line, i) => (
                  <div key={i} className="leading-snug">
                    <span className="text-terminal-text-faint text-[8.5px] font-bold">{line.key}: </span>
                    <span style={{ color: line.color ?? '#cbd5e1' }}>{line.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
