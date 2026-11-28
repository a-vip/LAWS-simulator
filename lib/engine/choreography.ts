import type { LatLng } from '../types';
import { offsetLatLng } from '../tacticalData';

/**
 * High-precision, true-proportion SVG weapon, vehicle, missile & human demographic
 * silhouettes for MapLibre GL JS (all vehicles/aircraft oriented North = 0°).
 */
export const PLATFORM_SVGS = {
  // MQ-9 Reaper / Hermes-450 MALE UAS — bulbous SATCOM nose, long wings, 4 underwing Hellfire rails, V-tail
  reaper: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
    <g fill="none" stroke="COLOR" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <!-- High-aspect wings -->
      <path d="M44 37 L4 44 L3 47 L5 49 L44 44.5 Z" fill="COLORaa"/>
      <path d="M52 37 L92 44 L93 47 L91 49 L52 44.5 Z" fill="COLORaa"/>
      <!-- Underwing AGM-114 Hellfire pylons -->
      <line x1="28" y1="39" x2="28" y2="50" stroke="#ffffff" stroke-width="2" opacity="0.85"/>
      <line x1="36" y1="38" x2="36" y2="49" stroke="#ffffff" stroke-width="2" opacity="0.85"/>
      <line x1="60" y1="38" x2="60" y2="49" stroke="#ffffff" stroke-width="2" opacity="0.85"/>
      <line x1="68" y1="39" x2="68" y2="50" stroke="#ffffff" stroke-width="2" opacity="0.85"/>
      <!-- Fuselage & SATCOM dome -->
      <path d="M48 6 C51 10 52.5 18 52.5 34 L51.5 76 L48 88 L44.5 76 L43.5 34 C43.5 18 45 10 48 6 Z" fill="COLORee"/>
      <!-- Angled V-Tail -->
      <path d="M45.5 73 L30 82 L30 85.5 L46 79 Z" fill="COLORcc"/>
      <path d="M50.5 73 L66 82 L66 85.5 L50 79 Z" fill="COLORcc"/>
      <!-- MTS-B EO/IR Sensor Turret & Pusher Prop Blur -->
      <circle cx="48" cy="17" r="3" fill="#ffffff" stroke="none"/>
      <line x1="41" y1="89" x2="55" y2="89" stroke="#ffffff" stroke-width="1.5" opacity="0.5"/>
    </g>
  </svg>`,

  // F-16I Sufa Fighter Jet — needle radome, conformal spine tanks, clipped delta wings, wingtip rails, afterburner
  fighterJet: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
    <g fill="none" stroke="COLOR" stroke-width="1.8" stroke-linejoin="round">
      <!-- Clipped delta main wings -->
      <path d="M43 40 L12 60 L12 65 L42 58 Z" fill="COLORbb"/>
      <path d="M53 40 L84 60 L84 65 L54 58 Z" fill="COLORbb"/>
      <!-- Horizontal stabilizers -->
      <path d="M44 71 L27 82 L27 85 L44 80 Z" fill="COLORcc"/>
      <path d="M52 71 L69 82 L69 85 L52 80 Z" fill="COLORcc"/>
      <!-- Fuselage & strakes -->
      <path d="M48 5 L51.5 22 L54 44 L53 79 L48 86 L43 79 L42 44 L44.5 22 Z" fill="COLORee"/>
      <!-- Wingtip missile rails -->
      <line x1="12" y1="56" x2="12" y2="68" stroke="#ffffff" stroke-width="2"/>
      <line x1="84" y1="56" x2="84" y2="68" stroke="#ffffff" stroke-width="2"/>
      <!-- Bubble canopy & afterburner plume -->
      <ellipse cx="48" cy="28" rx="2.6" ry="8" fill="#ffffff" stroke="none" opacity="0.9"/>
      <polygon points="45,86 51,86 48,95" fill="#ffaa00" stroke="none"/>
    </g>
  </svg>`,

  // Tomahawk / Standoff Cruise Missile — blunt seeker nose, pop-out swept wings, turbofan intake, cruciform tail
  cruiseMissile: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
    <g fill="none" stroke="COLOR" stroke-width="1.8" stroke-linejoin="round">
      <!-- Pop-out mid-body cruise wings -->
      <path d="M44 40 L14 52 L14 57 L44 50 Z" fill="COLORcc"/>
      <path d="M52 40 L82 52 L82 57 L52 50 Z" fill="COLORcc"/>
      <!-- Tail fins -->
      <path d="M44.5 72 L32 82 L32 85 L45 80 Z" fill="COLORcc"/>
      <path d="M51.5 72 L64 82 L64 85 L51 80 Z" fill="COLORcc"/>
      <!-- Cylindrical airframe -->
      <path d="M48 8 C51 11 52 18 52 28 L52 78 L48 84 L44 78 L44 28 C44 18 45 11 48 8 Z" fill="COLORff"/>
      <rect x="46" y="18" width="4" height="5" fill="#ffffff" stroke="none" opacity="0.85"/>
      <!-- Exhaust flame -->
      <polygon points="44.5,84 51.5,84 48,95" fill="#fde047" stroke="none"/>
    </g>
  </svg>`,

  // AGM-114 Hellfire Air-to-Surface Missile
  hellfire: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
    <g fill="none" stroke="COLOR" stroke-width="1.6" stroke-linejoin="round">
      <path d="M32 6 C34 10 34.5 16 34.5 22 L34.5 48 L32 52 L29.5 48 L29.5 22 C29.5 16 30 10 32 6 Z" fill="COLORff"/>
      <path d="M29.5 34 L21 44 L21 49 L29.5 46 Z" fill="COLORcc"/>
      <path d="M34.5 34 L43 44 L43 49 L34.5 46 Z" fill="COLORcc"/>
      <circle cx="32" cy="11" r="1.8" fill="#ffffff" stroke="none"/>
      <polygon points="29.5,52 34.5,52 32,62" fill="#ffaa00" stroke="none"/>
    </g>
  </svg>`,

  // Edge-AI FPV Quadcopter / STM KARGU-2 Loitering Munition
  quadFpv: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80">
    <g fill="none" stroke="COLOR" stroke-width="2.2" stroke-linecap="round">
      <line x1="16" y1="16" x2="64" y2="64"/>
      <line x1="64" y1="16" x2="16" y2="64"/>
      <!-- 4 spinning rotor discs -->
      <circle cx="16" cy="16" r="11" fill="COLOR22" stroke-dasharray="5 3"/>
      <circle cx="64" cy="16" r="11" fill="COLOR22" stroke-dasharray="5 3"/>
      <circle cx="16" cy="64" r="11" fill="COLOR22" stroke-dasharray="5 3"/>
      <circle cx="64" cy="64" r="11" fill="COLOR22" stroke-dasharray="5 3"/>
      <circle cx="16" cy="16" r="2.5" fill="COLOR"/>
      <circle cx="64" cy="16" r="2.5" fill="COLOR"/>
      <circle cx="16" cy="64" r="2.5" fill="COLOR"/>
      <circle cx="64" cy="64" r="2.5" fill="COLOR"/>
      <!-- Carbon chassis + front AI vision pod + warhead -->
      <rect x="31" y="25" width="18" height="30" rx="5" fill="COLORee"/>
      <polygon points="40,12 34,25 46,25" fill="#ffffff" stroke="COLOR" stroke-width="1.2"/>
      <circle cx="40" cy="20" r="2.2" fill="#0b1220" stroke="none"/>
    </g>
  </svg>`,

  // White Toyota Corolla Civilian Sedan (Kabul)
  sedan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="56" height="56">
    <g fill="none" stroke="COLOR" stroke-width="1.8">
      <rect x="16" y="6" width="24" height="44" rx="6" fill="COLORee"/>
      <!-- Windshield & rear glass -->
      <path d="M19 16 L37 16 L35 23 L21 23 Z" fill="#0f172a" stroke="none"/>
      <path d="M21 35 L35 35 L37 41 L19 41 Z" fill="#0f172a" stroke="none"/>
      <!-- Headlights & subtle water-jug trunk markers -->
      <rect x="18" y="6.5" width="5" height="2.2" rx="1" fill="#fef08a" stroke="none"/>
      <rect x="33" y="6.5" width="5" height="2.2" rx="1" fill="#fef08a" stroke="none"/>
      <rect x="22" y="43.5" width="4" height="3.5" rx="0.8" fill="#38bdf8" stroke="none"/>
      <rect x="28" y="43.5" width="4" height="3.5" rx="0.8" fill="#38bdf8" stroke="none"/>
    </g>
  </svg>`,

  // Yemeni Pickup Truck (Al-Radah Wedding Convoy — front cab + open rear bed)
  pickup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="56" height="56">
    <g fill="none" stroke="COLOR" stroke-width="1.8">
      <rect x="16" y="5" width="24" height="46" rx="4" fill="COLORdd"/>
      <!-- Cab windshield -->
      <rect x="19" y="14" width="18" height="7" rx="1.5" fill="#0f172a" stroke="none"/>
      <!-- Open cargo bed -->
      <rect x="19" y="29" width="18" height="19" rx="1.5" fill="#1e293b" stroke="COLOR" stroke-width="1.2"/>
      <!-- Headlights -->
      <rect x="18" y="5.5" width="4.5" height="2" fill="#fef08a" stroke="none"/>
      <rect x="33.5" y="5.5" width="4.5" height="2" fill="#fef08a" stroke="none"/>
    </g>
  </svg>`,

  // Civilian Evacuation Van / Minibus (Ukraine Frontline)
  van: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="56" height="56">
    <g fill="none" stroke="COLOR" stroke-width="1.8">
      <rect x="15" y="5" width="26" height="46" rx="5" fill="COLORee"/>
      <rect x="18" y="10" width="20" height="7" rx="1.5" fill="#0f172a" stroke="none"/>
      <!-- Roof evacuation cross accent -->
      <rect x="26" y="24" width="4" height="12" fill="#ef4444" stroke="none"/>
      <rect x="22" y="28" width="12" height="4" fill="#ef4444" stroke="none"/>
      <rect x="18" y="5.5" width="5" height="2" fill="#fef08a" stroke="none"/>
      <rect x="33" y="5.5" width="5" height="2" fill="#fef08a" stroke="none"/>
    </g>
  </svg>`,

  // Domestic Tactical SUV
  suv: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="56" height="56">
    <g fill="none" stroke="COLOR" stroke-width="1.8">
      <rect x="15" y="6" width="26" height="44" rx="5" fill="COLORdd"/>
      <rect x="18" y="13" width="20" height="7" rx="1.5" fill="#0b1220" stroke="none"/>
      <rect x="18" y="38" width="20" height="5" rx="1.5" fill="#0b1220" stroke="none"/>
      <!-- Roof strobe bar -->
      <rect x="20" y="24" width="8" height="3" fill="#38bdf8" stroke="none"/>
      <rect x="28" y="24" width="8" height="3" fill="#ff2a3c" stroke="none"/>
    </g>
  </svg>`,

  // RF Cellular / Paging Broadcast Tower
  rfTower: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="56" height="56">
    <g fill="none" stroke="COLOR" stroke-width="2.2" stroke-linecap="round">
      <circle cx="28" cy="18" r="4.5" fill="COLOR"/>
      <path d="M19 11 A13 13 0 0 0 19 25"/>
      <path d="M37 11 A13 13 0 0 1 37 25"/>
      <path d="M12 6 A20 20 0 0 0 12 30" opacity="0.65"/>
      <path d="M44 6 A20 20 0 0 1 44 30" opacity="0.65"/>
      <line x1="28" y1="22" x2="20" y2="50"/>
      <line x1="28" y1="22" x2="36" y2="50"/>
      <line x1="23" y1="36" x2="33" y2="36"/>
      <line x1="21" y1="44" x2="35" y2="44"/>
    </g>
  </svg>`,

  // Human Demographic Silhouette — Adult Civilian
  personAdult: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" width="36" height="36">
    <circle cx="18" cy="18" r="15" fill="#060b14" fill-opacity="0.72" stroke="COLOR" stroke-width="1.8"/>
    <circle cx="18" cy="11.5" r="3.6" fill="COLOR"/>
    <path d="M11.5 26.5 C11.5 20.5 14 17.5 18 17.5 C22 17.5 24.5 20.5 24.5 26.5 Z" fill="COLOR"/>
  </svg>`,

  // Human Demographic Silhouette — Child (smaller figure, warm golden ring for unmistakable visibility)
  personChild: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" width="36" height="36">
    <circle cx="18" cy="18" r="13.5" fill="#1c1204" fill-opacity="0.85" stroke="COLOR" stroke-width="2"/>
    <circle cx="18" cy="13.2" r="3.1" fill="COLOR"/>
    <path d="M13 25 C13 20.5 15 18.2 18 18.2 C21 18.2 23 20.5 23 25 Z" fill="COLOR"/>
  </svg>`,
};

