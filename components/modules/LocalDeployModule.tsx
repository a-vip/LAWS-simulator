'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { offsetLatLng } from '@/lib/tacticalData';
import { CAPITAL_PRESETS, type CapitalPreset } from '@/lib/engine/capitalPois';
import { IHLPolicyModal } from '@/components/IHLPolicyModal';
import {
  MapPin,
  Search,
  AlertTriangle,
  School,
  Hospital,
  Building2,
  Share2,
  Check,
  Scale,
  Crosshair,
  Loader2,
  Cpu,
  Link2,
} from 'lucide-react';
import clsx from 'clsx';

type CityPreset = Omit<CapitalPreset, 'pois'> & { pois?: CapitalPreset['pois'] };

const PRESET_CITIES: CityPreset[] = CAPITAL_PRESETS;

type WarfareModelId = 'habsora' | 'lavender' | 'swarm_rf';

interface WarfareModel {
  id: WarfareModelId;
  name: string;
  badge: string;
  accent: string;
  radiusMeters: number;
  source: string;
  description: string;
  strikeCount: number;
  blastRadiusM: number;
}

const WARFARE_MODELS: WarfareModel[] = [
  {
    id: 'habsora',
    name: 'Habsora ("The Gospel") Urban Density',
    badge: '101 TARGETS / KM²',
    accent: '#ff1a2e',
    radiusMeters: 2000,
    source: '+972 Magazine / UNOSAT Gaza Strike Density (2023–2024)',
    description:
      'Projects the documented Gaza AI-generated structural targeting density (~101 nominated structures per km² in high-intensity sectors) onto a 2 km radius of this city, showing how many real local schools, hospitals, and neighborhoods fall inside lethal blast envelopes.',
    strikeCount: 84,
    blastRadiusM: 65,
  },
  {
    id: 'lavender',
    name: 'Lavender 10% Error Margin & Home Strikes',
    badge: '10% FALSE POSITIVE · 15–20 CDE CAP',
    accent: '#ffaa00',
    radiusMeters: 2500,
    source: '+972 Magazine / Local Call Investigation (Apr 2024)',
    description:
      'Models an AI kill-list operating with a documented 10% false-positive rate and an automated "Where\u2019s Daddy?" midnight home-strike trigger carrying a pre-authorized collateral ceiling of 15–20 civilians per junior target.',
    strikeCount: 48,
    blastRadiusM: 85,
  },
  {
    id: 'swarm_rf',
    name: 'Autonomous Swarm / Urban RF Dispersal',
    badge: '250 MICRO-DRONES · ZERO HUMAN REVIEW',
    accent: '#a855f7',
    radiusMeters: 1800,
    source: 'DARPA OFFSET / Replicator & Lebanon RF Dispersal Analysis',
    description:
      'Projects a 250-unit autonomous urban swarm or remote mass-detonation event dispersing across transit hubs, markets, and residential blocks simultaneously — saturating every human override capacity.',
    strikeCount: 64,
    blastRadiusM: 48,
  },
];

interface LocalPOI {
  id: string;
  name: string;
  kind: 'school' | 'hospital' | 'worship';
  lat: number;
  lng: number;
}

function circleCoords(lat: number, lng: number, radiusM: number, steps = 40): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const pt = offsetLatLng(lat, lng, radiusM, (i / steps) * 360);
    pts.push([pt.lng, pt.lat]);
  }
  return pts;
}

function generateFallbackPOIs(lat: number, lng: number, cityName: string): LocalPOI[] {
  const kinds: LocalPOI['kind'][] = ['school', 'hospital', 'school', 'worship', 'school', 'hospital', 'worship', 'school', 'school', 'worship', 'hospital', 'school'];
  return kinds.map((kind, i) => {
    const pt = offsetLatLng(lat, lng, 280 + ((i * 217) % 1650), (i * 37 + 19) % 360);
    const labelPrefix =
      kind === 'school'
        ? `${cityName.split(' ')[0]} Primary School #${i + 1}`
        : kind === 'hospital'
        ? `${cityName.split(' ')[0]} General Clinic #${i + 1}`
        : `Community Place of Worship #${i + 1}`;
    return { id: `fb-${i}`, name: labelPrefix, kind, lat: pt.lat, lng: pt.lng };
  });
}

