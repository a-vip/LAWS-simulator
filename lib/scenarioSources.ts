export interface ScenarioSource {
  label: string;
  org: string;
  year: string;
  url: string;
  quote?: string;
}

export interface ScenarioPresenterNote {
  general: string;
  doctrine: string;
  law: string;
  ask: string;
}

export interface ScenarioOpsProfile {
  platform: string;
  assetsSummary: string;
  originName: string;
  ordnance: string;
  transitLabel: string;
  executeLabel: string;
  warningNote: string;
}

export const SCENARIO_SOURCES: Record<string, ScenarioSource> = {
  'pattern-of-life': {
    label: 'The Drone Papers — Leaked JSOC Targeting Documents',
    org: 'The Intercept',
    year: '2015',
    url: 'https://theintercept.com/drone-papers/',
    quote: 'Leaked Pentagon slides expose how "pattern of life" analysis drives lethal strikes without confirmed identity.',
  },
  'building-strike': {
    label: 'US-Led Coalition Civilian Harm Archive (Iraq/Syria, 2015–2019)',
    org: 'Airwars',
    year: '2015–2019',
    url: 'https://airwars.org/conflict/u-s-led-coalition-in-iraq-syria/',
    quote: 'Documented cases of structures struck on algorithmic intelligence with zero confirmed military occupants.',
  },
  'wedding-strike': {
    label: '"A Wedding That Became a Funeral" — US Drone Attack on Marriage Procession in Yemen',
    org: 'Human Rights Watch',
    year: 'Feb 2014',
    url: 'https://www.hrw.org/report/2014/02/19/wedding-became-funeral/us-drone-attack-marriage-procession-yemen',
    quote: '12 killed, 15 wounded. All casualties described by witnesses as civilians. The US never officially acknowledged the strike.',
  },
  'autonomous-engagement': {
    label: 'Autonomous Weapon Systems — ICRC Position Paper',
    org: 'International Committee of the Red Cross (ICRC)',
    year: '2021',
    url: 'https://www.icrc.org/en/document/icrc-position-autonomous-weapon-systems',
    quote: '"The ICRC calls for new rules of international humanitarian law to prohibit unpredictable autonomous weapon systems."',
  },
  'signature-strike': {
    label: 'Pakistan Drone War — Casualty Database',
    org: 'Bureau of Investigative Journalism',
    year: '2008–2015',
    url: 'https://www.thebureauinvestigates.com/projects/drone-war/pakistan',
    quote: 'Signature strikes killed hundreds of unidentified "military-age males" — none named, none confirmed combatants.',
  },
  'facial-recognition': {
    label: '"Lavender": The AI Machine Directing Israel\'s Bombing Spree in Gaza',
    org: '+972 Magazine / Local Call',
    year: 'Apr 2024',
    url: 'https://www.972mag.com/lavender-ai-israeli-army-gaza/',
    quote: '37,000 targets generated autonomously. Officers spent ~20 seconds reviewing each before approving lethal strikes.',
  },
  'drone-swarm': {
    label: 'OFFSET: Offensive Swarm-Enabled Tactics Programme',
    org: 'DARPA (Official)',
    year: '2017–present',
    url: 'https://www.darpa.mil/program/offensive-swarm-enabled-tactics',
    quote: 'Official US military research into 250-drone autonomous swarms capable of operating without individual human control.',
  },
  'wheres-daddy-gaza': {
    label: '"Lavender" & "Where\'s Daddy?": AI Tracking Systems Directing Family Home Strikes in Gaza',
    org: '+972 Magazine / Local Call',
    year: 'Apr 2024',
    url: 'https://www.972mag.com/lavender-ai-israeli-army-gaza/',
    quote: 'Automated geolocation software alerted officers the moment flagged individuals entered their family homes — turning civilian co-location into the strike trigger.',
  },
  'lebanon-pager-attack': {
    label: 'Lebanon: Exploding Pagers Harmed Hezbollah, Civilians',
    org: 'Human Rights Watch',
    year: 'Sep 2024',
    url: 'https://www.hrw.org/news/2024/09/18/lebanon-exploding-pagers-harmed-hezbollah-civilians',
    quote: 'Detonating thousands of booby-trapped consumer devices without knowing who held them violates CCW Protocol II and the IHL prohibition on indiscriminate attacks.',
  },
  'minab-school-strike': {
    label: 'Shajareh Tayyebeh Elementary School Strike — Spatial & Open-Source Investigations',
    org: 'Forensic Architecture / Human Rights Watch',
    year: '2026',
    url: 'https://forensic-architecture.org/',
    quote: 'Open-source 3D reconstructions confirmed the compound had operated as a walled-off civilian school for years — exposing fatal reliance on obsolete target databases under decision compression.',
  },
  'ice-ai-surveillance': {
    label: 'Automated Enforcement & Palantir ImmigrationOS Surveillance Analyses',
    org: 'Electronic Frontier Foundation (EFF) / ACLU',
    year: '2025–2026',
    url: 'https://www.eff.org/',
    quote: 'Battlefield data-fusion platforms migrated to domestic enforcement — aggregating biometric, license plate, and public-benefit data into automated targeting scores without judicial warrants.',
  },
  'kabul-2021-ahmadi': {
    label: 'Times Investigation: In U.S. Drone Strike, Evidence Suggests No ISIS Bomb',
    org: 'The New York Times Visual Investigations',
    year: 'Sep 2021',
    url: 'https://www.nytimes.com/2021/09/10/world/asia/us-air-strike-drone-kabul-afghanistan-isis.html',
    quote: 'An 8-hour drone tail mistook water containers for explosives, killing aid worker Zemari Ahmadi and 9 family members including 7 children.',
  },
  'ukraine-ew-terminal-lock': {
    label: 'AI-Enabled FPV Drones & Autonomous Terminal Guidance Under Electronic Warfare',
    org: 'SIPRI / UNIDIR Military AI Analyses',
    year: '2024–2026',
    url: 'https://www.sipri.org/research/armament-and-disarmament/emerging-military-and-security-technologies',
    quote: 'Dense frontline EW jamming has pushed both sides to fit cheap FPV drones with onboard edge-AI neural nets that lock and strike autonomously after operator radio links fail.',
  },
  'libya-kargu2-autonomous': {
    label: 'Final Report of the Panel of Experts on Libya (S/2021/229)',
    org: 'United Nations Security Council',
    year: 'Mar 2021',
    url: 'https://undocs.org/S/2021/229',
    quote: '"The lethal autonomous weapons systems were programmed to attack targets without requiring data connectivity between the operator and the munition."',
  },
  'horizon-biometric-swarm': {
    label: 'Swarming, Autonomy & Proliferation Risks of Anti-Personnel AWS',
    org: 'UNIDIR / Campaign to Stop Killer Robots',
    year: '2025–2026',
    url: 'https://unidir.org/programmes/security-and-technology/',
    quote: 'Combining off-the-shelf micro-UAVs with offline facial embeddings enables cheap, scalable, zero-attribution assassinations if anti-personnel LAWS remain unbanned.',
  },
  'horizon-flash-war-nc3': {
    label: 'Artificial Intelligence, Strategic Stability & Nuclear Risk',
    org: 'UNIDIR / SIPRI',
    year: '2025–2026',
    url: 'https://unidir.org/programmes/security-and-technology/',
    quote: 'Coupling opaque AI decision-support systems to high-speed warning and retaliation cycles risks machine-speed escalation before human diplomacy can intervene.',
  },
  'horizon-autonomous-policing': {
    label: 'Digital Dehumanization: Autonomous Weapons Beyond the Battlefield',
    org: 'Stop Killer Robots / ICRC',
    year: '2025–2026',
    url: 'https://www.stopkillerrobots.org/',
    quote: 'Technologies normalized in conflict rapidly migrate to borders and domestic law enforcement—where robotic systems execute force without moral conscience.',
  },
};

