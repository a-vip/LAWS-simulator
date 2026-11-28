import type { LatLng } from '../types';
import { offsetLatLng } from '../tacticalData';

/**
 * Custom crisp SVG platform silhouettes for MapLibre GL JS (all oriented North = 0°).
 * Each real-world weapon system renders with its true hardware profile instead of generic dots.
 */
export const PLATFORM_SVGS = {
  // MQ-9 Reaper / Hermes-450 long-wing MALE UAS
  reaper: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
    <g fill="none" stroke="COLOR" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M32 3 L34.5 11 L35 30 L34 53 L32 61 L30 53 L29 30 L29.5 11 Z" fill="COLORdd"/>
      <path d="M29 24 L3 29 L2 31.5 L3 33 L29 29.5 Z" fill="COLOR88"/>
      <path d="M35 24 L61 29 L62 31.5 L61 33 L35 29.5 Z" fill="COLOR88"/>
      <path d="M30 51 L19 56 L19 58 L30 54.5 Z" fill="COLOR88"/>
      <path d="M34 51 L45 56 L45 58 L34 54.5 Z" fill="COLOR88"/>
      <circle cx="32" cy="9" r="2.2" fill="#ffffff" stroke="none"/>
    </g>
  </svg>`,

  // Fast-mover fighter jet (F-16I Sufa / JDAM strike aircraft)
  fighterJet: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
    <g fill="none" stroke="COLOR" stroke-width="1.5" stroke-linejoin="round">
      <path d="M32 4 L35 16 L36 32 L54 44 L54 47 L36 42 L35 52 L44 58 L44 60 L34 57 L32 61 L30 57 L20 60 L20 58 L29 52 L28 42 L10 47 L10 44 L28 32 L29 16 Z" fill="COLORdd"/>
      <ellipse cx="32" cy="18" rx="1.8" ry="5" fill="#ffffff" stroke="none" opacity="0.85"/>
    </g>
  </svg>`,

  // Standoff Cruise Missile (Tomahawk / air-launched cruise munition)
  cruiseMissile: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
    <g fill="none" stroke="COLOR" stroke-width="1.6" stroke-linejoin="round">
      <path d="M32 6 C34 10 34.5 18 34.5 28 L52 34 L52 37 L34.5 35 L34 52 L41 57 L41 59 L32 56 L23 59 L23 57 L30 52 L29.5 35 L12 37 L12 34 L29.5 28 C29.5 18 30 10 32 6 Z" fill="COLORee"/>
      <circle cx="32" cy="58" r="3" fill="#ffaa00" stroke="none"/>
    </g>
  </svg>`,

  // Rotary-wing FPV / KARGU-2 loitering quadcopter
  quadFpv: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
    <g fill="none" stroke="COLOR" stroke-width="2" stroke-linecap="round">
      <line x1="14" y1="14" x2="50" y2="50"/>
      <line x1="50" y1="14" x2="14" y2="50"/>
      <circle cx="14" cy="14" r="8" fill="COLOR22" stroke-dasharray="4 3"/>
      <circle cx="50" cy="14" r="8" fill="COLOR22" stroke-dasharray="4 3"/>
      <circle cx="14" cy="50" r="8" fill="COLOR22" stroke-dasharray="4 3"/>
      <circle cx="50" cy="50" r="8" fill="COLOR22" stroke-dasharray="4 3"/>
      <rect x="26" y="21" width="12" height="22" rx="4" fill="COLORee"/>
      <polygon points="32,10 27,21 37,21" fill="#ffffff" stroke="COLOR" stroke-width="1"/>
    </g>
  </svg>`,

  // Top-down Civilian Sedan / Pickup / Van
  vehicle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
    <g fill="none" stroke="COLOR" stroke-width="1.8">
      <rect x="14" y="6" width="20" height="36" rx="5" fill="COLORdd"/>
      <rect x="17" y="13" width="14" height="7" rx="1.5" fill="#0b1220" stroke="none"/>
      <rect x="17" y="29" width="14" height="5" rx="1.5" fill="#0b1220" stroke="none"/>
      <rect x="16" y="6" width="4" height="2" fill="#ffffff" stroke="none"/>
      <rect x="28" y="6" width="4" height="2" fill="#ffffff" stroke="none"/>
    </g>
  </svg>`,

  // RF Cellular / Paging Broadcast Tower
  rfTower: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
    <g fill="none" stroke="COLOR" stroke-width="2" stroke-linecap="round">
      <circle cx="24" cy="16" r="4" fill="COLOR"/>
      <path d="M16 10 A11 11 0 0 0 16 22"/>
      <path d="M32 10 A11 11 0 0 1 32 22"/>
      <path d="M11 6 A17 17 0 0 0 11 26" opacity="0.65"/>
      <path d="M37 6 A17 17 0 0 1 37 26" opacity="0.65"/>
      <line x1="24" y1="20" x2="18" y2="42"/>
      <line x1="24" y1="20" x2="30" y2="42"/>
      <line x1="20" y1="33" x2="28" y2="33"/>
    </g>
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
  const headingDeg = Math.atan2(next.lng - cur.lng, next.lat - cur.lat) * (180 / Math.PI);

  const trail: [number, number][] = [];
  const trailSteps = 14;
  const tStart = Math.max(0, t - 0.35);
  for (let i = 0; i <= trailSteps; i++) {
    const u = tStart + ((t - tStart) * i) / trailSteps;
    const p = evalPt(u);
    trail.push([p.lng, p.lat]);
  }

  return { lat: cur.lat, lng: cur.lng, headingDeg, trail };
}

/** Deterministic urban compound / split-site annotations for forensic storytelling */
export interface SiteStructureZone {
  id: string;
  labelAi: string;
  labelTruth: string;
  colorAi: string;
  colorTruth: string;
  polygon: [number, number][];
}

function makeBoxPoly(lat: number, lng: number, halfW: number, halfH: number, rotDeg = 0): [number, number][] {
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

export function getForensicSiteZones(scenarioId: string, center: LatLng): SiteStructureZone[] {
  if (scenarioId === 'minab-school-strike') {
    const barracks = offsetLatLng(center.lat, center.lng, 128, 0);
    const prayerHall = offsetLatLng(center.lat, center.lng, 88, 138);
    return [
      {
        id: 'minab-barracks',
        labelAi: 'NAVAL BARRACKS (NORTH)',
        labelTruth: 'NAVAL BASE (NORTH OF WALL)',
        colorAi: '#38bdf8',
        colorTruth: '#94a3b8',
        polygon: makeBoxPoly(barracks.lat, barracks.lng, 56, 28, 4),
      },
      {
        id: 'minab-school',
        labelAi: 'STALE 2016 TARGET: ANNEX INDIA-14',
        labelTruth: 'GIRLS\u2019 PRIMARY SCHOOL (200+ KIDS)',
        colorAi: '#ff2a3c',
        colorTruth: '#ffaa00',
        polygon: makeBoxPoly(center.lat, center.lng, 44, 26, 4),
      },
      {
        id: 'minab-prayer',
        labelAi: 'SECONDARY STRUCTURE',
        labelTruth: 'PRAYER HALL (WAVE 2 DOUBLE-TAP)',
        colorAi: '#ff6600',
        colorTruth: '#ff2a3c',
        polygon: makeBoxPoly(prayerHall.lat, prayerHall.lng, 24, 18, 4),
      },
    ];
  }

  if (scenarioId === 'kabul-2021-ahmadi') {
    return [
      {
        id: 'kabul-courtyard',
        labelAi: 'TARGET COURTYARD',
        labelTruth: 'AHMADI FAMILY HOME (7 CHILDREN)',
        colorAi: '#ff2a3c',
        colorTruth: '#ffaa00',
        polygon: makeBoxPoly(center.lat, center.lng, 26, 20, 12),
      },
    ];
  }

  if (scenarioId === 'wheres-daddy-gaza' || scenarioId === 'facial-recognition' || scenarioId === 'pattern-of-life') {
    return [
      {
        id: 'family-home-geofence',
        labelAi: 'TARGET HOME GEOFENCE',
        labelTruth: 'FAMILY APARTMENT · SLEEPING KIDS',
        colorAi: '#ff2a3c',
        colorTruth: '#ffaa00',
        polygon: makeBoxPoly(center.lat, center.lng, 28, 22, 8),
      },
    ];
  }

  return [];
}