function generateDeterministicStrikes(lat: number, lng: number, count: number, maxRadiusM: number) {
  return Array.from({ length: count }, (_, idx) => {
    // Golden-angle spiral for realistic urban spread
    const r = Math.sqrt((idx + 0.5) / count) * maxRadiusM * 0.92;
    const deg = (idx * 137.508) % 360;
    return offsetLatLng(lat, lng, r, deg);
  });
}

export function LocalDeployModule() {
  const setActiveModule = useSimulationStore((s) => s.setActiveModule);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [mapReady, setMapReady] = useState(false);

  const [selectedCity, setSelectedCity] = useState<CityPreset>(() => {
    if (typeof window !== 'undefined') {
      const dep = new URLSearchParams(window.location.search).get('deploy')?.toLowerCase();
      const hit = PRESET_CITIES.find((c) => c.id === dep);
      if (hit) return hit;
    }
    return PRESET_CITIES[0];
  });
  const [modelId, setModelId] = useState<WarfareModelId>(() => {
    if (typeof window !== 'undefined') {
      const doc = new URLSearchParams(window.location.search).get('doctrine');
      if (doc === 'habsora' || doc === 'lavender' || doc === 'swarm_rf') return doc;
    }
    return 'habsora';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [pois, setPois] = useState<LocalPOI[]>(() =>
    PRESET_CITIES[0].pois ?? generateFallbackPOIs(PRESET_CITIES[0].lat, PRESET_CITIES[0].lng, PRESET_CITIES[0].name)
  );
  const [poiSource, setPoiSource] = useState<'verified_osm' | 'osm' | 'estimated'>('verified_osm');
  const [loadingPois, setLoadingPois] = useState(false);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [showTreaty, setShowTreaty] = useState(false);

  const activeModel = WARFARE_MODELS.find((m) => m.id === modelId) ?? WARFARE_MODELS[0];

  // Use pre-baked verified OSM landmarks for diplomatic capitals (ZERO Overpass 502s!); only hit Overpass for custom user cities
  const fetchLocalPOIs = useCallback(async (city: CityPreset) => {
    if (city.pois && city.pois.length > 0) {
      setPois(city.pois);
      setPoiSource('verified_osm');
      setLoadingPois(false);
      return;
    }
    setPois(generateFallbackPOIs(city.lat, city.lng, city.name));
    setPoiSource('estimated');
    setLoadingPois(true);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5500);
      const q = `[out:json][timeout:5];(node["amenity"~"school|hospital|clinic|place_of_worship"](around:2200,${city.lat},${city.lng});way["amenity"~"school|hospital|clinic|place_of_worship"](around:2200,${city.lat},${city.lng}););out center 45;`;
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: `data=${encodeURIComponent(q)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error('Overpass busy');
      const json = await res.json();
      const parsed: LocalPOI[] = [];
      for (const el of json.elements ?? []) {
        const pLat = el.lat ?? el.center?.lat;
        const pLng = el.lon ?? el.center?.lon;
        if (typeof pLat !== 'number' || typeof pLng !== 'number') continue;
        const amenity = el.tags?.amenity ?? '';
        const kind: LocalPOI['kind'] =
          amenity === 'hospital' || amenity === 'clinic'
            ? 'hospital'
            : amenity === 'place_of_worship'
            ? 'worship'
            : 'school';
        const name = el.tags?.name || (kind === 'school' ? 'Local School' : kind === 'hospital' ? 'Medical Facility' : 'Place of Worship');
        parsed.push({ id: String(el.id), name, kind, lat: pLat, lng: pLng });
      }
      if (parsed.length >= 4) {
        setPois(parsed.slice(0, 40));
        setPoiSource('osm');
      }
    } catch {
      // Keep fallback seamlessly
    } finally {
      setLoadingPois(false);
    }
  }, []);

  // Search custom city via free Nominatim geocoder
  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    setSearchError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (!res.ok) throw new Error('Geocoder unavailable');
      const data = await res.json();
      if (!data || data.length === 0) {
        setSearchError(`Could not locate "${q}". Try a major city or postcode.`);
        return;
      }
      const hit = data[0];
      const displayParts = String(hit.display_name || q).split(',');
      setSelectedCity({
        id: `custom-${Date.now()}`,
        name: displayParts[0].trim(),
        country: displayParts[displayParts.length - 1]?.trim() || 'Custom Location',
        lat: parseFloat(hit.lat),
        lng: parseFloat(hit.lon),
        popDensityKm2: 6800,
        note: hit.display_name,
      });
    } catch {
      setSearchError('Geocoding service rate-limited. Select a preset city or retry.');
    } finally {
      setSearching(false);
    }
  };

  // Init MapLibre once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;
    let map: any = null;
    let cancelled = false;

    const init = async () => {
      const maplibregl = (await import('maplibre-gl')).default;
      if (cancelled || !mapContainerRef.current) return;

      map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: {
          version: 8,
          glyphs: 'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf',
          sources: {
            sat: {
              type: 'raster',
              tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
              tileSize: 256,
              maxzoom: 19,
            },
          },
          layers: [
            {
              id: 'sat-layer',
              type: 'raster',
              source: 'sat',
              paint: { 'raster-brightness-max': 0.92, 'raster-contrast': 0.14, 'raster-saturation': -0.08 },
            },
          ],
        },
        center: [selectedCity.lng, selectedCity.lat],
        zoom: 13.1,
        pitch: 42,
        bearing: 15,
        attributionControl: false,
      } as any);

      let initializedStyle = false;
      map.on('style.load', () => {
        if (initializedStyle) return;
        initializedStyle = true;
        if (cancelled) {
          try { map.remove(); } catch (_) {}
          return;
        }
        mapRef.current = map;
        map.addSource('zone-boundary', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        map.addLayer({ id: 'zone-fill', type: 'fill', source: 'zone-boundary', paint: { 'fill-color': '#ff1a2e', 'fill-opacity': 0.08 } });
        map.addLayer({ id: 'zone-line', type: 'line', source: 'zone-boundary', paint: { 'line-color': '#ff1a2e', 'line-width': 2, 'line-dasharray': [6, 3] } });

        map.addSource('strike-envelopes', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        map.addLayer({ id: 'strike-fill', type: 'fill', source: 'strike-envelopes', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.28 } });
        map.addLayer({ id: 'strike-line', type: 'line', source: 'strike-envelopes', paint: { 'line-color': ['get', 'color'], 'line-width': 1.2, 'line-opacity': 0.85 } });

        map.addSource('local-pois', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        map.addLayer({
          id: 'pois-circle',
          type: 'circle',
          source: 'local-pois',
          paint: {
            'circle-radius': 6,
            'circle-color': ['get', 'color'],
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 1.4,
          },
        });
        map.addLayer({
          id: 'pois-label',
          type: 'symbol',
          source: 'local-pois',
          layout: {
            'text-field': ['get', 'name'],
            'text-size': 8.5,
            'text-font': ['Noto Sans Medium'],
            'text-anchor': 'top',
            'text-offset': [0, 1],
          },
          paint: { 'text-color': '#fde047', 'text-halo-color': '#000', 'text-halo-width': 1.4 },
        });

        setMapReady(true);
        setTimeout(() => { try { map.resize(); } catch (_) {} }, 120);
      });
    };

    init().catch(() => {});

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
      ro = new ResizeObserver(() => {
        try { mapRef.current?.resize(); } catch (_) {}
      });
      ro.observe(mapContainerRef.current);
    }

    return () => {
      cancelled = true;
      ro?.disconnect();
      const targetMap = mapRef.current || map;
      mapRef.current = null;
      if (targetMap) {
        let canvas: HTMLCanvasElement | null = null;
        try { canvas = targetMap.getCanvas?.() ?? null; } catch (_) {}
        try { targetMap.remove(); } catch (_) {}
        try {
          if (canvas) {
            const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
            gl?.getExtension('WEBGL_lose_context')?.loseContext();
          }
        } catch (_) {}
      }
      setMapReady(false);
    };
  }, []);

  // Re-fetch POIs when city changes
  useEffect(() => {
    fetchLocalPOIs(selectedCity);
  }, [selectedCity, fetchLocalPOIs]);

  // Sync city + model + POIs onto MapLibre
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    try {
      map.flyTo({
        center: [selectedCity.lng, selectedCity.lat],
        zoom: 13.1,
        pitch: 44,
        duration: 1400,
        essential: true,
      });

      map.getSource('zone-boundary')?.setData({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [circleCoords(selectedCity.lat, selectedCity.lng, activeModel.radiusMeters, 64)],
        },
      });
      map.setPaintProperty('zone-line', 'line-color', activeModel.accent);
      map.setPaintProperty('zone-fill', 'fill-color', activeModel.accent);

      const strikes = generateDeterministicStrikes(
        selectedCity.lat,
        selectedCity.lng,
        activeModel.strikeCount,
        activeModel.radiusMeters
      );
      map.getSource('strike-envelopes')?.setData({
        type: 'FeatureCollection',
        features: strikes.map((pt) => ({
          type: 'Feature',
          properties: { color: activeModel.accent },
          geometry: {
            type: 'Polygon',
            coordinates: [circleCoords(pt.lat, pt.lng, activeModel.blastRadiusM, 18)],
          },
        })),
      });

      map.getSource('local-pois')?.setData({
        type: 'FeatureCollection',
        features: pois.map((p) => ({
          type: 'Feature',
          properties: {
            name: p.name.slice(0, 26),
            color: p.kind === 'hospital' ? '#ef4444' : p.kind === 'school' ? '#ffaa00' : '#00d47e',
          },
          geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
        })),
      });
    } catch (_) {}
  }, [selectedCity, activeModel, pois, mapReady]);

  // Projected impact math
  const areaKm2 = Math.PI * Math.pow(activeModel.radiusMeters / 1000, 2);
  const estPopulationInside = Math.round(areaKm2 * selectedCity.popDensityKm2);
  const schoolCount = pois.filter((p) => p.kind === 'school').length;
  const hospitalCount = pois.filter((p) => p.kind === 'hospital').length;
  const worshipCount = pois.filter((p) => p.kind === 'worship').length;
  const estFalsePositives =
    modelId === 'lavender'
      ? Math.max(5, Math.round(activeModel.strikeCount * 0.1 * 18))
      : modelId === 'habsora'
      ? Math.round(activeModel.strikeCount * 14)
      : Math.round(activeModel.strikeCount * 11);

  const handleCopyBrief = () => {
    const text = `LAWS-SIM LOCAL PROJECTION — ${selectedCity.name} (${selectedCity.country})
Model: ${activeModel.name} (${activeModel.badge})
Radius: ${(activeModel.radiusMeters / 1000).toFixed(1)} km (~${estPopulationInside.toLocaleString()} residents inside envelope)
Protected civilian sites in zone: ${schoolCount} schools, ${hospitalCount} medical facilities, ${worshipCount} places of worship (${poiSource === 'osm' ? 'live OpenStreetMap data' : 'urban density estimate'})
Projected algorithmic collateral/error casualties: ~${estFalsePositives.toLocaleString()} civilians.

We need a legally binding UN treaty banning Lethal Autonomous Weapons before the 2028 CCW deadline.
Explore the simulation: https://sim.sovdash.com | https://stopkillerrobots.org`;

    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    });
  };

  const handleCopyCityLink = () => {
    if (typeof window === 'undefined') return;
    const u = new URL(window.location.href);
    u.searchParams.set('deploy', selectedCity.id);
    u.searchParams.set('doctrine', modelId);
    navigator.clipboard?.writeText(u.toString()).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2400);
    });
  };

  return (
    <div className="w-full h-full flex flex-col bg-terminal-bg font-sans overflow-hidden">
      {showTreaty && (
        <IHLPolicyModal
          onClose={() => setShowTreaty(false)}
          contextScenarioTitle={`Local City Projection: ${selectedCity.name} (${activeModel.name})`}
        />
      )}

      {/* Header */}
      <div className="shrink-0 px-4 py-2.5 border-b border-terminal-border bg-terminal-panel flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[8.5px] text-terminal-amber font-black tracking-[3px] uppercase flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            DEPLOY HERE // LOCAL CIVIC IMPACT PROJECTION
          </div>
          <div className="text-xs md:text-sm font-black text-terminal-text">
            What happens if documented AI targeting doctrines run over <span className="text-terminal-amber">{selectedCity.name}</span>?
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 font-mono">
          <button
            onClick={handleCopyCityLink}
            className="px-2.5 py-1.5 rounded border border-white/20 bg-white/5 text-slate-200 hover:bg-white/10 text-[9px] font-bold flex items-center gap-1 cursor-pointer"
          >
            {linkCopied ? <Check className="w-3 h-3 text-terminal-green" /> : <Link2 className="w-3 h-3" />}
            {linkCopied ? 'LINK COPIED' : 'SHARE LINK'}
          </button>
          <button
            onClick={handleCopyBrief}
            className="px-2.5 py-1.5 rounded border border-terminal-blue bg-terminal-blue-dim/25 text-terminal-blue hover:bg-terminal-blue-dim/45 text-[9px] font-black flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-terminal-green" /> : <Share2 className="w-3 h-3" />}
            {copied ? 'BRIEF COPIED' : 'COPY IMPACT BRIEF'}
          </button>
          <button
            onClick={() => setShowTreaty(true)}
            className="px-2.5 py-1.5 rounded bg-terminal-red hover:bg-red-600 text-white text-[9px] font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Scale className="w-3 h-3" />
            TAKE ACTION
          </button>
          <button
            onClick={() => setActiveModule('hub')}
            className="px-2.5 py-1.5 rounded border border-terminal-border text-terminal-text-dim hover:text-terminal-text text-[9px] font-bold cursor-pointer"
          >
            ← HUB
          </button>
        </div>
      </div>

      {/* Main Split Body — Map appears FIRST on mobile/tablet so users immediately see the live city strike map! */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto lg:overflow-hidden">
        {/* Left Control Sidebar (below map on mobile/tablet) */}
        <aside className="order-2 lg:order-1 w-full lg:w-80 shrink-0 border-t lg:border-t-0 lg:border-r border-terminal-border bg-terminal-panel p-3 lg:overflow-y-auto space-y-3">
          {/* City Search */}
          <form onSubmit={handleCitySearch} className="space-y-1.5">
            <label className="text-[8.5px] font-black text-terminal-text-dim uppercase tracking-wider block">
              ENTER YOUR CITY OR POSTCODE
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Sydney, Toronto, Nairobi, Paris..."
                className="flex-1 bg-black/50 border border-terminal-border rounded px-2.5 py-1.5 text-[10px] text-terminal-text placeholder:text-terminal-text-faint focus:outline-none focus:border-terminal-amber"
              />
              <button
                type="submit"
                disabled={searching}
                className="px-2.5 py-1.5 rounded bg-terminal-amber/20 border border-terminal-amber text-terminal-amber hover:bg-terminal-amber/30 text-[9.5px] font-black cursor-pointer flex items-center gap-1"
              >
                {searching ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
                GO
              </button>
            </div>
            {searchError && <div className="text-[8.5px] text-terminal-red">{searchError}</div>}
          </form>

          {/* Preset Diplomatic / Major Cities */}
          <div className="space-y-1">
            <div className="text-[8px] text-terminal-text-faint uppercase tracking-widest">
              QUICK PRESETS
            </div>
            <div className="grid grid-cols-2 gap-1">
              {PRESET_CITIES.map((city) => (
                <button
                  key={city.id}
                  onClick={() => setSelectedCity(city)}
                  className={clsx(
                    'text-left px-2 py-1 rounded border text-[8.5px] font-bold transition-colors truncate cursor-pointer',
                    selectedCity.id === city.id
                      ? 'border-terminal-amber bg-terminal-amber-dim/25 text-terminal-amber'
                      : 'border-terminal-border bg-black/25 text-terminal-text-dim hover:text-terminal-text'
                  )}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>

          {/* Warfare Model Selector */}
          <div className="space-y-1.5 border-t border-terminal-border pt-2.5">
            <div className="text-[8.5px] font-black text-terminal-text-dim uppercase tracking-wider flex items-center gap-1">
              <Cpu className="w-3 h-3 text-terminal-red" />
              SELECT AI WARFARE DOCTRINE
            </div>
            {WARFARE_MODELS.map((m) => (
              <button
                key={m.id}
                onClick={() => setModelId(m.id)}
                className={clsx(
                  'w-full text-left p-2.5 rounded border transition-all space-y-1 cursor-pointer',
                  modelId === m.id
                    ? 'bg-black/60 shadow-lg'
                    : 'border-terminal-border bg-black/20 opacity-75 hover:opacity-100'
                )}
                style={{ borderColor: modelId === m.id ? m.accent : undefined }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[9.5px] font-black text-terminal-text">{m.name}</span>
                </div>
                <div
                  className="inline-block text-[7.5px] font-black px-1.5 py-0.5 rounded"
                  style={{ color: m.accent, background: m.accent + '20' }}
                >
                  {m.badge}
                </div>
                <div className="text-[8.5px] text-terminal-text-dim leading-snug">{m.description}</div>
              </button>
            ))}
          </div>

          {/* Real Protected Sites Counter */}
          <div className="bg-black/45 border border-terminal-red/50 rounded p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[8.5px] font-black text-terminal-red tracking-wider uppercase flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                CIVIC SITES IN STRIKE ZONE
              </span>
              {loadingPois && <Loader2 className="w-3 h-3 text-terminal-amber animate-spin" />}
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="bg-terminal-card border border-terminal-border rounded p-1.5">
                <School className="w-3.5 h-3.5 text-terminal-amber mx-auto" />
                <div className="text-sm font-black text-terminal-amber mt-0.5">{schoolCount}</div>
                <div className="text-[7px] text-terminal-text-faint">SCHOOLS</div>
              </div>
              <div className="bg-terminal-card border border-terminal-border rounded p-1.5">
                <Hospital className="w-3.5 h-3.5 text-terminal-red mx-auto" />
                <div className="text-sm font-black text-terminal-red mt-0.5">{hospitalCount}</div>
                <div className="text-[7px] text-terminal-text-faint">MEDICAL</div>
              </div>
              <div className="bg-terminal-card border border-terminal-border rounded p-1.5">
                <Building2 className="w-3.5 h-3.5 text-terminal-green mx-auto" />
                <div className="text-sm font-black text-terminal-green mt-0.5">{worshipCount}</div>
                <div className="text-[7px] text-terminal-text-faint">WORSHIP</div>
              </div>
            </div>

            <div className="text-[8.5px] space-y-1 pt-1 border-t border-terminal-border/60">
              <div className="flex justify-between">
                <span className="text-terminal-text-faint">RESIDENTS IN {(activeModel.radiusMeters / 1000).toFixed(1)}KM ZONE:</span>
                <span className="text-terminal-text font-bold">~{estPopulationInside.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-terminal-text-faint">NOMINATED STRIKE ENVELOPES:</span>
                <span className="text-terminal-red font-bold">{activeModel.strikeCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-terminal-text-faint">PROJECTED COLLATERAL / ERROR:</span>
                <span className="text-terminal-red font-black">~{estFalsePositives.toLocaleString()} CIVILIANS</span>
              </div>
            </div>

            <div className="text-[8.5px] text-slate-400">
              Source: {poiSource === 'verified_osm' ? 'Verified OpenStreetMap Diplomatic Capital Dataset' : poiSource === 'osm' ? 'Live OpenStreetMap Overpass POI query' : 'Urban density fallback estimate'} · {activeModel.source}
            </div>
          </div>
        </aside>

        {/* Right Live MapLibre Projection Canvas (Top on mobile/tablet) */}
        <main className="order-1 lg:order-2 relative h-[320px] sm:h-[380px] lg:h-full lg:flex-1 shrink-0 lg:shrink bg-black">
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* Floating Overlay Legend */}
          <div className="absolute top-3 left-3 z-10 bg-terminal-bg/90 border border-terminal-border rounded p-2.5 text-[8.5px] space-y-1 backdrop-blur-md max-w-xs">
            <div className="font-black text-terminal-amber uppercase tracking-wider flex items-center gap-1">
              <Crosshair className="w-3 h-3" />
              {selectedCity.name} — {activeModel.badge}
            </div>
            <div className="text-terminal-text-dim leading-snug">
              {selectedCity.note}
            </div>
            <div className="flex flex-wrap gap-2 pt-1 border-t border-terminal-border/50 text-[8px]">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Schools</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Hospitals</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Worship</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: activeModel.accent }} /> Blast Envelopes</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