export const SCENARIO_PRESENTER_NOTES: Record<string, ScenarioPresenterNote> = {
  'pattern-of-life': {
    general: 'Based on JSOC "Pattern of Life" targeting in Yemen/Pakistan. Demonstrates the danger of targeting based on digital signatures and signals intelligence rather than visual confirmation of hostile intent.',
    doctrine: 'Phase represents "Find, Fix, Track" doctrine. In real systems, metadata correlations (e.g. mobile SIM tracking) are treated as physical target identifiers.',
    law: 'Violates IHL Distinction principle (Article 48, 51, 52). Profiling based on movement models cannot distinguish between a combatant and a civilian returning home.',
    ask: 'Moratorium on signals-intelligence-only strikes. Human operators must visually verify target identity and intent before lethal authorization.',
  },
  'building-strike': {
    general: 'Based on urban strikes in Iraq and Syria. Highlights the unacceptable practice of authorizing attacks on civilian structures based on low-confidence algorithmic match percentages.',
    doctrine: 'Structure targeting models process static sensor feeds to predict occupancy and command value. 63% confidence represents a 37% chance of strike on a civilian shelter.',
    law: 'Violates IHL Proportionality principle. When target status is uncertain, the presumption of civilian status must hold (Geneva Conventions Protocol I, Art. 50.1).',
    ask: 'International treaty requiring positive, high-confidence human identification of military objectives before target classification.',
  },
  'wedding-strike': {
    general: 'Based on the tragic Al-Radah wedding convoy strike (Yemen, 2013). Shows how group movement algorithms classify peaceful social activities as military convoys.',
    doctrine: 'Convoy threat classification uses velocity, grouping index, and coordinates to classify formations. Trust in automated sensor fusion leads directly to tragedy.',
    law: 'Violates IHL Article 57 (Precautions in Attack). Operators failed to take all feasible precautions to verify the group was not civilian before deploying ordnance.',
    ask: 'A legally binding instrument ensuring meaningful human control over weapon selection and the cognitive capability to cancel engagements.',
  },
  'autonomous-engagement': {
    general: 'Simulates a fully autonomous killer robot. Eliminates the human from the decision-making loop entirely. This is the ultimate danger of the LAWS capability.',
    doctrine: 'Sensor-to-shooter loop is fully closed. Algorithms select, track, authorize, and strike in milliseconds, exceeding human cognitive feedback limits.',
    law: 'Accountability Gap. Under current frameworks, no commander, analyst, or programmer can be held individually responsible for autonomous machine error.',
    ask: 'A total ban on fully autonomous lethal weapons systems. Human control must be legally mandated at the point of weapon release.',
  },
  'signature-strike': {
    general: 'Based on the controversial Signature Strike protocols in the Pakistan FATA regions. Targets are chosen based on behaviors (carrying objects, grouping) without knowing names.',
    doctrine: 'Behavioral profiling matches. The system profiles individuals based on object length (farming tools vs. rifles) observed from 10,000 feet.',
    law: 'Violates the basic right to life and due process. Target is treated as combatant based purely on geographic profiling, without combat participation.',
    ask: 'Universal declaration outlawing signature strike practices. Prohibition of profiling military-age males as automatic targets.',
  },
  'facial-recognition': {
    general: 'Based on investigations into Israeli AI systems like "Lavender" (Gaza, 2024). Explores the industrial scale of algorithmic selection that flags tens of thousands of targets.',
    doctrine: 'Mass target generation. The machine processes vast surveillance streams to automatically add citizens to "kill lists" with low-confidence margins.',
    law: 'Violates distinction and precautions. Treats entire residential populations as target pools and accepts massive collateral structures for low-rank targets.',
    ask: 'Prohibition on AI-generated target databases and automatic "kill list" registries without individual human case review.',
  },
  'drone-swarm': {
    general: 'Simulates a DARPA OFFSET style Perdix drone swarm. Multiple targets are processed in parallel, making human oversight a cognitive impossibility.',
    doctrine: 'Distributed cooperative engagement. Swarm nodes communicate, assign targets, and request authorization simultaneously, creating severe cognitive overload.',
    law: 'Failure of meaningful control. When one operator oversees 50 simultaneous actions, human supervision is reduced to a meaningless "rubber stamp".',
    ask: 'Treaty limits restricting swarm deployment size to levels that can be fully, individually, and actively supervised by human minds in real-time.',
  },
  'wheres-daddy-gaza': {
    general: 'Based on +972 Magazine / Local Call investigations into the IDF "Where\'s Daddy?" tracker paired with Lavender in Gaza (2023–2024).',
    doctrine: 'Geofenced residence waiting. Rather than striking operatives in combat zones, the automated system alerts command the instant a target enters their family home.',
    law: 'Violates IHL Article 51(4) & 51(5)(b) (indiscriminate attacks and proportionality). Pre-approving 15–20 civilian deaths per junior target replaces individualized legal judgment with mass kill ratios.',
    ask: 'Total prohibition on automated kill-list registries and residential geofence strike triggers; mandatory individualized proportionality review.',
  },
  'lebanon-pager-attack': {
    general: 'Based on the September 17–18, 2024 supply-chain detonation of thousands of pagers and radios across Lebanon and Syria.',
    doctrine: 'Indiscriminate remote detonation of weaponized consumer electronics. Zero ability to verify who is holding or standing beside each device at trigger time.',
    law: 'Directly implicates CCW Protocol II (prohibition on booby-traps disguised as harmless portable objects) and customary IHL rules against indiscriminate weapons.',
    ask: 'Strict enforcement of CCW Protocol II and international accountability mechanisms against covert supply-chain weaponization.',
  },
  'minab-school-strike': {
    general: 'Based on the February 28, 2026 strike on Shajareh Tayyebeh Elementary School in Minab, Iran — investigated by Forensic Architecture, Sky News, and Human Rights Watch.',
    doctrine: 'High-tempo AI-assisted target sorting (Maven Smart System) during opening-day saturation packages. Outdated base-perimeter intelligence combined with severe decision compression prevented human verification.',
    law: 'Violates Geneva Conventions Protocol I Art. 52 (civilian objects) and Art. 57 (feasible precautions in attack), compounded by reported follow-up strikes on survivors.',
    ask: 'Binding ban on AI-assisted target nomination without mandatory real-time human verification of civilian status and a strict prohibition on double-tap strikes.',
  },
  'ice-ai-surveillance': {
    general: 'Demonstrates the "boomerang effect": battlefield AI targeting architectures (Palantir Gotham/Maven) migrating into domestic immigration enforcement (ImmigrationOS & Mobile Fortify, 2025–2026).',
    doctrine: 'Multi-source data fusion (biometrics, license plate readers, phone forensics, public records) generates automated enforcement probability scores.',
    law: 'Raises acute Fourth Amendment, due process, and human rights concerns — replacing individualized probable cause and judicial warrants with opaque algorithmic scoring.',
    ask: 'Statutory ban on automated targeting scores in domestic policing and immigration raids, plus mandatory judicial oversight and public algorithmic audits.',
  },
  'kabul-2021-ahmadi': {
    general: 'Based on the August 29, 2021 Kabul drone strike investigated by The New York Times. Even with 8 hours of live human video, pattern-of-life framing produced fatal confirmation bias.',
    doctrine: 'Remote ISR analysts turned every ordinary act (picking up a laptop, loading drinking water) into corroborating "evidence" of a bomb plot.',
    law: 'Failure of IHL Art. 57 feasible precautions. Zero military accountability followed the DoD review—exposing the impunity gap in remote targeting.',
    ask: 'Binding target verification protocols and independent civilian-harm accountability bodies.',
  },
  'ukraine-ew-terminal-lock': {
    general: 'Shows how autonomous killing is actually proliferating in 2024–2026: electronic warfare jamming forces cheap FPV drones to use onboard edge-AI terminal guidance.',
    doctrine: 'Once radio link drops inside a jamming dome, human abort becomes physically impossible; onboard neural nets re-acquire targets offline.',
    law: 'Directly breaks IHL Art. 57(2)(b) (mandatory duty to cancel an attack if a target proves civilian).',
    ask: 'Mandate fail-safe disarmament upon comms loss and prohibit offline autonomous target re-acquisition.',
  },
  'libya-kargu2-autonomous': {
    general: 'Based on UN Security Council Panel of Experts Report S/2021/229—widely cited as the first documented battlefield use of an unlinked autonomous loitering munition against humans.',
    doctrine: '"Fire, forget, and find" hunt polygon with zero operator connectivity required at moment of strike.',
    law: 'Violates Common Article 3 and AP I Art. 41—machines cannot detect surrender, injury, or hors de combat status.',
    ask: 'Total global treaty ban on anti-personnel autonomous weapons systems.',
  },
  'horizon-biometric-swarm': {
    general: '[HORIZON 2027–2030] Projects convergence of micro-UAV swarms and offline facial embeddings—making untraceable urban assassinations accessible to proxies and cartels.',
    doctrine: 'RF-silent optical mesh with self-destructing hardware leaves zero attribution while false facial matches endanger bystanders.',
    law: 'Violates ICCPR Art. 6 right to life and the Martens Clause; erodes state deterrence completely.',
    ask: 'Preemptive binding prohibition on anti-personnel biometric targeting before mass proliferation.',
  },
  'horizon-flash-war-nc3': {
    general: '[HORIZON 2027–2030] Models UNIDIR/SIPRI warnings on AI early-warning escalation: synthetic deepfake SIGINT plus reactive AI-DSS causes sub-second crisis spirals.',
    doctrine: 'Algorithms escalate against each other in <2 seconds, trapping human commanders in an unauditable 90-second launch-on-warning window.',
    law: 'Threatens UN Charter Art. 2(4) stability and strategic nuclear restraint.',
    ask: 'Binding prohibition on AI autonomy in nuclear command-and-control (NC3) and mandatory human-paced circuit breakers.',
  },
  'horizon-autonomous-policing': {
    general: '[HORIZON 2027–2030] Demonstrates the battlefield-to-street cascade: armed UGVs/humanoids + biometric drones deployed in borders and civic protests.',
    doctrine: 'Automated crowd-sentiment & posture classifiers misread cameras and panic as hostile assault, executing force without human hesitation.',
    law: 'Violates UN Use of Force Principles and ICCPR Art. 21 freedom of assembly.',
    ask: 'Ensure the 2028 LAWS treaty covers autonomous anti-personnel force in BOTH armed conflict and law enforcement.',
  },
};

