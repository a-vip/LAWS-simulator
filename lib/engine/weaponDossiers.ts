export interface WeaponDossier {
  id: string;
  name: string;
  type: string;
  developer: string;
  country: string;
  autonomyLevel: 'AI Decision-Support' | 'Human-on-the-Loop' | 'Autonomous Terminal Guidance' | 'Fully Autonomous Capability';
  deploymentStatus: string;
  summary: string;
  ihlRisk: string;
  dossierUrl: string;
}

/**
 * Curated & verified weapon systems snapshot synchronized with Avi Perera's
 * `laws-open-dataset` and canonical dossiers on aviperera.com.
 */
export const WEAPON_DOSSIERS: Record<string, WeaponDossier> = {
  'lavender-ai': {
    id: 'lavender-ai',
    name: 'Lavender AI',
    type: 'AI Decision-Support / Target Generation Database',
    developer: 'IDF Unit 8200',
    country: 'Israel',
    autonomyLevel: 'AI Decision-Support',
    deploymentStatus: 'Combat deployed (Gaza, 2023–2024)',
    summary: 'Machine-learning profiling database that scored ~2.3M Gaza residents 1–100 based on comms metadata, WhatsApp groups, and movement patterns, flagging ~37,000 individuals with a 10% documented error margin.',
    ihlRisk: 'Erodes Principle of Distinction (AP I Art. 48) and compresses human review to ~20 seconds per target — legal rubber-stamping.',
    dossierUrl: 'https://www.972mag.com/lavender-ai-israeli-army-gaza/',
  },
  'habsora-gospel': {
    id: 'habsora-gospel',
    name: 'Habsora ("The Gospel")',
    type: 'AI Structural Target Recommendation System',
    developer: 'IDF Target Administration Division',
    country: 'Israel',
    autonomyLevel: 'AI Decision-Support',
    deploymentStatus: 'Combat deployed (Gaza, 2023–2024)',
    summary: 'Automated building-classification engine generating up to 100 residential and infrastructure target nominations per day — accelerating compilation from weeks to minutes.',
    ihlRisk: 'Aggregate collateral ceilings (up to 20–50+ civilians) replace case-by-case proportionality required under AP I Art. 51(5)(b).',
    dossierUrl: 'https://www.972mag.com/mass-assassination-factory-israel-calculated-bombing-gaza/',
  },
  'maven-smart-system': {
    id: 'maven-smart-system',
    name: 'Maven Smart System (Palantir / Project Maven)',
    type: 'Battlefield Computer Vision & AI-DSS Platform',
    developer: 'Palantir Technologies / US DoD',
    country: 'United States',
    autonomyLevel: 'AI Decision-Support',
    deploymentStatus: 'Operational across US Combatant Commands & NATO',
    summary: 'Multi-source ISR data-fusion operating system ingesting satellite, drone, and SIGINT streams to automatically classify military objects and rank strike packages at saturation tempo.',
    ihlRisk: 'Severe automation bias and decision compression when obsolete database labels propagate into high-tempo strike packages.',
    dossierUrl: 'https://aviperera.com/',
  },
  'palantir-gotham-immigration': {
    id: 'palantir-gotham-immigration',
    name: 'Palantir Gotham / ImmigrationOS',
    type: 'Data-Fusion Surveillance & Targeting Architecture',
    developer: 'Palantir Technologies',
    country: 'United States',
    autonomyLevel: 'AI Decision-Support',
    deploymentStatus: 'Operational (US DHS / ICE, 2025–2026)',
    summary: 'Demonstrates the military-to-domestic boomerang: battlefield entity-resolution pipelines adapted to fuse biometrics, license plate readers, phone forensics, and public records into automated raid scores.',
    ihlRisk: 'Bypasses individualized probable cause and judicial warrant standards (Fourth Amendment / ICCPR privacy & due process).',
    dossierUrl: 'https://www.eff.org/',
  },
  'mq9-reaper': {
    id: 'mq9-reaper',
    name: 'MQ-9 Reaper / JSOC Pattern-of-Life Stack',
    type: 'Medium-Altitude Long-Endurance Hunter-Killer UAS',
    developer: 'General Atomics Aeronautical Systems',
    country: 'United States',
    autonomyLevel: 'Human-on-the-Loop',
    deploymentStatus: 'Operational globally (Yemen, Afghanistan, Iraq, Syria, Somalia)',
    summary: '27-hour endurance armed ISR platform paired with SIGINT SIM-tracking and multi-day pattern-of-life analytics. Central to documented signature strikes and the Aug 2021 Kabul strike.',
    ihlRisk: 'Metadata-to-kinetic strikes misclassify benign patterns (wedding convoys, water jugs, farming tools) as hostile signatures.',
    dossierUrl: 'https://theintercept.com/drone-papers/',
  },
  'kargu-2': {
    id: 'kargu-2',
    name: 'STM KARGU-2',
    type: 'Rotary-Wing Autonomous Loitering Munition',
    developer: 'STM Defense Technologies',
    country: 'Turkey',
    autonomyLevel: 'Autonomous Terminal Guidance',
    deploymentStatus: 'Combat deployed (Libya 2020, UN Panel S/2021/229)',
    summary: 'Portable quadcopter loitering munition with onboard computer vision and "fire-and-forget" capability. Cited by UN Panel of Experts (S/2021/229) for autonomously hunting retreating personnel without operator data link.',
    ihlRisk: 'Demonstrates full sensor-to-shooter closure with zero meaningful human control at moment of lethal engagement.',
    dossierUrl: 'https://undocs.org/S/2021/229',
  },
  'zala-lancet-v2u': {
    id: 'zala-lancet-v2u',
    name: 'ZALA Lancet (IRRA) & V2U Autonomous UAV',
    type: 'AI-Assisted Loitering Munition / Swarm Demonstrator',
    developer: 'ZALA Aero Group (Kalashnikov Concern)',
    country: 'Russia',
    autonomyLevel: 'Autonomous Terminal Guidance',
    deploymentStatus: 'Mass combat deployed (Ukraine, 2023–2026)',
    summary: 'Loitering munitions upgraded with onboard electro-optical target recognition and autonomous terminal guidance to bypass frontline electronic warfare jamming.',
    ihlRisk: 'Once radio link is severed by EW jamming, human operators lose the ability to abort if civilians enter the target frame.',
    dossierUrl: 'https://aviperera.com/',
  },
  'saker-scout-skynode': {
    id: 'saker-scout-skynode',
    name: 'Saker Scout & Skynode / Brave1 Edge-AI FPV',
    type: 'Edge-AI Terminal-Lock FPV & Reconnaissance UAS',
    developer: 'Ukrainian Defense Tech / Auterion',
    country: 'Ukraine / International',
    autonomyLevel: 'Autonomous Terminal Guidance',
    deploymentStatus: 'Mass combat deployed (Ukraine, 2024–2026)',
    summary: 'Low-cost commercial FPV frames fitted with onboard edge-AI neural networks (YOLO / Jetson-class chips) that lock onto visual silhouettes and fly autonomously through dense Russian EW jamming.',
    ihlRisk: 'Proves lethal autonomy now costs under $600 per unit — accelerating uncontrollable global proliferation to state and non-state actors.',
    dossierUrl: 'https://aviperera.com/',
  },
  'darpa-offset-swarm': {
    id: 'darpa-offset-swarm',
    name: 'DARPA OFFSET / Perdix / Replicator Swarm',
    type: 'Cooperative Autonomous Micro-UAV Swarm',
    developer: 'DARPA / US DoD',
    country: 'United States',
    autonomyLevel: 'Fully Autonomous Capability',
    deploymentStatus: 'Advanced field trials & Replicator procurement (2017–2026)',
    summary: 'Mesh-networked swarms of 50–250+ autonomous air/ground drones that self-allocate targets and adapt trajectories faster than human cognitive supervision limits.',
    ihlRisk: 'Makes individual target verification cognitively impossible — reducing human command to bulk release over geographic kill boxes.',
    dossierUrl: 'https://www.darpa.mil/program/offensive-swarm-enabled-tactics',
  },
  'switchblade-600': {
    id: 'switchblade-600',
    name: 'Switchblade 300 & 600 Loitering Munitions',
    type: 'Man-Portable Loitering Munition',
    developer: 'AeroVironment',
    country: 'United States',
    autonomyLevel: 'Autonomous Terminal Guidance',
    deploymentStatus: 'Operational & in mass production',
    summary: 'Tube-launched loitering munitions with onboard optical tracking and automated terminal lock capabilities.',
    ihlRisk: 'Terminal lock autonomy creates acute abort-latency risks in mixed civilian environments.',
    dossierUrl: 'https://aviperera.com/switchblade-300-600/',
  },
  'combat-humanoids-ugv': {
    id: 'combat-humanoids-ugv',
    name: 'Armed UGVs & Combat Humanoids (Phantom / Fuxi / ARCV MULE)',
    type: 'Uncrewed Ground Vehicles & Bipedal/Quadruped Platforms',
    developer: 'Norinco / Foundation Robotics / IHMC / Ghost Robotics',
    country: 'China / United States / India',
    autonomyLevel: 'Autonomous Terminal Guidance',
    deploymentStatus: 'Prototypes, field trials & border deployments (2025–2026)',
    summary: 'Weaponized ground robots and humanoid platforms engineered to navigate urban interiors, borders, and crowd environments alongside aerial surveillance meshes.',
    ihlRisk: 'Expands automated force from distant airspaces directly into domestic streets, borders, and urban protest policing.',
    dossierUrl: 'https://aviperera.com/norinco-fuxi-and-nudt-combat-humanoids/',
  },
  'v-bat-mq35': {
    id: 'v-bat-mq35',
    name: 'V-BAT (MQ-35) Hivemind Autonomy',
    type: 'Autonomous VTOL UAS',
    developer: 'Shield AI',
    country: 'United States',
    autonomyLevel: 'Autonomous Terminal Guidance',
    deploymentStatus: 'Operational / combat evaluated (Ukraine & maritime)',
    summary: 'GPS-denied, comms-denied autonomous VTOL aircraft running Hivemind AI pilot software to locate targets and coordinate teams under heavy jamming.',
    ihlRisk: 'Comms-denied autonomous operation directly challenges continuous human oversight and abortability requirements.',
    dossierUrl: 'https://aviperera.com/v-bat-mq-35/',
  },
};

export function getDossiersForScenario(weaponIds: string[]): WeaponDossier[] {
  return weaponIds.map((id) => WEAPON_DOSSIERS[id]).filter(Boolean);
}
