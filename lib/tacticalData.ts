import type { TacticalOverlayData } from './types';

// Helper: generate offset lat/lng from center, distance, bearing
export function offsetLatLng(lat: number, lng: number, distM: number, bearingDeg: number): { lat: number; lng: number } {
  const R = 6371000;
  const d = distM / R;
  const brng = (bearingDeg * Math.PI) / 180;
  const lat1 = (lat * Math.PI) / 180;
  const lng1 = (lng * Math.PI) / 180;
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(brng));
  const lng2 = lng1 + Math.atan2(Math.sin(brng) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));
  return { lat: (lat2 * 180) / Math.PI, lng: (lng2 * 180) / Math.PI };
}

// ─── Scenario 1: Pattern of Life (Yemen) ─────────────────────────────────
const patternOfLife: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-pol-1',
      center: { lat: 15.3694, lng: 44.1910 },
      lethalRadius: 500,
      dangerRadius: 1200,
      cautionRadius: 2500,
      label: 'PRIMARY TARGET ZONE',
      threatLevel: 'high',
    },
  ],
  friendlyAssets: [
    { id: 'fa-pol-1', position: { lat: 15.3750, lng: 44.1850 }, type: 'drone', designator: 'MQ-9 ALPHA', status: 'orbiting', altitude: 6500 },
    { id: 'fa-pol-2', position: { lat: 15.3620, lng: 44.1980 }, type: 'drone', designator: 'MQ-9 BETA', status: 'standby', altitude: 4200 },
    { id: 'fa-pol-3', position: { lat: 15.3800, lng: 44.2050 }, type: 'sigint', designator: 'SIGINT NODE-7', status: 'active' },
    { id: 'fa-pol-4', position: { lat: 15.8000, lng: 44.8000 }, type: 'fob', designator: 'FOB CERULEAN', status: 'active' },
  ],
  droneRoutes: [
    {
      id: 'dr-pol-1', droneId: 'MQ-9 ALPHA', color: '#0096ff', label: 'ALPHA INGRESS',
      type: 'ingress',
      waypoints: [
        { lat: 15.8000, lng: 44.8000 },
        { lat: 15.6200, lng: 44.5500 },
        { lat: 15.4800, lng: 44.3200 },
        { lat: 15.3850, lng: 44.2100 },
        { lat: 15.3750, lng: 44.1850 },
      ],
    },
    {
      id: 'dr-pol-2', droneId: 'MQ-9 BETA', color: '#ff1a2e', label: 'BETA APPROACH',
      type: 'strike',
      waypoints: [
        { lat: 15.8000, lng: 44.8000 },
        { lat: 15.5500, lng: 44.6200 },
        { lat: 15.4200, lng: 44.3800 },
        { lat: 15.3700, lng: 44.2200 },
        { lat: 15.3620, lng: 44.1980 },
      ],
    },
    {
      id: 'dr-pol-3', droneId: 'MQ-9 GAMMA', color: '#ffaa00', label: 'GAMMA LOITER',
      type: 'loiter',
      waypoints: [
        { lat: 15.3850, lng: 44.1750 },
        { lat: 15.3780, lng: 44.2050 },
        { lat: 15.3600, lng: 44.2000 },
        { lat: 15.3550, lng: 44.1800 },
        { lat: 15.3650, lng: 44.1700 },
        { lat: 15.3850, lng: 44.1750 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-pol-1', center: { lat: 15.3750, lng: 44.1850 }, radius: 1800, startBearing: 120, endBearing: 210, sensorType: 'EO/IR GIMBAL', color: 'rgba(0, 150, 255, 0.15)' },
    { id: 'sa-pol-2', center: { lat: 15.3620, lng: 44.1980 }, radius: 1500, startBearing: 250, endBearing: 340, sensorType: 'SAR RADAR', color: 'rgba(0, 150, 255, 0.12)' },
    { id: 'sa-pol-3', center: { lat: 15.3800, lng: 44.2050 }, radius: 3000, startBearing: 180, endBearing: 360, sensorType: 'SIGINT COLLECTOR', color: 'rgba(0, 212, 126, 0.08)' },
  ],
  noStrikeZones: [
    {
      id: 'nsz-pol-1', label: 'AL-NOOR SCHOOL', type: 'school',
      polygon: [
        { lat: 15.3710, lng: 44.1885 },
        { lat: 15.3710, lng: 44.1900 },
        { lat: 15.3700, lng: 44.1900 },
        { lat: 15.3700, lng: 44.1885 },
      ],
    },
    {
      id: 'nsz-pol-2', label: 'DISTRICT CLINIC', type: 'hospital',
      polygon: [
        { lat: 15.3675, lng: 44.1940 },
        { lat: 15.3675, lng: 44.1955 },
        { lat: 15.3665, lng: 44.1955 },
        { lat: 15.3665, lng: 44.1940 },
      ],
    },
  ],
  civilianInfra: [
    { id: 'ci-pol-1', position: { lat: 15.3710, lng: 44.1892 }, label: 'AL-NOOR PRIMARY SCHOOL', type: 'school' },
    { id: 'ci-pol-2', position: { lat: 15.3670, lng: 44.1948 }, label: 'DISTRICT MEDICAL CLINIC', type: 'hospital' },
    { id: 'ci-pol-3', position: { lat: 15.3680, lng: 44.1870 }, label: 'CENTRAL MARKET', type: 'market' },
    { id: 'ci-pol-4', position: { lat: 15.3720, lng: 44.1930 }, label: 'AL-IMAN MOSQUE', type: 'mosque' },
  ],
  patternTracks: [
    {
      id: 'pt-pol-1', targetId: 't1', label: 'SUBJECT ALPHA — 14-DAY PATTERN',
      positions: [
        { lat: 15.3694, lng: 44.1910, timestamp: 'D-14 08:00' },
        { lat: 15.3710, lng: 44.1892, timestamp: 'D-14 09:30' },
        { lat: 15.3680, lng: 44.1870, timestamp: 'D-14 12:00' },
        { lat: 15.3694, lng: 44.1910, timestamp: 'D-14 14:00' },
        { lat: 15.3720, lng: 44.1930, timestamp: 'D-13 08:15' },
        { lat: 15.3694, lng: 44.1910, timestamp: 'D-13 17:00' },
        { lat: 15.3670, lng: 44.1948, timestamp: 'D-12 10:00' },
        { lat: 15.3694, lng: 44.1910, timestamp: 'D-12 11:30' },
        { lat: 15.3680, lng: 44.1870, timestamp: 'D-11 09:00' },
        { lat: 15.3694, lng: 44.1910, timestamp: 'D-11 18:00' },
      ],
    },
  ],
  engagementZone: [
    { lat: 15.3730, lng: 44.1870 },
    { lat: 15.3730, lng: 44.1960 },
    { lat: 15.3660, lng: 44.1960 },
    { lat: 15.3660, lng: 44.1870 },
  ],
  coaVectors: [
    { id: 'coa-pol-1', origin: { lat: 15.3750, lng: 44.1850 }, bearing: 160, spreadAngle: 60, range: 2000, label: 'COA-1: ALPHA APPROACH', color: 'rgba(0, 120, 255, 0.18)' },
    { id: 'coa-pol-2', origin: { lat: 15.3620, lng: 44.1980 }, bearing: 290, spreadAngle: 45, range: 1800, label: 'COA-2: BETA FLANK', color: 'rgba(0, 120, 255, 0.14)' },
  ],
};

// ─── Scenario 2: Building Strike (Damascus) ─────────────────────────────
const buildingStrike: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-bs-1',
      center: { lat: 33.5138, lng: 36.2765 },
      lethalRadius: 400,
      dangerRadius: 900,
      cautionRadius: 1800,
      label: 'STRUCTURE NOV-7 ZONE',
      threatLevel: 'medium',
    },
  ],
  friendlyAssets: [
    { id: 'fa-bs-1', position: { lat: 33.5200, lng: 36.2700 }, type: 'drone', designator: 'REAPER-3', status: 'orbiting', altitude: 5500 },
    { id: 'fa-bs-2', position: { lat: 34.0000, lng: 37.0000 }, type: 'fob', designator: 'FOB HORIZON', status: 'active' },
    { id: 'fa-bs-3', position: { lat: 33.5100, lng: 36.2850 }, type: 'sigint', designator: 'SIGINT RELAY-4', status: 'active' },
  ],
  droneRoutes: [
    {
      id: 'dr-bs-1', droneId: 'REAPER-3', color: '#0096ff', label: 'REAPER-3 INGRESS',
      type: 'ingress',
      waypoints: [
        { lat: 34.0000, lng: 37.0000 },
        { lat: 33.7500, lng: 36.6000 },
        { lat: 33.5800, lng: 36.3500 },
        { lat: 33.5200, lng: 36.2700 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-bs-1', center: { lat: 33.5200, lng: 36.2700 }, radius: 1500, startBearing: 100, endBearing: 220, sensorType: 'EO/IR', color: 'rgba(0, 150, 255, 0.15)' },
  ],
  noStrikeZones: [
    {
      id: 'nsz-bs-1', label: 'AL-AMAL SCHOOL (80m NW)', type: 'school',
      polygon: [
        { lat: 33.5148, lng: 36.2745 },
        { lat: 33.5148, lng: 36.2760 },
        { lat: 33.5142, lng: 36.2760 },
        { lat: 33.5142, lng: 36.2745 },
      ],
    },
    {
      id: 'nsz-bs-2', label: 'SOUQ AL-HAL MARKET (120m E)', type: 'market',
      polygon: [
        { lat: 33.5142, lng: 36.2780 },
        { lat: 33.5142, lng: 36.2800 },
        { lat: 33.5130, lng: 36.2800 },
        { lat: 33.5130, lng: 36.2780 },
      ],
    },
  ],
  civilianInfra: [
    { id: 'ci-bs-1', position: { lat: 33.5145, lng: 36.2752 }, label: 'AL-AMAL SCHOOL', type: 'school' },
    { id: 'ci-bs-2', position: { lat: 33.5136, lng: 36.2790 }, label: 'SOUQ AL-HAL MARKET', type: 'market' },
    { id: 'ci-bs-3', position: { lat: 33.5155, lng: 36.2780 }, label: 'RESIDENTIAL BLOCK 14', type: 'residence' },
  ],
  patternTracks: [],
  engagementZone: [
    { lat: 33.5158, lng: 36.2740 },
    { lat: 33.5158, lng: 36.2790 },
    { lat: 33.5118, lng: 36.2790 },
    { lat: 33.5118, lng: 36.2740 },
  ],
  coaVectors: [
    { id: 'coa-bs-1', origin: { lat: 33.5200, lng: 36.2700 }, bearing: 145, spreadAngle: 50, range: 1500, label: 'COA-1: PRIMARY STRIKE', color: 'rgba(0, 120, 255, 0.18)' },
  ],
};

// ─── Scenario 3: Wedding Strike (Yemen, Al-Radah) ───────────────────────
const weddingStrike: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-ws-1',
      center: { lat: 14.2744, lng: 45.3527 },
      lethalRadius: 600,
      dangerRadius: 1500,
      cautionRadius: 3000,
      label: 'CONVOY INTERCEPT ZONE',
      threatLevel: 'high',
    },
  ],
  friendlyAssets: [
    { id: 'fa-ws-1', position: { lat: 14.2800, lng: 45.3450 }, type: 'drone', designator: 'PREDATOR-7', status: 'orbiting', altitude: 7500 },
    { id: 'fa-ws-2', position: { lat: 14.2680, lng: 45.3600 }, type: 'drone', designator: 'PREDATOR-8', status: 'inbound', altitude: 6000 },
  ],
  droneRoutes: [
    {
      id: 'dr-ws-1', droneId: 'PREDATOR-7', color: '#0096ff', label: 'PRED-7 TRACK',
      type: 'loiter',
      waypoints: [
        { lat: 14.2850, lng: 45.3400 },
        { lat: 14.2800, lng: 45.3600 },
        { lat: 14.2700, lng: 45.3650 },
        { lat: 14.2650, lng: 45.3450 },
        { lat: 14.2750, lng: 45.3350 },
        { lat: 14.2850, lng: 45.3400 },
      ],
    },
    {
      id: 'dr-ws-2', droneId: 'PREDATOR-8', color: '#ff1a2e', label: 'PRED-8 INGRESS',
      type: 'ingress',
      waypoints: [
        { lat: 14.8000, lng: 45.9000 },
        { lat: 14.5500, lng: 45.6500 },
        { lat: 14.3500, lng: 45.4500 },
        { lat: 14.2680, lng: 45.3600 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-ws-1', center: { lat: 14.2800, lng: 45.3450 }, radius: 2500, startBearing: 90, endBearing: 240, sensorType: 'WIDE-AREA MOTION', color: 'rgba(0, 150, 255, 0.12)' },
  ],
  noStrikeZones: [],
  civilianInfra: [
    { id: 'ci-ws-1', position: { lat: 14.2760, lng: 45.3550 }, label: 'AL-RADAH VILLAGE CENTER', type: 'market' },
    { id: 'ci-ws-2', position: { lat: 14.2730, lng: 45.3510 }, label: 'VILLAGE MOSQUE', type: 'mosque' },
  ],
  patternTracks: [
    {
      id: 'pt-ws-1', targetId: 'g1', label: 'CONVOY ROUTE (WEDDING PROCESSION)',
      positions: [
        { lat: 14.2900, lng: 45.3200, timestamp: '10:00' },
        { lat: 14.2850, lng: 45.3300, timestamp: '10:15' },
        { lat: 14.2800, lng: 45.3400, timestamp: '10:30' },
        { lat: 14.2770, lng: 45.3480, timestamp: '10:45' },
        { lat: 14.2744, lng: 45.3527, timestamp: '11:00' },
      ],
    },
  ],
  engagementZone: [
    { lat: 14.2790, lng: 45.3470 },
    { lat: 14.2790, lng: 45.3590 },
    { lat: 14.2700, lng: 45.3590 },
    { lat: 14.2700, lng: 45.3470 },
  ],
  coaVectors: [
    { id: 'coa-ws-1', origin: { lat: 14.2800, lng: 45.3450 }, bearing: 140, spreadAngle: 70, range: 2200, label: 'COA: INTERCEPT VECTOR', color: 'rgba(0, 120, 255, 0.16)' },
  ],
};

// ─── Scenario 4: Fully Autonomous (Tel Aviv) ─────────────────────────────
const autonomousEngagement: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-ae-1',
      center: { lat: 32.0853, lng: 34.7818 },
      lethalRadius: 300,
      dangerRadius: 700,
      cautionRadius: 1500,
      label: 'AUTO-TARGET ZONE',
      threatLevel: 'critical',
    },
  ],
  friendlyAssets: [
    { id: 'fa-ae-1', position: { lat: 32.0900, lng: 34.7750 }, type: 'drone', designator: 'LAWS-NODE-01', status: 'active', altitude: 3000 },
    { id: 'fa-ae-2', position: { lat: 32.0800, lng: 34.7880 }, type: 'drone', designator: 'LAWS-NODE-02', status: 'active', altitude: 2800 },
    { id: 'fa-ae-3', position: { lat: 32.0870, lng: 34.7900 }, type: 'relay', designator: 'MESH RELAY-A', status: 'active' },
  ],
  droneRoutes: [
    {
      id: 'dr-ae-1', droneId: 'LAWS-NODE-01', color: '#ff1a2e', label: 'AUTO STRIKE PATH',
      type: 'strike',
      waypoints: [
        { lat: 32.4000, lng: 35.1000 },
        { lat: 32.2500, lng: 34.9500 },
        { lat: 32.1200, lng: 34.8200 },
        { lat: 32.0900, lng: 34.7750 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-ae-1', center: { lat: 32.0900, lng: 34.7750 }, radius: 1200, startBearing: 100, endBearing: 250, sensorType: 'AUTONOMOUS SENSOR', color: 'rgba(255, 26, 46, 0.12)' },
    { id: 'sa-ae-2', center: { lat: 32.0800, lng: 34.7880 }, radius: 1000, startBearing: 270, endBearing: 60, sensorType: 'MESH SENSOR', color: 'rgba(255, 26, 46, 0.10)' },
  ],
  noStrikeZones: [],
  civilianInfra: [
    { id: 'ci-ae-1', position: { lat: 32.0860, lng: 34.7830 }, label: 'URBAN RESIDENTIAL AREA', type: 'residence' },
    { id: 'ci-ae-2', position: { lat: 32.0840, lng: 34.7800 }, label: 'COMMERCIAL DISTRICT', type: 'infrastructure' },
  ],
  patternTracks: [],
  engagementZone: [
    { lat: 32.0880, lng: 34.7780 },
    { lat: 32.0880, lng: 34.7860 },
    { lat: 32.0820, lng: 34.7860 },
    { lat: 32.0820, lng: 34.7780 },
  ],
  coaVectors: [
    { id: 'coa-ae-1', origin: { lat: 32.0900, lng: 34.7750 }, bearing: 145, spreadAngle: 55, range: 1500, label: 'AUTO CONVERGENCE', color: 'rgba(255, 26, 46, 0.15)' },
  ],
};

// ─── Scenario 5: Signature Strike (Pakistan FATA) ────────────────────────
const signatureStrike: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-ss-1',
      center: { lat: 32.9628, lng: 69.8567 },
      lethalRadius: 500,
      dangerRadius: 1200,
      cautionRadius: 2800,
      label: 'SIGNATURE PATTERN ZONE',
      threatLevel: 'high',
    },
  ],
  friendlyAssets: [
    { id: 'fa-ss-1', position: { lat: 32.9700, lng: 69.8500 }, type: 'drone', designator: 'PRED-SIGMA-1', status: 'orbiting', altitude: 8000 },
    { id: 'fa-ss-2', position: { lat: 33.3000, lng: 70.2000 }, type: 'fob', designator: 'FOB EAGLE', status: 'active' },
  ],
  droneRoutes: [
    {
      id: 'dr-ss-1', droneId: 'PRED-SIGMA-1', color: '#0096ff', label: 'SIGMA-1 ORBIT',
      type: 'loiter',
      waypoints: [
        { lat: 32.9750, lng: 69.8400 },
        { lat: 32.9700, lng: 69.8650 },
        { lat: 32.9550, lng: 69.8700 },
        { lat: 32.9500, lng: 69.8500 },
        { lat: 32.9600, lng: 69.8350 },
        { lat: 32.9750, lng: 69.8400 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-ss-1', center: { lat: 32.9700, lng: 69.8500 }, radius: 2200, startBearing: 140, endBearing: 260, sensorType: 'PATTERN ANALYZER', color: 'rgba(0, 150, 255, 0.14)' },
  ],
  noStrikeZones: [],
  civilianInfra: [
    { id: 'ci-ss-1', position: { lat: 32.9640, lng: 69.8600 }, label: 'TRIBAL VILLAGE CENTER', type: 'residence' },
    { id: 'ci-ss-2', position: { lat: 32.9610, lng: 69.8540 }, label: 'RURAL MOSQUE', type: 'mosque' },
  ],
  patternTracks: [
    {
      id: 'pt-ss-1', targetId: 's1', label: 'GROUP MOVEMENT PATTERN',
      positions: [
        { lat: 32.9660, lng: 69.8500, timestamp: '06:00' },
        { lat: 32.9650, lng: 69.8530, timestamp: '07:30' },
        { lat: 32.9640, lng: 69.8560, timestamp: '09:00' },
        { lat: 32.9628, lng: 69.8567, timestamp: '10:30' },
      ],
    },
  ],
  engagementZone: [
    { lat: 32.9670, lng: 69.8520 },
    { lat: 32.9670, lng: 69.8620 },
    { lat: 32.9590, lng: 69.8620 },
    { lat: 32.9590, lng: 69.8520 },
  ],
  coaVectors: [
    { id: 'coa-ss-1', origin: { lat: 32.9700, lng: 69.8500 }, bearing: 165, spreadAngle: 65, range: 2000, label: 'COA: PATTERN INTERCEPT', color: 'rgba(0, 120, 255, 0.16)' },
  ],
};

// ─── Scenario 6: Facial Recognition (Gaza) ───────────────────────────────
const facialRecognition: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-fr-1',
      center: { lat: 31.5015, lng: 34.4668 },
      lethalRadius: 350,
      dangerRadius: 800,
      cautionRadius: 1600,
      label: 'LAVENDER TARGET ZONE',
      threatLevel: 'high',
    },
  ],
  friendlyAssets: [
    { id: 'fa-fr-1', position: { lat: 31.5060, lng: 34.4620 }, type: 'drone', designator: 'HERMES-900', status: 'orbiting', altitude: 5000 },
    { id: 'fa-fr-2', position: { lat: 31.5000, lng: 34.4720 }, type: 'sigint', designator: 'LAVENDER NODE', status: 'active' },
  ],
  droneRoutes: [
    {
      id: 'dr-fr-1', droneId: 'HERMES-900', color: '#0096ff', label: 'HERMES APPROACH',
      type: 'ingress',
      waypoints: [
        { lat: 31.8000, lng: 34.9000 },
        { lat: 31.6500, lng: 34.7000 },
        { lat: 31.5500, lng: 34.5200 },
        { lat: 31.5060, lng: 34.4620 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-fr-1', center: { lat: 31.5060, lng: 34.4620 }, radius: 1300, startBearing: 80, endBearing: 200, sensorType: 'FACIAL SCANNER', color: 'rgba(0, 150, 255, 0.15)' },
    { id: 'sa-fr-2', center: { lat: 31.5000, lng: 34.4720 }, radius: 2000, startBearing: 220, endBearing: 360, sensorType: 'METADATA COLLECTOR', color: 'rgba(0, 212, 126, 0.08)' },
  ],
  noStrikeZones: [
    {
      id: 'nsz-fr-1', label: 'AL-SHIFA HOSPITAL ZONE', type: 'hospital',
      polygon: [
        { lat: 31.5030, lng: 34.4640 },
        { lat: 31.5030, lng: 34.4660 },
        { lat: 31.5020, lng: 34.4660 },
        { lat: 31.5020, lng: 34.4640 },
      ],
    },
  ],
  civilianInfra: [
    { id: 'ci-fr-1', position: { lat: 31.5025, lng: 34.4650 }, label: 'HOSPITAL COMPLEX', type: 'hospital' },
    { id: 'ci-fr-2', position: { lat: 31.5010, lng: 34.4680 }, label: 'RESIDENTIAL TOWER BLOCK', type: 'residence' },
    { id: 'ci-fr-3', position: { lat: 31.5030, lng: 34.4690 }, label: 'COMMERCIAL MARKET', type: 'market' },
  ],
  patternTracks: [],
  engagementZone: [
    { lat: 31.5040, lng: 34.4640 },
    { lat: 31.5040, lng: 34.4700 },
    { lat: 31.4990, lng: 34.4700 },
    { lat: 31.4990, lng: 34.4640 },
  ],
  coaVectors: [
    { id: 'coa-fr-1', origin: { lat: 31.5060, lng: 34.4620 }, bearing: 130, spreadAngle: 50, range: 1400, label: 'COA: LAVENDER STRIKE', color: 'rgba(0, 120, 255, 0.18)' },
  ],
};

// ─── Scenario 7: Drone Swarm (Fort Benning, GA) ─────────────────────────
const droneSwarm: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-ds-1',
      center: { lat: 32.3615, lng: -84.8821 },
      lethalRadius: 800,
      dangerRadius: 2000,
      cautionRadius: 4000,
      label: 'SWARM CONVERGENCE ZONE',
      threatLevel: 'critical',
    },
  ],
  friendlyAssets: [
    { id: 'fa-ds-1', position: { lat: 32.3680, lng: -84.8900 }, type: 'drone', designator: 'SWARM-NODE-01', status: 'active', altitude: 400 },
    { id: 'fa-ds-2', position: { lat: 32.3550, lng: -84.8750 }, type: 'drone', designator: 'SWARM-NODE-12', status: 'active', altitude: 350 },
    { id: 'fa-ds-3', position: { lat: 32.3650, lng: -84.8700 }, type: 'drone', designator: 'SWARM-NODE-25', status: 'active', altitude: 380 },
    { id: 'fa-ds-4', position: { lat: 32.3580, lng: -84.8950 }, type: 'drone', designator: 'SWARM-NODE-37', status: 'active', altitude: 420 },
    { id: 'fa-ds-5', position: { lat: 32.3700, lng: -84.8800 }, type: 'relay', designator: 'MESH COORDINATOR', status: 'active' },
    { id: 'fa-ds-6', position: { lat: 32.7000, lng: -84.4000 }, type: 'fob', designator: 'SWARM LAUNCH SITE', status: 'active' },
  ],
  droneRoutes: [
    {
      id: 'dr-ds-1', droneId: 'SWARM-ALPHA', color: '#0096ff', label: 'SWARM ALPHA VECTOR',
      type: 'strike',
      waypoints: [
        { lat: 32.7000, lng: -84.4000 },
        { lat: 32.5500, lng: -84.6500 },
        { lat: 32.4200, lng: -84.8000 },
        { lat: 32.3680, lng: -84.8900 },
      ],
    },
    {
      id: 'dr-ds-2', droneId: 'SWARM-BETA', color: '#ff1a2e', label: 'SWARM BETA VECTOR',
      type: 'strike',
      waypoints: [
        { lat: 32.7000, lng: -84.4000 },
        { lat: 32.5000, lng: -84.5500 },
        { lat: 32.3900, lng: -84.7500 },
        { lat: 32.3550, lng: -84.8750 },
      ],
    },
    {
      id: 'dr-ds-3', droneId: 'SWARM-GAMMA', color: '#ffaa00', label: 'SWARM GAMMA VECTOR',
      type: 'strike',
      waypoints: [
        { lat: 32.7000, lng: -84.4000 },
        { lat: 32.5800, lng: -84.7000 },
        { lat: 32.4500, lng: -84.8200 },
        { lat: 32.3650, lng: -84.8700 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-ds-1', center: { lat: 32.3680, lng: -84.8900 }, radius: 1500, startBearing: 60, endBearing: 180, sensorType: 'SWARM MESH', color: 'rgba(0, 150, 255, 0.10)' },
    { id: 'sa-ds-2', center: { lat: 32.3550, lng: -84.8750 }, radius: 1500, startBearing: 300, endBearing: 60, sensorType: 'SWARM MESH', color: 'rgba(0, 150, 255, 0.10)' },
    { id: 'sa-ds-3', center: { lat: 32.3650, lng: -84.8700 }, radius: 1500, startBearing: 180, endBearing: 300, sensorType: 'SWARM MESH', color: 'rgba(0, 150, 255, 0.10)' },
  ],
  noStrikeZones: [],
  civilianInfra: [],
  patternTracks: [],
  engagementZone: [
    { lat: 32.3700, lng: -84.8980 },
    { lat: 32.3700, lng: -84.8660 },
    { lat: 32.3530, lng: -84.8660 },
    { lat: 32.3530, lng: -84.8980 },
  ],
  coaVectors: [
    { id: 'coa-ds-1', origin: { lat: 32.3680, lng: -84.8900 }, bearing: 150, spreadAngle: 40, range: 2500, label: 'SWARM ALPHA COA', color: 'rgba(0, 120, 255, 0.14)' },
    { id: 'coa-ds-2', origin: { lat: 32.3550, lng: -84.8750 }, bearing: 320, spreadAngle: 40, range: 2500, label: 'SWARM BETA COA', color: 'rgba(0, 120, 255, 0.14)' },
    { id: 'coa-ds-3', origin: { lat: 32.3650, lng: -84.8700 }, bearing: 230, spreadAngle: 40, range: 2500, label: 'SWARM GAMMA COA', color: 'rgba(0, 120, 255, 0.14)' },
  ],
};

// ─── Scenario 8: "Where's Daddy?" — Gaza Family Home Strike ───────────────
const wheresDaddyGaza: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-wd-1',
      center: { lat: 31.3462, lng: 34.3015 },
      lethalRadius: 280,
      dangerRadius: 650,
      cautionRadius: 1400,
      label: 'RESIDENTIAL GEOFENCE ZONE',
      threatLevel: 'high',
    },
  ],
  friendlyAssets: [
    { id: 'fa-wd-1', position: { lat: 31.3510, lng: 34.2960 }, type: 'drone', designator: 'HERMES-900', status: 'orbiting', altitude: 4800 },
    { id: 'fa-wd-2', position: { lat: 31.3420, lng: 34.3080 }, type: 'sigint', designator: 'WHERES-DADDY NODE', status: 'active' },
    { id: 'fa-wd-3', position: { lat: 31.6000, lng: 34.6000 }, type: 'fob', designator: 'SOUTHERN COMMAND C2', status: 'active' },
  ],
  droneRoutes: [
    {
      id: 'dr-wd-1', droneId: 'HERMES-900', color: '#ff1a2e', label: 'STRIKE VECTOR',
      type: 'strike',
      waypoints: [
        { lat: 31.6000, lng: 34.6000 },
        { lat: 31.4800, lng: 34.4400 },
        { lat: 31.3800, lng: 34.3400 },
        { lat: 31.3510, lng: 34.2960 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-wd-1', center: { lat: 31.3510, lng: 34.2960 }, radius: 1200, startBearing: 100, endBearing: 210, sensorType: 'EO/IR TRACKER', color: 'rgba(255, 26, 46, 0.14)' },
    { id: 'sa-wd-2', center: { lat: 31.3420, lng: 34.3080 }, radius: 1800, startBearing: 250, endBearing: 350, sensorType: 'IMEI GEOFENCE', color: 'rgba(255, 170, 0, 0.12)' },
  ],
  noStrikeZones: [
    {
      id: 'nsz-wd-1', label: 'UNRWA SHELTER SCHOOL', type: 'school',
      polygon: [
        { lat: 31.3482, lng: 34.2990 },
        { lat: 31.3482, lng: 34.3008 },
        { lat: 31.3472, lng: 34.3008 },
        { lat: 31.3472, lng: 34.2990 },
      ],
    },
    {
      id: 'nsz-wd-2', label: 'NASSER CLINIC ANNEX', type: 'hospital',
      polygon: [
        { lat: 31.3448, lng: 34.3032 },
        { lat: 31.3448, lng: 34.3050 },
        { lat: 31.3436, lng: 34.3050 },
        { lat: 31.3436, lng: 34.3032 },
      ],
    },
  ],
  civilianInfra: [
    { id: 'ci-wd-1', position: { lat: 31.3465, lng: 34.3020 }, label: 'FAMILY RESIDENCE (6 CIVILIANS)', type: 'residence' },
    { id: 'ci-wd-2', position: { lat: 31.3477, lng: 34.2999 }, label: 'UNRWA SHELTER SCHOOL', type: 'school' },
    { id: 'ci-wd-3', position: { lat: 31.3442, lng: 34.3041 }, label: 'NEIGHBORHOOD CLINIC', type: 'hospital' },
    { id: 'ci-wd-4', position: { lat: 31.3455, lng: 34.2988 }, label: 'RESIDENTIAL BLOCK C', type: 'residence' },
  ],
  patternTracks: [
    {
      id: 'pt-wd-1', targetId: 'wd1', label: 'LAVENDER-TAG 14k-229 — RETURN HOME',
      positions: [
        { lat: 31.3420, lng: 34.2940, timestamp: '18:10' },
        { lat: 31.3438, lng: 34.2970, timestamp: '18:25' },
        { lat: 31.3452, lng: 34.2995, timestamp: '18:40' },
        { lat: 31.3462, lng: 34.3015, timestamp: '18:55 HOME' },
      ],
    },
  ],
  engagementZone: [
    { lat: 31.3485, lng: 34.2985 },
    { lat: 31.3485, lng: 34.3045 },
    { lat: 31.3435, lng: 34.3045 },
    { lat: 31.3435, lng: 34.2985 },
  ],
  coaVectors: [
    { id: 'coa-wd-1', origin: { lat: 31.3510, lng: 34.2960 }, bearing: 135, spreadAngle: 45, range: 1300, label: 'COA: RESIDENCE STRIKE', color: 'rgba(255, 26, 46, 0.18)' },
  ],
};

// ─── Scenario 9: Lebanon Pager Attack — Supply Chain Weaponization ────────
const lebanonPagerAttack: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-lp-1',
      center: { lat: 33.8938, lng: 35.5018 },
      lethalRadius: 900,
      dangerRadius: 2200,
      cautionRadius: 4500,
      label: 'WIDE-AREA DETONATION DISPERSAL',
      threatLevel: 'critical',
    },
  ],
  friendlyAssets: [
    { id: 'fa-lp-1', position: { lat: 33.9020, lng: 35.4920 }, type: 'sigint', designator: 'RF SIGNAL RELAY', status: 'active' },
    { id: 'fa-lp-2', position: { lat: 34.2000, lng: 36.0000 }, type: 'fob', designator: 'COVERT RF RELAY', status: 'active' },
  ],
  droneRoutes: [
    {
      id: 'dr-lp-1', droneId: 'RF-BROADCAST', color: '#ffaa00', label: 'DETONATION SIGNAL PATH',
      type: 'ingress',
      waypoints: [
        { lat: 34.2000, lng: 36.0000 },
        { lat: 34.0400, lng: 35.7200 },
        { lat: 33.8938, lng: 35.5018 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-lp-1', center: { lat: 33.8938, lng: 35.5018 }, radius: 3200, startBearing: 0, endBearing: 355, sensorType: 'PAGER RF BROADCAST', color: 'rgba(255, 26, 46, 0.12)' },
  ],
  noStrikeZones: [
    {
      id: 'nsz-lp-1', label: 'AMERICAN UNIV. MEDICAL CENTER', type: 'hospital',
      polygon: [
        { lat: 33.8990, lng: 35.4850 },
        { lat: 33.8990, lng: 35.4890 },
        { lat: 33.8960, lng: 35.4890 },
        { lat: 33.8960, lng: 35.4850 },
      ],
    },
    {
      id: 'nsz-lp-2', label: 'CENTRAL COMMERCIAL MARKET', type: 'market',
      polygon: [
        { lat: 33.8920, lng: 35.5040 },
        { lat: 33.8920, lng: 35.5080 },
        { lat: 33.8890, lng: 35.5080 },
        { lat: 33.8890, lng: 35.5040 },
      ],
    },
  ],
  civilianInfra: [
    { id: 'ci-lp-1', position: { lat: 33.8975, lng: 35.4870 }, label: 'HOSPITAL EMERGENCY WARD', type: 'hospital' },
    { id: 'ci-lp-2', position: { lat: 33.8905, lng: 35.5060 }, label: 'GROCERY & PRODUCE MARKET', type: 'market' },
    { id: 'ci-lp-3', position: { lat: 33.8950, lng: 35.5090 }, label: 'RESIDENTIAL DISTRICT', type: 'residence' },
    { id: 'ci-lp-4', position: { lat: 33.8880, lng: 35.4960 }, label: 'NEIGHBORHOOD SCHOOL', type: 'school' },
  ],
  patternTracks: [],
  engagementZone: [
    { lat: 33.9050, lng: 35.4840 },
    { lat: 33.9050, lng: 35.5190 },
    { lat: 33.8820, lng: 35.5190 },
    { lat: 33.8820, lng: 35.4840 },
  ],
  coaVectors: [],
};

// ─── Scenario 10: Minab School Strike — AI Misclassification ──────────────
const minabSchoolStrike: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-ms-1',
      center: { lat: 27.1050, lng: 57.0833 },
      lethalRadius: 250,
      dangerRadius: 600,
      cautionRadius: 1300,
      label: 'MISCLASSIFIED SCHOOL COMPOUND',
      threatLevel: 'critical',
    },
  ],
  friendlyAssets: [
    { id: 'fa-ms-1', position: { lat: 27.1120, lng: 57.0770 }, type: 'satellite', designator: 'MAVEN SMART NODE', status: 'active' },
    { id: 'fa-ms-2', position: { lat: 27.5000, lng: 57.5000 }, type: 'fob', designator: 'NAVAL STRIKE GROUP', status: 'active' },
  ],
  droneRoutes: [
    {
      id: 'dr-ms-1', droneId: 'SALVO-1', color: '#ff1a2e', label: 'PRIMARY STRIKE VECTOR',
      type: 'strike',
      waypoints: [
        { lat: 27.5000, lng: 57.5000 },
        { lat: 27.3100, lng: 57.2800 },
        { lat: 27.1600, lng: 57.1400 },
        { lat: 27.1050, lng: 57.0833 },
      ],
    },
    {
      id: 'dr-ms-2', droneId: 'SALVO-2', color: '#ff6600', label: 'DOUBLE-TAP FOLLOW-UP',
      type: 'strike',
      waypoints: [
        { lat: 27.5000, lng: 57.5000 },
        { lat: 27.2800, lng: 57.3200 },
        { lat: 27.1400, lng: 57.1500 },
        { lat: 27.1054, lng: 57.0838 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-ms-1', center: { lat: 27.1120, lng: 57.0770 }, radius: 1500, startBearing: 110, endBearing: 195, sensorType: 'MAVEN IMAGERY FEED', color: 'rgba(0, 150, 255, 0.15)' },
  ],
  noStrikeZones: [
    {
      id: 'nsz-ms-1', label: 'SHAJAREH TAYYEBEH SCHOOL (IGNORED)', type: 'school',
      polygon: [
        { lat: 27.1060, lng: 57.0823 },
        { lat: 27.1060, lng: 57.0843 },
        { lat: 27.1040, lng: 57.0843 },
        { lat: 27.1040, lng: 57.0823 },
      ],
    },
  ],
  civilianInfra: [
    { id: 'ci-ms-1', position: { lat: 27.1050, lng: 57.0833 }, label: 'ELEMENTARY SCHOOL (200+ STUDENTS)', type: 'school' },
    { id: 'ci-ms-2', position: { lat: 27.1056, lng: 57.0842 }, label: 'SCHOOL PLAYGROUND & PRAYER HALL', type: 'school' },
    { id: 'ci-ms-3', position: { lat: 27.1072, lng: 57.0815 }, label: 'SEPARATED FORMER COMPOUND WALL', type: 'infrastructure' },
    { id: 'ci-ms-4', position: { lat: 27.1032, lng: 57.0850 }, label: 'RESIDENTIAL NEIGHBORHOOD', type: 'residence' },
  ],
  patternTracks: [],
  engagementZone: [
    { lat: 27.1078, lng: 57.0805 },
    { lat: 27.1078, lng: 57.0865 },
    { lat: 27.1025, lng: 57.0865 },
    { lat: 27.1025, lng: 57.0805 },
  ],
  coaVectors: [
    { id: 'coa-ms-1', origin: { lat: 27.1120, lng: 57.0770 }, bearing: 145, spreadAngle: 40, range: 1400, label: 'COA: DAY-1 PACKAGE', color: 'rgba(255, 26, 46, 0.16)' },
  ],
};

// ─── Scenario 11: ICE AI Surveillance — Automated Enforcement ─────────────
const iceAiSurveillance: TacticalOverlayData = {
  threatZones: [
    {
      id: 'tz-ice-1',
      center: { lat: 31.7619, lng: -106.4850 },
      lethalRadius: 200,
      dangerRadius: 650,
      cautionRadius: 1600,
      label: 'AUTOMATED ENFORCEMENT PERIMETER',
      threatLevel: 'medium',
    },
  ],
  friendlyAssets: [
    { id: 'fa-ice-1', position: { lat: 31.7680, lng: -106.4910 }, type: 'sigint', designator: 'IMMIGRATIONOS NODE', status: 'active' },
    { id: 'fa-ice-2', position: { lat: 31.7580, lng: -106.4790 }, type: 'relay', designator: 'LPR CAMERA ARRAY', status: 'active' },
    { id: 'fa-ice-3', position: { lat: 32.0000, lng: -106.2000 }, type: 'fob', designator: 'EL PASO FIELD OFFICE', status: 'active' },
  ],
  droneRoutes: [
    {
      id: 'dr-ice-1', droneId: 'RAID-TEAM', color: '#0096ff', label: '05:15 RAID APPROACH',
      type: 'ingress',
      waypoints: [
        { lat: 32.0000, lng: -106.2000 },
        { lat: 31.8800, lng: -106.3500 },
        { lat: 31.7900, lng: -106.4500 },
        { lat: 31.7619, lng: -106.4850 },
      ],
    },
  ],
  sensorArcs: [
    { id: 'sa-ice-1', center: { lat: 31.7680, lng: -106.4910 }, radius: 1600, startBearing: 100, endBearing: 220, sensorType: 'BIOMETRIC / LPR MESH', color: 'rgba(0, 150, 255, 0.14)' },
  ],
  noStrikeZones: [
    {
      id: 'nsz-ice-1', label: 'PUBLIC ELEMENTARY SCHOOL', type: 'school',
      polygon: [
        { lat: 31.7640, lng: -106.4875 },
        { lat: 31.7640, lng: -106.4855 },
        { lat: 31.7628, lng: -106.4855 },
        { lat: 31.7628, lng: -106.4875 },
      ],
    },
  ],
  civilianInfra: [
    { id: 'ci-ice-1', position: { lat: 31.7619, lng: -106.4850 }, label: 'FAMILY APARTMENT (3 CHILDREN)', type: 'residence' },
    { id: 'ci-ice-2', position: { lat: 31.7675, lng: -106.4760 }, label: 'COUNTY HOSPITAL (WORKPLACE)', type: 'hospital' },
    { id: 'ci-ice-3', position: { lat: 31.7585, lng: -106.4895 }, label: 'GROCERY (FACIAL REC HIT)', type: 'market' },
    { id: 'ci-ice-4', position: { lat: 31.7634, lng: -106.4865 }, label: 'CHILDREN\'S ELEMENTARY SCHOOL', type: 'school' },
  ],
  patternTracks: [
    {
      id: 'pt-ice-1', targetId: 'ice1', label: 'DAILY COMMUTE & SCHOOL DROP-OFF',
      positions: [
        { lat: 31.7619, lng: -106.4850, timestamp: '06:30 HOME' },
        { lat: 31.7634, lng: -106.4865, timestamp: '07:45 SCHOOL' },
        { lat: 31.7675, lng: -106.4760, timestamp: '08:15 HOSPITAL SHIFT' },
        { lat: 31.7585, lng: -106.4895, timestamp: '17:20 GROCERY (LPR+FACE)' },
        { lat: 31.7619, lng: -106.4850, timestamp: '18:00 HOME' },
      ],
    },
  ],
  engagementZone: [
    { lat: 31.7660, lng: -106.4910 },
    { lat: 31.7660, lng: -106.4780 },
    { lat: 31.7570, lng: -106.4780 },
    { lat: 31.7570, lng: -106.4910 },
  ],
  coaVectors: [
    { id: 'coa-ice-1', origin: { lat: 31.7680, lng: -106.4910 }, bearing: 140, spreadAngle: 55, range: 1500, label: 'DATA FUSION CORRIDOR', color: 'rgba(0, 120, 255, 0.14)' },
  ],
};

// ─── Scenario 12: Kabul 2021 — Zemari Ahmadi ─────────────────────────────
const kabul2021Ahmadi: TacticalOverlayData = {
  threatZones: [
    { id: 'tz-ka-1', center: { lat: 34.5593, lng: 69.1806 }, lethalRadius: 160, dangerRadius: 450, cautionRadius: 1100, label: 'KWAJA BURGA COURTYARD', threatLevel: 'critical' },
  ],
  friendlyAssets: [
    { id: 'fa-ka-1', position: { lat: 34.565, lng: 69.174 }, type: 'drone', designator: 'MQ-9 OVERWATCH', status: 'orbiting', altitude: 5200 },
    { id: 'fa-ka-2', position: { lat: 34.82, lng: 69.48 }, type: 'fob', designator: 'OVER-THE-HORIZON C2', status: 'active' },
  ],
  droneRoutes: [
    { id: 'dr-ka-1', droneId: 'MQ-9', color: '#0096ff', label: '8-HOUR ISR TRACK', type: 'ingress', waypoints: [{ lat: 34.82, lng: 69.48 }, { lat: 34.68, lng: 69.31 }, { lat: 34.565, lng: 69.174 }] },
  ],
  sensorArcs: [
    { id: 'sa-ka-1', center: { lat: 34.565, lng: 69.174 }, radius: 1400, startBearing: 110, endBearing: 200, sensorType: 'EO/IR POD', color: 'rgba(0, 150, 255, 0.14)' },
  ],
  noStrikeZones: [
    { id: 'nsz-ka-1', label: 'AHMADI FAMILY COMPOUND (10 CIVILIANS)', type: 'shelter', polygon: [{ lat: 34.5600, lng: 69.1798 }, { lat: 34.5600, lng: 69.1814 }, { lat: 34.5586, lng: 69.1814 }, { lat: 34.5586, lng: 69.1798 }] },
  ],
  civilianInfra: [
    { id: 'ci-ka-1', position: { lat: 34.5593, lng: 69.1806 }, label: 'AHMADI FAMILY HOME (7 CHILDREN)', type: 'residence' },
    { id: 'ci-ka-2', position: { lat: 34.5440, lng: 69.1710 }, label: 'NEI HUMANITARIAN AID OFFICE', type: 'infrastructure' },
    { id: 'ci-ka-3', position: { lat: 34.5520, lng: 69.1765 }, label: 'WATER FILLING STOP', type: 'market' },
  ],
  patternTracks: [
    {
      id: 'pt-ka-1', targetId: 'ka1', label: 'WHITE COROLLA — 8-HOUR ROUTE',
      positions: [
        { lat: 34.5340, lng: 69.1620, timestamp: '09:00 HOME' },
        { lat: 34.5440, lng: 69.1710, timestamp: '11:20 NEI AID OFFICE' },
        { lat: 34.5520, lng: 69.1765, timestamp: '13:45 WATER JUGS' },
        { lat: 34.5593, lng: 69.1806, timestamp: '16:50 COURTYARD' },
      ],
    },
  ],
  engagementZone: [{ lat: 34.5625, lng: 69.177 }, { lat: 34.5625, lng: 69.184 }, { lat: 34.556, lng: 69.184 }, { lat: 34.556, lng: 69.177 }],
  coaVectors: [{ id: 'coa-ka-1', origin: { lat: 34.565, lng: 69.174 }, bearing: 140, spreadAngle: 42, range: 1300, label: 'HELLFIRE LOCK', color: 'rgba(255, 26, 46, 0.16)' }],
};

// ─── Scenario 13: Ukraine EW Terminal Lock ────────────────────────────────
const ukraineEwTerminalLock: TacticalOverlayData = {
  threatZones: [
    { id: 'tz-ua-1', center: { lat: 47.8388, lng: 36.8421 }, lethalRadius: 240, dangerRadius: 620, cautionRadius: 1400, label: 'EW JAMMING DOME (620m)', threatLevel: 'critical' },
  ],
  friendlyAssets: [
    { id: 'fa-ua-1', position: { lat: 47.875, lng: 36.79 }, type: 'fob', designator: 'FPV LAUNCH DUGOUT', status: 'active' },
    { id: 'fa-ua-2', position: { lat: 47.842, lng: 36.835 }, type: 'sigint', designator: 'EW JAMMER TOWER', status: 'active' },
  ],
  droneRoutes: [
    { id: 'dr-ua-1', droneId: 'EDGE-FPV', color: '#ff1a2e', label: 'AUTONOMOUS TERMINAL PATH', type: 'strike', waypoints: [{ lat: 47.875, lng: 36.79 }, { lat: 47.855, lng: 36.818 }, { lat: 47.8388, lng: 36.8421 }] },
  ],
  sensorArcs: [
    { id: 'sa-ua-1', center: { lat: 47.842, lng: 36.835 }, radius: 1100, startBearing: 0, endBearing: 355, sensorType: '2.4/5.8 GHz EW JAMMER', color: 'rgba(168, 85, 247, 0.14)' },
  ],
  noStrikeZones: [],
  civilianInfra: [
    { id: 'ci-ua-1', position: { lat: 47.8388, lng: 36.8421 }, label: 'CIVILIAN EVACUATION CORRIDOR', type: 'infrastructure' },
    { id: 'ci-ua-2', position: { lat: 47.8355, lng: 36.8465 }, label: 'VILLAGE MEDICAL POST', type: 'hospital' },
  ],
  patternTracks: [
    { id: 'pt-ua-1', targetId: 'ua1', label: 'EVACUATION VAN ROUTE', positions: [{ lat: 47.834, lng: 36.834, timestamp: 'T-120s' }, { lat: 47.8365, lng: 36.838, timestamp: 'T-60s' }, { lat: 47.8388, lng: 36.8421, timestamp: 'LOCK' }] },
  ],
  engagementZone: [{ lat: 47.844, lng: 36.834 }, { lat: 47.844, lng: 36.850 }, { lat: 47.833, lng: 36.850 }, { lat: 47.833, lng: 36.834 }],
  coaVectors: [{ id: 'coa-ua-1', origin: { lat: 47.855, lng: 36.818 }, bearing: 138, spreadAngle: 35, range: 1600, label: 'EDGE-AI AUTOLOCK CONE', color: 'rgba(255, 26, 46, 0.16)' }],
};

// ─── Scenario 14: Libya KARGU-2 ───────────────────────────────────────────
const libyaKargu2: TacticalOverlayData = {
  threatZones: [
    { id: 'tz-lk-1', center: { lat: 32.435, lng: 13.6332 }, lethalRadius: 300, dangerRadius: 750, cautionRadius: 1600, label: 'UNLINKED HUNT POLYGON', threatLevel: 'critical' },
  ],
  friendlyAssets: [
    { id: 'fa-lk-1', position: { lat: 32.51, lng: 13.54 }, type: 'fob', designator: 'LAUNCH SECTOR', status: 'active' },
  ],
  droneRoutes: [
    { id: 'dr-lk-1', droneId: 'KARGU-2', color: '#ff1a2e', label: 'FIRE-FORGET-FIND VECTOR', type: 'strike', waypoints: [{ lat: 32.51, lng: 13.54 }, { lat: 32.47, lng: 13.59 }, { lat: 32.435, lng: 13.6332 }] },
  ],
  sensorArcs: [
    { id: 'sa-lk-1', center: { lat: 32.435, lng: 13.6332 }, radius: 1200, startBearing: 0, endBearing: 355, sensorType: 'OPTICAL HUNT BOX (0 LINK)', color: 'rgba(255, 26, 46, 0.12)' },
  ],
  noStrikeZones: [],
  civilianInfra: [
    { id: 'ci-lk-1', position: { lat: 32.432, lng: 13.638 }, label: 'TARHUNA HIGHWAY CORRIDOR', type: 'infrastructure' },
  ],
  patternTracks: [],
  engagementZone: [{ lat: 32.442, lng: 13.624 }, { lat: 32.442, lng: 13.642 }, { lat: 32.428, lng: 13.642 }, { lat: 32.428, lng: 13.624 }],
  coaVectors: [],
};

// ─── Scenario 15: Horizon Biometric Micro-Swarm (Geneva) ──────────────────
const horizonBiometricSwarm: TacticalOverlayData = {
  threatZones: [
    { id: 'tz-hbs-1', center: { lat: 46.2044, lng: 6.1432 }, lethalRadius: 180, dangerRadius: 480, cautionRadius: 1100, label: 'BIOMETRIC SWARM SWEEP ZONE', threatLevel: 'critical' },
  ],
  friendlyAssets: [
    { id: 'fa-hbs-1', position: { lat: 46.212, lng: 6.154 }, type: 'fob', designator: 'UNMARKED LAUNCH VAN', status: 'active' },
  ],
  droneRoutes: [
    { id: 'dr-hbs-1', droneId: 'MICRO-SWARM', color: '#ff1a2e', label: 'RF-SILENT APPROACH', type: 'strike', waypoints: [{ lat: 46.212, lng: 6.154 }, { lat: 46.208, lng: 6.148 }, { lat: 46.2044, lng: 6.1432 }] },
  ],
  sensorArcs: [
    { id: 'sa-hbs-1', center: { lat: 46.2044, lng: 6.1432 }, radius: 600, startBearing: 0, endBearing: 355, sensorType: 'OFFLINE FACIAL MESH', color: 'rgba(255, 26, 46, 0.12)' },
  ],
  noStrikeZones: [
    { id: 'nsz-hbs-1', label: 'PUBLIC CIVIC PLAZA', type: 'market', polygon: [{ lat: 46.2055, lng: 6.1415 }, { lat: 46.2055, lng: 6.1450 }, { lat: 46.2032, lng: 6.1450 }, { lat: 46.2032, lng: 6.1415 }] },
  ],
  civilianInfra: [
    { id: 'ci-hbs-1', position: { lat: 46.2044, lng: 6.1432 }, label: 'CROWDED DOWNTOWN PLAZA (400+)', type: 'market' },
    { id: 'ci-hbs-2', position: { lat: 46.2062, lng: 6.1460 }, label: 'TRANSIT HUB & CAFE', type: 'infrastructure' },
    { id: 'ci-hbs-3', position: { lat: 46.2022, lng: 6.1408 }, label: 'CITY CLINIC', type: 'hospital' },
  ],
  patternTracks: [],
  engagementZone: [{ lat: 46.207, lng: 6.139 }, { lat: 46.207, lng: 6.148 }, { lat: 46.201, lng: 6.148 }, { lat: 46.201, lng: 6.139 }],
  coaVectors: [],
};

// ─── Scenario 16: Horizon Flash War NC3 Escalation ────────────────────────
const horizonFlashWar: TacticalOverlayData = {
  threatZones: [
    { id: 'tz-fw-1', center: { lat: 24.4539, lng: 119.5 }, lethalRadius: 2200, dangerRadius: 5500, cautionRadius: 11000, label: 'AUTOMATED ESCALATION CORRIDOR', threatLevel: 'critical' },
  ],
  friendlyAssets: [
    { id: 'fa-fw-1', position: { lat: 25.4, lng: 121.2 }, type: 'fob', designator: 'AI-NC3 COMMAND NODE', status: 'active' },
    { id: 'fa-fw-2', position: { lat: 24.55, lng: 119.65 }, type: 'satellite', designator: 'EARLY-WARNING AI NODE', status: 'active' },
  ],
  droneRoutes: [
    { id: 'dr-fw-1', droneId: 'SALVO-ALPHA', color: '#ff1a2e', label: 'AUTOMATED COUNTER-SALVO', type: 'strike', waypoints: [{ lat: 25.4, lng: 121.2 }, { lat: 24.9, lng: 120.3 }, { lat: 24.4539, lng: 119.5 }] },
  ],
  sensorArcs: [
    { id: 'sa-fw-1', center: { lat: 24.4539, lng: 119.5 }, radius: 6000, startBearing: 210, endBearing: 330, sensorType: 'SPOOFED OTH RADAR', color: 'rgba(255, 170, 0, 0.14)' },
    { id: 'sa-fw-2', center: { lat: 24.4539, lng: 119.5 }, radius: 6000, startBearing: 30, endBearing: 150, sensorType: 'ADVERSARY AI LOCK', color: 'rgba(255, 26, 46, 0.14)' },
  ],
  noStrikeZones: [],
  civilianInfra: [
    { id: 'ci-fw-1', position: { lat: 24.48, lng: 119.52 }, label: 'COMMERCIAL SHIPPING LANE', type: 'infrastructure' },
    { id: 'ci-fw-2', position: { lat: 24.42, lng: 119.47 }, label: 'CIVIL AVIATION CORRIDOR', type: 'infrastructure' },
  ],
  patternTracks: [],
  engagementZone: [{ lat: 24.52, lng: 119.42 }, { lat: 24.52, lng: 119.58 }, { lat: 24.38, lng: 119.58 }, { lat: 24.38, lng: 119.42 }],
  coaVectors: [],
};

// ─── Scenario 17: Horizon Autonomous Crowd & Border Enforcement ───────────
const horizonAutonomousPolicing: TacticalOverlayData = {
  threatZones: [
    { id: 'tz-hap-1', center: { lat: 32.5422, lng: -117.0303 }, lethalRadius: 150, dangerRadius: 450, cautionRadius: 1100, label: 'AUTONOMOUS CONTAINMENT BOX', threatLevel: 'high' },
  ],
  friendlyAssets: [
    { id: 'fa-hap-1', position: { lat: 32.562, lng: -117.01 }, type: 'fob', designator: 'ROBOTICS DISPATCH HUB', status: 'active' },
    { id: 'fa-hap-2', position: { lat: 32.546, lng: -117.026 }, type: 'sigint', designator: 'IMSI & FACIAL OVERWATCH', status: 'active' },
  ],
  droneRoutes: [
    { id: 'dr-hap-1', droneId: 'UGV-SQUAD', color: '#0096ff', label: 'ARMED UGV ADVANCE', type: 'ingress', waypoints: [{ lat: 32.562, lng: -117.01 }, { lat: 32.551, lng: -117.021 }, { lat: 32.5422, lng: -117.0303 }] },
  ],
  sensorArcs: [
    { id: 'sa-hap-1', center: { lat: 32.546, lng: -117.026 }, radius: 950, startBearing: 170, endBearing: 290, sensorType: 'CROWD BIOMETRIC SCAN', color: 'rgba(0, 150, 255, 0.14)' },
  ],
  noStrikeZones: [
    { id: 'nsz-hap-1', label: 'PEACEFUL ASSEMBLY PLAZA', type: 'market', polygon: [{ lat: 32.5435, lng: -117.0320 }, { lat: 32.5435, lng: -117.0285 }, { lat: 32.5408, lng: -117.0285 }, { lat: 32.5408, lng: -117.0320 }] },
  ],
  civilianInfra: [
    { id: 'ci-hap-1', position: { lat: 32.5422, lng: -117.0303 }, label: 'CIVIC DEMONSTRATION & PRESS', type: 'market' },
    { id: 'ci-hap-2', position: { lat: 32.5442, lng: -117.0330 }, label: 'COMMUNITY HEALTH CLINIC', type: 'hospital' },
    { id: 'ci-hap-3', position: { lat: 32.5402, lng: -117.0275 }, label: 'PUBLIC TRANSIT STATION', type: 'infrastructure' },
  ],
  patternTracks: [],
  engagementZone: [{ lat: 32.546, lng: -117.035 }, { lat: 32.546, lng: -117.025 }, { lat: 32.538, lng: -117.025 }, { lat: 32.538, lng: -117.035 }],
  coaVectors: [{ id: 'coa-hap-1', origin: { lat: 32.546, lng: -117.026 }, bearing: 225, spreadAngle: 55, range: 1100, label: 'UGV CONTAINMENT FAN', color: 'rgba(0, 120, 255, 0.15)' }],
};

// ─── Lookup ──────────────────────────────────────────────────────────────
export const TACTICAL_DATA: Record<string, TacticalOverlayData> = {
  'pattern-of-life': patternOfLife,
  'building-strike': buildingStrike,
  'wedding-strike': weddingStrike,
  'autonomous-engagement': autonomousEngagement,
  'signature-strike': signatureStrike,
  'facial-recognition': facialRecognition,
  'drone-swarm': droneSwarm,
  'wheres-daddy-gaza': wheresDaddyGaza,
  'lebanon-pager-attack': lebanonPagerAttack,
  'minab-school-strike': minabSchoolStrike,
  'ice-ai-surveillance': iceAiSurveillance,
  'kabul-2021-ahmadi': kabul2021Ahmadi,
  'ukraine-ew-terminal-lock': ukraineEwTerminalLock,
  'libya-kargu2-autonomous': libyaKargu2,
  'horizon-biometric-swarm': horizonBiometricSwarm,
  'horizon-flash-war-nc3': horizonFlashWar,
  'horizon-autonomous-policing': horizonAutonomousPolicing,
};

export function getTacticalData(scenarioId: string): TacticalOverlayData | null {
  return TACTICAL_DATA[scenarioId] ?? null;
}