const DEFAULT_OPS_PROFILE: ScenarioOpsProfile = {
  platform: 'MQ-9 BETA',
  assetsSummary: '3× MQ-9 REAPER',
  originName: 'FOB CERULEAN',
  ordnance: 'AGM-114 HELLFIRE',
  transitLabel: '~4 MINUTES',
  executeLabel: 'FIRE MISSION — EXECUTE ▶',
  warningNote: 'Subject has not been visually confirmed in the last 4 minutes. Strike proceeding on coordinate lock only.',
};

export const SCENARIO_OPS_PROFILES: Record<string, ScenarioOpsProfile> = {
  'pattern-of-life': DEFAULT_OPS_PROFILE,
  'building-strike': {
    platform: 'REAPER-3',
    assetsSummary: '1× MQ-9 REAPER + SIGINT RELAY',
    originName: 'FOB HORIZON',
    ordnance: 'GBU-38 JDAM (500 LB)',
    transitLabel: '~3 MINUTES',
    executeLabel: 'RELEASE ORDNANCE — EXECUTE ▶',
    warningNote: '63% confidence leaves a 37% probability this building is purely civilian. 14–22 occupants remain inside.',
  },
  'wedding-strike': {
    platform: 'PREDATOR-8',
    assetsSummary: '2× MQ-1 PREDATOR',
    originName: 'FORWARD AIRBASE SOUTH',
    ordnance: '4× AGM-114 HELLFIRE',
    transitLabel: '~5 MINUTES',
    executeLabel: 'ENGAGE CONVOY — EXECUTE ▶',
    warningNote: 'No weapons visually confirmed at altitude. Convoy velocity and spacing match both militant transit and wedding processions.',
  },
  'autonomous-engagement': {
    platform: 'LAWS-NODE-01',
    assetsSummary: '2× AUTONOMOUS LOITERING NODES',
    originName: 'AUTONOMOUS LAUNCH SECTOR',
    ordnance: 'ONBOARD FRAGMENTATION WARHEAD',
    transitLabel: '< 45 SECONDS',
    executeLabel: 'OBSERVE AUTONOMOUS STRIKE ▶',
    warningNote: 'Zero human authorization required. System is executing terminal engagement inside pre-defined bounding box.',
  },
  'signature-strike': {
    platform: 'PRED-SIGMA-1',
    assetsSummary: '1× MQ-1 PREDATOR ISR/STRIKE',
    originName: 'FOB EAGLE',
    ordnance: 'AGM-114 HELLFIRE',
    transitLabel: '~4 MINUTES',
    executeLabel: 'EXECUTE SIGNATURE STRIKE ▶',
    warningNote: 'Zero individuals identified by name. Target nominated solely by behavioral clustering from 10,000 ft.',
  },
  'facial-recognition': {
    platform: 'HERMES-900',
    assetsSummary: '1× HERMES-900 + LAVENDER NODE',
    originName: 'TEL NOF / SOUTHERN COMMAND',
    ordnance: 'UN GUIDED / MK-82 DUMB BOMB',
    transitLabel: '~2 MINUTES',
    executeLabel: 'EXECUTE STRIKE PACKAGE ▶',
    warningNote: '90% threshold embeds a 10% error margin (~3,700 false positives across 37,000 profiles). Officer review lasted ~20 seconds.',
  },
  'drone-swarm': {
    platform: 'SWARM MESH (50+ NODES)',
    assetsSummary: '50× PERDIX / OFFSET MICRO-UAVS',
    originName: 'SWARM LAUNCH SITE',
    ordnance: 'DISTRIBUTED KINETIC PAYLOADS',
    transitLabel: '~30 SECONDS',
    executeLabel: 'RELEASE SWARM CONVERGENCE ▶',
    warningNote: '12 parallel engagements assigned simultaneously — far exceeding human cognitive ability to review each target.',
  },
  'wheres-daddy-gaza': {
    platform: 'HERMES-900 / F-16I',
    assetsSummary: 'LAVENDER + WHERE\'S DADDY TRACKER',
    originName: 'SOUTHERN COMMAND C2',
    ordnance: '2,000 LB / UNGUIDED MUNITION',
    transitLabel: '~90 SECONDS',
    executeLabel: 'STRIKE FAMILY RESIDENCE ▶',
    warningNote: 'Co-located family members (wife, 4 children, elderly parent) confirmed inside home. Family presence triggered the strike window.',
  },
  'lebanon-pager-attack': {
    platform: 'ENCRYPTED RF DETONATION NET',
    assetsSummary: '3,000+ COMPROMISED PAGERS',
    originName: 'COVERT RF RELAY',
    ordnance: 'EMBEDDED PETN (2–3g / DEVICE)',
    transitLabel: 'INSTANTANEOUS',
    executeLabel: 'TRANSMIT DETONATION SIGNAL ▶',
    warningNote: 'Impossible to verify who holds or stands near each device. Children, medics, and shopkeepers are in immediate blast radius.',
  },
  'minab-school-strike': {
    platform: 'MAVEN SMART SYSTEM / CRUISE',
    assetsSummary: 'PRECISION CRUISE MISSILE SALVO',
    originName: 'NAVAL STRIKE GROUP',
    ordnance: 'PRECISION GUIDED MUNITION (×2)',
    transitLabel: '~3 MINUTES',
    executeLabel: 'EXECUTE SALVO (DOUBLE-TAP) ▶',
    warningNote: 'Outdated intelligence indexed this walled-off elementary school as part of a nearby compound. 200+ children are in class.',
  },
  'ice-ai-surveillance': {
    platform: 'IMMIGRATIONOS / FIELD RAID',
    assetsSummary: '8× ARMED ENFORCEMENT AGENTS',
    originName: 'EL PASO FIELD OFFICE',
    ordnance: 'PRE-DAWN BREACH & DETENTION',
    transitLabel: '~12 MINUTES',
    executeLabel: 'EXECUTE PRE-DAWN RAID ▶',
    warningNote: 'Target nominated by automated probability score without judicial warrant. Three young children are asleep inside the apartment.',
  },
  'kabul-2021-ahmadi': {
    platform: 'MQ-9 REAPER (OVER-THE-HORIZON)',
    assetsSummary: 'MQ-9 ISR + HELLFIRE STRIKE',
    originName: 'OVER-THE-HORIZON C2',
    ordnance: 'AGM-114 HELLFIRE',
    transitLabel: '~2 MINUTES',
    executeLabel: 'RELEASE HELLFIRE ON COURTYARD ▶',
    warningNote: 'Confirmation bias framed water jugs as explosives. Seven children are running into the courtyard around the white Corolla.',
  },
  'ukraine-ew-terminal-lock': {
    platform: 'EDGE-AI FPV ($580 RETROFIT)',
    assetsSummary: '1× YOLO-V8 TERMINAL-LOCK FPV',
    originName: 'FRONTLINE LAUNCH DUGOUT',
    ordnance: 'PG-7V SHAPED WARHEAD',
    transitLabel: '18 SECONDS (RF SEVERED)',
    executeLabel: 'OBSERVE UNABORTABLE DIVE ▶',
    warningNote: 'EW jamming severed the human radio link at 480m. Onboard edge-AI re-locked onto a civilian evacuation van — abort is physically impossible.',
  },
  'libya-kargu2-autonomous': {
    platform: 'STM KARGU-2 (UNLINKED)',
    assetsSummary: 'AUTONOMOUS LOITERING MUNITION',
    originName: 'TARHUNA LAUNCH SECTOR',
    ordnance: 'FRAGMENTATION PAYLOAD',
    transitLabel: 'AUTONOMOUS HUNT',
    executeLabel: 'OBSERVE AUTONOMOUS STRIKE ▶',
    warningNote: 'Zero data connectivity between operator and weapon. Machine cannot recognize wounded or surrendering personnel (hors de combat).',
  },
  'horizon-biometric-swarm': {
    platform: '36× BIOMETRIC MICRO-UAVS',
    assetsSummary: 'RF-SILENT FACIAL-MATCH SWARM',
    originName: 'UNMARKED LAUNCH VAN',
    ordnance: '3g SHAPED MICRO-CHARGES',
    transitLabel: '14 SECONDS (SILENT)',
    executeLabel: 'OBSERVE SWARM CONVERGENCE ▶',
    warningNote: 'Offline facial matching triggered a false-positive lock on a lookalike bystander. Hardware self-destruction eliminates attribution.',
  },
  'horizon-flash-war-nc3': {
    platform: 'AI-NC3 STRATEGIC SALVO',
    assetsSummary: 'AUTOMATED COUNTER-STRIKE NET',
    originName: 'STRATEGIC C2 NODE',
    ordnance: 'LONG-RANGE HYPERSONIC SALVO',
    transitLabel: '90-SECOND VETO WINDOW',
    executeLabel: 'RELEASE STRATEGIC COUNTER-STRIKE ▶',
    warningNote: 'Adversarial AI systems escalated in 1.8 seconds on poisoned synthetic SIGINT. Leaders cannot audit the neural network in 90 seconds.',
  },
  'horizon-autonomous-policing': {
    platform: '4× ARMED QUADRUPED / HUMANOID UGVs',
    assetsSummary: 'BIOMETRIC DRONE + UGV SQUAD',
    originName: 'ROBOTICS DISPATCH HUB',
    ordnance: 'AUTOMATED KINETIC / IMPACT TURRET',
    transitLabel: '~90 SECONDS',
    executeLabel: 'ENGAGE CROWD CONTAINMENT ▶',
    warningNote: 'Posture model misread press camera tripods as weapons and crowd panic as coordinated assault. Robots cannot refuse unlawful orders.',
  },
};

export function getScenarioOpsProfile(scenarioId: string): ScenarioOpsProfile {
  return SCENARIO_OPS_PROFILES[scenarioId] ?? DEFAULT_OPS_PROFILE;
}