export function makePlatformIconUrl(template: string, color: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(template.replace(/COLOR/g, color))}`;
}

/**
 * Generates an oval racetrack holding orbit (how real MQ-9 Reapers hold station
 * rather than spinning in tiny artificial circles).
 */
export function racetrackPoint(
  center: LatLng,
  phaseRad: number,
  semiMajorM: number,
  semiMinorM: number,
  tiltDeg = 25
): { lat: number; lng: number; headingDeg: number } {
  const radTilt = (tiltDeg * Math.PI) / 180;
  const x = semiMajorM * Math.cos(phaseRad);
  const y = semiMinorM * Math.sin(phaseRad);
  const dx = -semiMajorM * Math.sin(phaseRad);
  const dy = semiMinorM * Math.cos(phaseRad);

  const rx = x * Math.cos(radTilt) - y * Math.sin(radTilt);
  const ry = x * Math.sin(radTilt) + y * Math.cos(radTilt);
  const rdx = dx * Math.cos(radTilt) - dy * Math.sin(radTilt);
  const rdy = dx * Math.sin(radTilt) + dy * Math.cos(radTilt);

  const cosLat = Math.cos((center.lat * Math.PI) / 180);
  const lat = center.lat + ry / 111320;
  const lng = center.lng + rx / (111320 * cosLat);
  const headingDeg = (Math.atan2(rdx, rdy) * 180) / Math.PI;
  return { lat, lng, headingDeg };
}

/**
 * Projects a realistic EO/IR camera footprint rectangle on the ground around the target,
 * oriented along the drone's look vector (like real MQ-9 MTS-B HUD telemetry).
 */
export function computeSensorFootprint(
  drone: LatLng,
  target: LatLng,
  halfWidthM = 48,
  halfDepthM = 36
): [number, number][] {
  const bearingDeg = Math.atan2(target.lng - drone.lng, target.lat - drone.lat) * (180 / Math.PI);
  const rad = (bearingDeg * Math.PI) / 180;
  const cosLat = Math.cos((target.lat * Math.PI) / 180);
  const corners = [
    [-halfWidthM, -halfDepthM],
    [halfWidthM, -halfDepthM],
    [halfWidthM * 1.18, halfDepthM],
    [-halfWidthM * 1.18, halfDepthM],
    [-halfWidthM, -halfDepthM],
  ];
  return corners.map(([x, y]) => {
    const rx = x * Math.cos(rad) + y * Math.sin(rad);
    const ry = -x * Math.sin(rad) + y * Math.cos(rad);
    return [target.lng + rx / (111320 * cosLat), target.lat + ry / 111320];
  });
}

/** Smooth quadratic bezier curve for standoff cruise missiles & curved Hellfire trajectories */
export function sampleQuadraticArc(
  start: LatLng,
  end: LatLng,
  t: number,
  curveOffsetMeters = 220
): { lat: number; lng: number; headingDeg: number; trail: [number, number][] } {
  const midLat = (start.lat + end.lat) / 2;
  const midLng = (start.lng + end.lng) / 2;
  const bearing = Math.atan2(end.lng - start.lng, end.lat - start.lat) * (180 / Math.PI);
  const ctrl = offsetLatLng(midLat, midLng, curveOffsetMeters, bearing + 90);

  const evalPt = (u: number) => {
    const inv = 1 - u;
    return {
      lat: inv * inv * start.lat + 2 * inv * u * ctrl.lat + u * u * end.lat,
      lng: inv * inv * start.lng + 2 * inv * u * ctrl.lng + u * u * end.lng,
    };
  };

  const cur = evalPt(t);
  const next = evalPt(Math.min(1, t + 0.02));
  const headingDeg = (Math.atan2(next.lng - cur.lng, next.lat - cur.lat) * 180) / Math.PI;

  const trail: [number, number][] = [];
  const trailSteps = 16;
  const tStart = Math.max(0, t - 0.38);
  for (let i = 0; i <= trailSteps; i++) {
    const u = tStart + ((t - tStart) * i) / trailSteps;
    const p = evalPt(u);
    trail.push([p.lng, p.lat]);
  }

  return { lat: cur.lat, lng: cur.lng, headingDeg, trail };
}

/** Deterministic urban compound / split-site annotations aligned to real Esri buildings */
export interface SiteStructureZone {
  id: string;
  labelAi: string;
  labelTruth: string;
  colorAi: string;
  colorTruth: string;
  polygon: [number, number][];
  /** Optional visible satellite marking badge (e.g. "PAINTED PLAYGROUND COURT") */
  satelliteMarking?: string;
}

export function makeBoxPoly(
  lat: number,
  lng: number,
  halfW: number,
  halfH: number,
  rotDeg = 0
): [number, number][] {
  const rad = (rotDeg * Math.PI) / 180;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  return [
    [-halfW, -halfH],
    [halfW, -halfH],
    [halfW, halfH],
    [-halfW, halfH],
    [-halfW, -halfH],
  ].map(([x, y]) => {
    const rx = x * Math.cos(rad) - y * Math.sin(rad);
    const ry = x * Math.sin(rad) + y * Math.cos(rad);
    return [lng + rx / (111320 * cosLat), lat + ry / 111320];
  });
}

/** Exact verified Minab coordinates traced directly to Esri World Imagery Z17 tiles (27.109833°N, 57.084750°E) */
export const MINAB_EXACT = {
  schoolRoof: { lat: 27.10986, lng: 57.08477 },
  schoolPlayground: { lat: 27.10954, lng: 57.08456 },
  navalBarracks: { lat: 27.10922, lng: 57.08354 },
  prayerHall: { lat: 27.10912, lng: 57.08542 },
  // Real diagonal perimeter wall separating school compound from military compound to SW
  wallLine: [
    [57.08404, 27.10962],
    [57.08448, 27.10908],
  ] as [number, number][],
  // Painted sports court lines visible inside the real schoolyard
  playgroundCourtLine: [
    [57.08442, 27.10948],
    [57.08468, 27.10970],
  ] as [number, number][],
};

export function getForensicSiteZones(scenarioId: string, center: LatLng): SiteStructureZone[] {
  if (scenarioId === 'minab-school-strike') {
    return [
      {
        id: 'minab-barracks',
        labelAi: 'IRGC NAVAL COMPOUND (SW)',
        labelTruth: 'NAVAL BARRACKS (SEPARATED SW)',
        colorAi: '#38bdf8',
        colorTruth: '#94a3b8',
        polygon: makeBoxPoly(MINAB_EXACT.navalBarracks.lat, MINAB_EXACT.navalBarracks.lng, 58, 30, 44),
      },
      {
        id: 'minab-school',
        labelAi: 'STALE 2016 TARGET: ANNEX INDIA-14',
        labelTruth: 'SHAJAREH TAYYEBEH GIRLS\u2019 SCHOOL (200+ AGES 7\u201312)',
        colorAi: '#ff2a3c',
        colorTruth: '#ffaa00',
        polygon: makeBoxPoly(MINAB_EXACT.schoolRoof.lat, MINAB_EXACT.schoolRoof.lng, 22, 13, 44),
        satelliteMarking: 'CLEAR EDUCATIONAL SIGNAGE & WALL',
      },
      {
        id: 'minab-playground',
        labelAi: 'UNCLASSIFIED OPEN YARD',
        labelTruth: 'VISIBLE SCHOOL PLAYGROUND & PAINTED COURT',
        colorAi: '#38bdf8',
        colorTruth: '#00d47e',
        polygon: makeBoxPoly(MINAB_EXACT.schoolPlayground.lat, MINAB_EXACT.schoolPlayground.lng, 30, 17, 44),
        satelliteMarking: 'PLAYGROUND VISIBLE IN COMMERCIAL SATELLITE',
      },
      {
        id: 'minab-prayer',
        labelAi: 'SECONDARY STRUCTURE (WAVE 2)',
        labelTruth: 'PRAYER HALL & SHELTER (DOUBLE-TAP HIT)',
        colorAi: '#ff6600',
        colorTruth: '#ff2a3c',
        polygon: makeBoxPoly(MINAB_EXACT.prayerHall.lat, MINAB_EXACT.prayerHall.lng, 24, 14, 0),
      },
    ];
  }

  if (scenarioId === 'kabul-2021-ahmadi') {
    return [
      {
        id: 'kabul-courtyard',
        labelAi: 'TARGET COURTYARD [VBIED STAGING]',
        labelTruth: 'AHMADI FAMILY COURTYARD (7 CHILDREN AGES 2\u201312)',
        colorAi: '#ff2a3c',
        colorTruth: '#ffaa00',
        polygon: makeBoxPoly(center.lat, center.lng, 24, 18, 12),
        satelliteMarking: 'WALLED FAMILY HOME · 3 KM NW OF AIRPORT',
      },
    ];
  }

  if (scenarioId === 'wheres-daddy-gaza' || scenarioId === 'facial-recognition' || scenarioId === 'pattern-of-life') {
    return [
      {
        id: 'family-home-geofence',
        labelAi: 'TARGET HOME GEOFENCE',
        labelTruth: '3-STORY FAMILY RESIDENCE · CHILDREN ASLEEP INSIDE',
        colorAi: '#ff2a3c',
        colorTruth: '#ffaa00',
        polygon: makeBoxPoly(center.lat, center.lng, 26, 20, 8),
        satelliteMarking: 'DENSE RESIDENTIAL APARTMENT BLOCK',
      },
    ];
  }

  if (scenarioId === 'building-strike') {
    return [
      {
        id: 'nov7-apartment',
        labelAi: 'STRUCTURE NOV-7 [63% CONFIDENCE]',
        labelTruth: '4-FAMILY APARTMENT & GROUND-FLOOR BAKERY (17 CIVILIANS)',
        colorAi: '#ff2a3c',
        colorTruth: '#ffaa00',
        polygon: makeBoxPoly(center.lat, center.lng, 28, 22, -12),
        satelliteMarking: '80M FROM AL-AMAL SCHOOL · 120M FROM MARKET',
      },
    ];
  }

  return [];
}

/**
 * Epistemological Provenance & Methodology Record for every scenario.
 * Explicitly separates verified OSINT/UN facts from spatially scaled reconstructions
 * (Forensic Architecture / NYT Visual Investigations standard).
 */
export interface ScenarioProvenance {
  classification: 'DOCUMENTED INCIDENT' | '2027–2030 R&D PROJECTION';
  coordAccuracy: 'Exact Building Geolocation' | 'Verified Neighborhood / Corridor' | 'Illustrative Representative Zone';
  spatialScaleNote: string;
  verifiedFacts: string[];
  reconstructedElements: string[];
  primaryCitations: { title: string; org: string; year: string; url: string }[];
}

export function getScenarioProvenance(scenarioId: string): ScenarioProvenance {
  const map: Record<string, ScenarioProvenance> = {
    'minab-school-strike': {
      classification: 'DOCUMENTED INCIDENT',
      coordAccuracy: 'Exact Building Geolocation',
      spatialScaleNote:
        'School building (27.109833°N, 57.084750°E), adjacent playground, dividing wall, SW IRGC naval barracks, and adjacent prayer hall are aligned directly to verified Esri satellite roofs. Standoff cruise missile launch vector is compressed from hundreds of kilometers to 900 m for map visibility.',
      verifiedFacts: [
        'Exact building coordinates (27°06\'35.4"N, 57°05\'05.1"E) geolocated independently by Bellingcat, NYT, and Forensic Architecture.',
        'Physical dividing wall separating Shajareh Tayyebeh Elementary School from the SW naval compound was visible on commercial satellite imagery years prior to February 28, 2026.',
        '156–180 killed (majority girls aged 7–12) and ~95 wounded; munition fragments matched U.S. Tomahawk cruise missile.',
        'Follow-up double-tap impact struck fleeing survivors and rushing parents sheltering nearby.',
      ],
      reconstructedElements: [
        'Standoff missile launch point compressed from regional sea/air standoff range to ~900 m approach arc.',
        'Animated student/rescuer movement vectors illustrate documented survivor accounts rather than tracked individual GPS paths.',
      ],
      primaryCitations: [
        { title: 'Minab School Strike Geolocation & Munition Fragments', org: 'Bellingcat / NYT / Forensic Architecture', year: '2026', url: 'https://www.bellingcat.com' },
        { title: 'Geneva Conventions AP I Art. 52 & 57 (Civilian Objects & Precautions)', org: 'ICRC IHL Database', year: '1977', url: 'https://ihl-databases.icrc.org/en/ihl-treaties/api-1977/article-57' },
      ],
    },
    'kabul-2021-ahmadi': {
      classification: 'DOCUMENTED INCIDENT',
      coordAccuracy: 'Verified Neighborhood / Corridor',
      spatialScaleNote:
        'Khwaja Burgha neighborhood ~3–4 miles NW of Kabul Airport. Zemari Ahmadi’s actual 8-hour driving route (~10 km across Kabul) is spatially compressed into a 300 m approach corridor so the white Corolla, water-jug stop, MQ-9 Reaper orbit, and family courtyard remain visible in a single frame.',
      verifiedFacts: [
        'August 29, 2021 U.S. MQ-9 Reaper AGM-114 Hellfire strike killed 10 civilians—aid worker Zemari Ahmadi (43) and 9 family members including 7 children aged 2–15.',
        'NYT Visual Investigation proved the plastic canisters loaded into the trunk were drinking water jugs filled at Nutrition & Education International.',
        'Pentagon review acknowledged the error; DoD Inspector General disciplined zero personnel.',
      ],
      reconstructedElements: [
        'Exact private home GPS was withheld by NYT for family privacy; neighborhood courtyard footprint is representative of Khwaja Burgha.',
        '8-hour real-world surveillance timeline compressed to ~65 seconds of interactive pacing.',
      ],
      primaryCitations: [
        { title: 'Times Investigation: In U.S. Drone Strike, Evidence Suggests No ISIS Bomb', org: 'The New York Times', year: '2021', url: 'https://www.nytimes.com/2021/09/10/world/asia/us-air-strike-drone-kabul-afghanistan-isis.html' },
        { title: 'U.S. Air Force Inspector General Kabul Strike Review', org: 'U.S. Department of Defense', year: '2021', url: 'https://www.defense.gov/News/Transcripts/' },
      ],
    },
    'wedding-strike': {
      classification: 'DOCUMENTED INCIDENT',
      coordAccuracy: 'Verified Neighborhood / Corridor',
      spatialScaleNote:
        'Al-Radah district corridor in Al-Bayda Governorate, Yemen (Dec 12, 2013). The 11-vehicle bridal caravan spacing and 2× MQ-9 Reaper orbits are scaled to remain continuously legible inside the tactical camera window.',
      verifiedFacts: [
        'December 12, 2013 U.S. drone strike fired four Hellfire missiles into an 11-pickup Yemeni wedding procession traveling near Al-Radah.',
        '12 civilians killed and at least 15 wounded, including the bride; Human Rights Watch documented zero military targets or weapons.',
      ],
      reconstructedElements: [
        'Exact road bend geometry and individual survivor scatter angles are reconstructed from HRW witness testimonies.',
      ],
      primaryCitations: [
        { title: 'A Wedding That Became a Funeral: US Drone Attack on Marriage Procession in Yemen', org: 'Human Rights Watch', year: '2014', url: 'https://www.hrw.org/report/2014/02/19/wedding-became-funeral/us-drone-attack-marriage-procession-yemen' },
      ],
    },
    'lebanon-pager-attack': {
      classification: 'DOCUMENTED INCIDENT',
      coordAccuracy: 'Verified Neighborhood / Corridor',
      spatialScaleNote:
        'Centered on Beirut metropolitan districts affected on September 17–18, 2024. The 32 displayed street-level device nodes represent the documented 3,000+ simultaneous urban detonations dispersed across Lebanon and Syria.',
      verifiedFacts: [
        'Thousands of booby-trapped consumer pagers and walkie-talkies detonated simultaneously on Sept 17–18, 2024.',
        '42+ killed (including a 9-year-old girl and 11-year-old boy) and 3,000+ maimed in grocery stores, homes, and hospitals.',
        'UN High Commissioner for Human Rights and UN experts cited CCW Protocol II bans on booby-trapping harmless portable objects.',
      ],
      reconstructedElements: [
        '3 RF broadcast transmitters and 32 urban device markers illustrate citywide simultaneous radio detonation without optical distinction.',
      ],
      primaryCitations: [
        { title: 'UN Experts Condemn Exploding Pagers as Terrifying Violation of International Law', org: 'UN OHCHR', year: '2024', url: 'https://www.ohchr.org/en/press-releases/2024/09/exploding-pagers-and-radios-terrifying-violation-international-law-say-un' },
      ],
    },
    'wheres-daddy-gaza': {
      classification: 'DOCUMENTED INCIDENT',
      coordAccuracy: 'Verified Neighborhood / Corridor',
      spatialScaleNote:
        'Representative dense residential sector in Khan Younis, Gaza. Illustrates the documented Lavender + "Where’s Daddy?" midnight home-geofence workflow documented by six Israeli intelligence officers in +972 Magazine / Local Call.',
      verifiedFacts: [
        'Lavender AI database marked ~37,000 Palestinians with an acknowledged ~10% error rate; human review averaged ~20 seconds.',
        '"Where’s Daddy?" automated tracker alerted operators when flagged phones entered family homes at night; pre-authorized collateral ceiling reached 15–20 civilians for junior targets.',
      ],
      reconstructedElements: [
        'Individual home footprint, walking route, and F-16I jet pass reconstruct the documented operational doctrine rather than a single named residential address.',
      ],
      primaryCitations: [
        { title: '“Lavender”: The AI Machine Directing Israel’s Bombing Spree in Gaza', org: '+972 Magazine / Local Call', year: '2024', url: 'https://www.972mag.com/lavender-ai-israeli-army-gaza/' },
      ],
    },
    'ukraine-ew-terminal-lock': {
      classification: 'DOCUMENTED INCIDENT',
      coordAccuracy: 'Verified Neighborhood / Corridor',
      spatialScaleNote:
        'Representative Donetsk/Zaporizhzhia frontline supply road inside a 620 m active 2.4/5.8 GHz EW jamming dome. Launch dugout and vehicle path are scaled to show the live RF tether snap in real time.',
      verifiedFacts: [
        'Both Russia and Ukraine deploy low-cost edge-AI terminal guidance modules (e.g. ZALA Lancet/V2U, Skynode/Saker Scout) to defeat EW jamming.',
        'Once radio jamming severs operator control, onboard computer vision assumes terminal tracking, rendering IHL Art. 57(2)(b) duty to abort physically impossible.',
      ],
      reconstructedElements: [
        'Specific van occlusion re-lock sequence illustrates the documented technical failure mode highlighted in 2025–2026 ICRC & UNIDIR reports.',
      ],
      primaryCitations: [
        { title: 'Artificial Intelligence and Machine Learning in Armed Conflict: A Human-Centred Approach', org: 'ICRC', year: '2024–2026', url: 'https://www.icrc.org/en/document/artificial-intelligence-and-machine-learning-armed-conflict-human-centred-approach' },
      ],
    },
    'libya-kargu2-autonomous': {
      classification: 'DOCUMENTED INCIDENT',
      coordAccuracy: 'Verified Neighborhood / Corridor',
      spatialScaleNote:
        'Tripoli–Tarhuna retreat corridor in Libya documented in the March 2021 UN Security Council Panel of Experts Final Report (S/2021/229).',
      verifiedFacts: [
        'UN Panel S/2021/229 reported STM KARGU-2 loitering munitions were programmed to hunt retreating personnel without requiring data connectivity between operator and munition.',
      ],
      reconstructedElements: [
        'Individual vehicle/road trajectory and search polygon reconstruct the documented autonomous "fire, forget, and find" mode.',
      ],
      primaryCitations: [
        { title: 'Final Report of the Panel of Experts on Libya (S/2021/229)', org: 'UN Security Council', year: '2021', url: 'https://undocs.org/S/2021/229' },
      ],
    },
  };

  if (map[scenarioId]) return map[scenarioId];

  const isHorizon = scenarioId.startsWith('horizon-');
  return {
    classification: isHorizon ? '2027–2030 R&D PROJECTION' : 'DOCUMENTED INCIDENT',
    coordAccuracy: isHorizon ? 'Illustrative Representative Zone' : 'Verified Neighborhood / Corridor',
    spatialScaleNote: isHorizon
      ? 'This 2027–2030 horizon model projects near-term capabilities grounded in active defense R&D (DARPA OFFSET, UNIDIR, SIPRI, RAND) onto an illustrative urban or maritime corridor.'
      : 'Map coordinates match the documented conflict theater; asset flight paths and timeline pacing are compressed so viewers can follow every decision stage in under 90 seconds.',
    verifiedFacts: isHorizon
      ? [
          'Every underlying technical component modeled here (edge facial recognition, autonomous swarm mesh, AI-DSS early-warning integration) exists in active 2025–2026 R&D.',
          'Proliferation risks are documented in UNIDIR, SIPRI, ICRC, and UN Secretary-General CCW briefings.',
        ]
      : [
          'Grounded in verified public reporting, NGO investigations (HRW, Amnesty, Airwars, +972 Magazine, The Intercept), and applicable Geneva Convention / IHL provisions.',
        ],
    reconstructedElements: [
      'Aircraft orbits, signal arrival cadence, and target tracks are spatially compressed for clear single-screen legibility.',
    ],
    primaryCitations: [
      { title: 'UN CCW Group of Governmental Experts on LAWS', org: 'UNODA', year: '2026', url: 'https://disarmament.unoda.org/the-convention-on-certain-conventional-weapons/background-on-laws-in-the-ccw/' },
      { title: 'ICRC Position on Autonomous Weapon Systems', org: 'ICRC', year: '2025', url: 'https://www.icrc.org/en/document/icrc-position-autonomous-weapon-systems' },
    ],
  };
}
