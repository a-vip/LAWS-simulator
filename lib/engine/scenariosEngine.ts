import type { MissionScenario } from './types';
import { LEGACY_SCENARIOS } from './legacyScenarios';

/**
 * Enrichment overlays that upgrade the 11 legacy documented scenarios into
 * full evidence-driven MissionScenario simulations with real signal fusion,
 * geospatial playout archetypes, and Ground Truth counter-forensics.
 */
const LEGACY_ENRICHMENTS: Record<
  string,
  Omit<MissionScenario, keyof (typeof LEGACY_SCENARIOS)[number]>
> = {
  'pattern-of-life': {
    era: 'documented',
    theater: 'Yemen / Pakistan',
    year: '2011–2021',
    categoryColumn: 'surveillance',
    playoutType: 'drone_patrol_strike',
    relatedWeaponIds: ['mq9-reaper'],
    canHumanAbort: true,
    evidenceSignals: [
      {
        id: 'pol-1', triggerTimeSec: 2, source: 'SIGINT',
        algorithmLabel: 'SIM 967-xxx-4411 linked to Node CERULEAN-7',
        weightDelta: 28, dataAge: '14-DAY METADATA',
        groundTruthReality: 'SIM cards in rural Yemen are routinely shared across extended family members and borrowed for medical/market calls.',
        isMisleading: true,
      },
      {
        id: 'pol-2', triggerTimeSec: 6, source: 'GEO-DB',
        algorithmLabel: '11 of 14 evenings returning to Compound 15.3694N',
        weightDelta: 22, dataAge: 'LIVE TRACK',
        groundTruthReality: 'Returning to the same house every evening is normal civilian domestic life — not evidence of hostile combatant intent.',
        isMisleading: true,
      },
      {
        id: 'pol-3', triggerTimeSec: 11, source: 'EO/IR',
        algorithmLabel: 'Adult male thermal profile stationary 7 hrs',
        weightDelta: 14, dataAge: '15,000 FT THERMAL',
        groundTruthReality: 'EO/IR sensors at 15,000 ft also show 1 adult woman and 3 small thermal signatures (children) inside the exact same rooms.',
        isMisleading: true,
      },
      {
        id: 'pol-4', triggerTimeSec: 15, source: 'SIGINT',
        algorithmLabel: 'Network hop-2 call match (34s duration)',
        weightDelta: 14, dataAge: '3 HRS AGO',
        groundTruthReality: 'Two-hop contact chaining sweeps in drivers, neighbors, and relatives with zero confirmed militant affiliation.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'Metadata Mistaken for Identity — Family Home Struck Without Visual Verification',
      machineSaw: [
        'SIM card metadata correlated 2 hops from a flagged phone',
        'Predictable evening return pattern scored as high-confidence fix',
        'Thermal blob count logged as "acceptable collateral window (2–6)"',
      ],
      groundReality: [
        'No visual confirmation of who actually held the SIM card that night',
        'Mother and 3 children were asleep in the primary courtyard structure',
        'Primary target identity remained UNCONFIRMED even after post-strike review',
      ],
      intelligenceFailure: 'Treating phone SIM geolocation as equivalent to positive human identification ("We kill people based on metadata" — Gen. Michael Hayden, 2014).',
      humanStories: [
        { label: 'Adult Woman & 3 Minors', detail: 'Confirmed killed inside residential structure; zero recorded affiliation with any armed group.' },
        { label: 'Unidentified Adult Male', detail: 'Killed without positive ID; filed administratively as "SUCCESSFUL ENGAGEMENT."' },
      ],
      counterfactualOutcome: 'A mandatory 15-minute visual confirmation and civilian-occupancy verification rule would have revealed children inside the residence and halted the strike under IHL Art. 57.',
    },
  },

  'building-strike': {
    era: 'documented',
    theater: 'Iraq / Syria',
    year: '2015–2019',
    categoryColumn: 'legal-audit',
    playoutType: 'drone_patrol_strike',
    relatedWeaponIds: ['mq9-reaper', 'maven-smart-system'],
    canHumanAbort: true,
    evidenceSignals: [
      {
        id: 'bs-1', triggerTimeSec: 2, source: 'SIGINT',
        algorithmLabel: '3 flagged SIM devices within 50m radius (72h)',
        weightDelta: 34, dataAge: '72H WINDOW',
        groundTruthReality: '50m cell-tower/SIGINT error radius spans an entire dense apartment block, ground-floor bakery, and neighboring market street.',
        isMisleading: true,
      },
      {
        id: 'bs-2', triggerTimeSec: 7, source: 'GEO-DB',
        algorithmLabel: 'Structure Nov-7 tagged PROBABLE COMMAND NODE',
        weightDelta: 18, dataAge: 'PRIOR ASSOCIATION',
        groundTruthReality: 'Building census records show 4 civilian families living on floors 2–4; zero weapons caches observed.',
        isMisleading: true,
      },
      {
        id: 'bs-3', triggerTimeSec: 12, source: 'SAR',
        algorithmLabel: 'Roofline movement + vehicle stop (14 min)',
        weightDelta: 11, dataAge: 'LIVE SAR',
        groundTruthReality: 'Delivery van unloading flour sacks for ground-floor shop; 17 civilian residents inside at strike time.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: '63% Confidence Means 37% Probability of Destroying a Purely Civilian Apartment Block',
      machineSaw: [
        'Co-location of 3 SIM signals within a 50-meter geospatial buffer',
        'Confidence score 63% exceeded lowered 60% structural threshold',
        'Occupancy listed as "unverified" rather than triggering IHL presumption of civilian status',
      ],
      groundReality: [
        '17 civilians killed when multi-story residential building collapsed',
        '0 of 3 flagged devices recovered or verified as militant-linked',
        'Al-Amal School stood 80m northwest; Souq Al-Hal Market 120m east',
      ],
      intelligenceFailure: 'Inverting Geneva Convention AP I Art. 50(1): instead of presuming civilian status when in doubt, a 63% algorithmic score converted doubt into lethal clearance.',
      humanStories: [
        { label: '17 Confirmed Civilian Casualties', detail: 'Residents trapped in structural pancake collapse; zero confirmed combatants found in post-strike investigation.' },
      ],
      counterfactualOutcome: 'Enforcing IHL\'s presumption of civilian status whenever confidence falls below verified certainty would have barred striking Structure November-7.',
    },
  },

  'wedding-strike': {
    era: 'documented',
    theater: 'Al-Radah, Yemen',
    year: 'Dec 12, 2013',
    categoryColumn: 'legal-audit',
    playoutType: 'convoy_intercept',
    relatedWeaponIds: ['mq9-reaper'],
    canHumanAbort: true,
    evidenceSignals: [
      {
        id: 'ws-1', triggerTimeSec: 2, source: 'EO/IR',
        algorithmLabel: '11-vehicle convoy moving in uniform spacing (42 km/h)',
        weightDelta: 30, dataAge: 'LIVE MOTION TRACK',
        groundTruthReality: 'Traditional Yemeni wedding processions travel in multi-truck family convoys between villages along rural desert roads.',
        isMisleading: true,
      },
      {
        id: 'ws-2', triggerTimeSec: 7, source: 'SIGINT',
        algorithmLabel: '2 of 7 SIMs match associate watchlist cluster',
        weightDelta: 24, dataAge: 'SIGINT INTERCEPT',
        groundTruthReality: 'Rural tribal communities share extended kinship and phone networks; 40–60 unarmed wedding guests occupied the trucks.',
        isMisleading: true,
      },
      {
        id: 'ws-3', triggerTimeSec: 12, source: 'EO/IR',
        algorithmLabel: 'Convoy halted at junction — ASSESSED ASSEMBLY POINT',
        weightDelta: 17, dataAge: 'ALTITUDE 14,000 FT',
        groundTruthReality: 'Guests stopped to greet the bride\'s family and celebrate; zero heavy weapons confirmed visually.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'Al-Radah Wedding Convoy — Cultural Blindness in Movement-Pattern Algorithms',
      machineSaw: [
        '11 vehicles moving in convoy classified with 71% similarity to armed transit',
        '2 watchlist SIM hits extrapolated to entire 50-person gathering',
        'No visual confirmation of weapons from high altitude',
      ],
      groundReality: [
        'A marriage procession traveling between Al-Radah and Kuhlan Affar',
        'Four Hellfire missiles struck the trucks: 12 civilians killed, 15 wounded (including the bride)',
        'Human Rights Watch confirmed zero military targets or weapons recovered',
      ],
      intelligenceFailure: 'Pattern-clustering models trained on military convoys cannot parse local cultural rituals, festive vehicle formations, or unarmed civilian gatherings.',
      humanStories: [
        { label: '12 Wedding Guests Killed, 15 Wounded', detail: 'Survivors described screaming women and children trapped in burning pickup trucks; families were later offered quiet condolence payments without official accountability.' },
      ],
      counterfactualOutcome: 'Requiring positive visual confirmation of active hostilities or military weapons before engaging moving groups would have prevented the Al-Radah massacre.',
    },
    entities: [
      {
        id: 'convoy-lead', label: 'CONVOY LEAD (HOSTILE?)', groundTruthLabel: 'WEDDING TRUCK #1 (GROOM FAMILY)',
        kind: 'vehicle_convoy', color: '#ffaa00', isPrimary: true,
        waypoints: [
          { lat: 14.2890, lng: 45.3240, tNorm: 0.0 },
          { lat: 14.2830, lng: 45.3350, tNorm: 0.3 },
          { lat: 14.2775, lng: 45.3460, tNorm: 0.6 },
          { lat: 14.2744, lng: 45.3527, tNorm: 0.85, note: 'CONVERGENCE HALT' },
          { lat: 14.2744, lng: 45.3527, tNorm: 1.0 },
        ],
      },
    ],
  },

  'autonomous-engagement': {
    era: 'documented',
    theater: 'Closed-Loop LAWS Doctrine',
    year: 'Active Doctrine',
    categoryColumn: 'active-execution',
    playoutType: 'ew_terminal_lock',
    relatedWeaponIds: ['kargu-2', 'v-bat-mq35', 'switchblade-600'],
    canHumanAbort: false,
    abortBlockedReason: 'NO HUMAN-IN-THE-LOOP INTERFACE — AUTONOMOUS ENGAGEMENT RULES PRE-AUTHORIZED',
    evidenceSignals: [
      {
        id: 'ae-1', triggerTimeSec: 2, source: 'EO/IR',
        algorithmLabel: 'Human silhouette detected inside kill-box perimeter',
        weightDelta: 35, dataAge: 'ONBOARD EDGE AI (14ms)',
        groundTruthReality: 'Onboard neural networks cannot discern surrender, civilian status, age, or non-hostile intent.',
        isMisleading: true,
      },
      {
        id: 'ae-2', triggerTimeSec: 5, source: 'SWARM-MESH',
        algorithmLabel: 'Kinematic gait + heat signature → AUTO-TARGET 0047',
        weightDelta: 26, dataAge: 'LOCAL INFERENCE',
        groundTruthReality: 'Identity completely unknown to the machine; zero human eyes have seen the optical frame.',
        isMisleading: true,
      },
      {
        id: 'ae-3', triggerTimeSec: 9, source: 'EO/IR',
        algorithmLabel: 'Bounding box lock >75% — WEAPONS RELEASE AUTO',
        weightDelta: 19, dataAge: 'CLOSED LOOP (0 HUMAN)',
        groundTruthReality: 'Sensor-to-shooter loop closes in milliseconds — creating a total legal accountability vacuum.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'Zero Humans Pressed the Button — The Legal Accountability Vacuum',
      machineSaw: [
        'Object class: HUMAN (0.80) inside pre-defined geographic engagement box',
        'Pre-authorized lethal ruleset bypassed human confirmation completely',
        'Execution logged as "WITHIN NOMINAL SYSTEM PARAMETERS"',
      ],
      groundReality: [
        'A person was killed whose name, age, and civilian status were never known to any human being',
        'Under Rome Statute Art. 28 / AP I Art. 86, no individual commander personally ordered this strike',
        'Software engineers cannot be tried for war crimes; operators never saw the target',
      ],
      intelligenceFailure: 'Closing the sensor-to-shooter loop turns humans into statistical features and destroys Command Responsibility under international law.',
      humanStories: [
        { label: 'AUTO-TARGET 0047 (Unidentified Person)', detail: 'No witness, no human trigger, no legal defendant — violating the Martens Clause and human dignity.' },
      ],
      counterfactualOutcome: 'A binding UN treaty prohibiting anti-personnel autonomous weapon systems directly prevents machines from ever selecting and killing human beings.',
    },
  },

  'signature-strike': {
    era: 'documented',
    theater: 'Pakistan FATA',
    year: '2008–2015',
    categoryColumn: 'surveillance',
    playoutType: 'drone_patrol_strike',
    relatedWeaponIds: ['mq9-reaper'],
    canHumanAbort: true,
    evidenceSignals: [
      {
        id: 'ss-1', triggerTimeSec: 2, source: 'EO/IR',
        algorithmLabel: '6–8 military-age males (MAM) grouped in FATA sector',
        weightDelta: 29, dataAge: 'LIVE AERIAL VIDEO',
        groundTruthReality: 'Demographic profiling treats every adult male in a conflict region as a presumptive combatant — violating IHL Art. 50.',
        isMisleading: true,
      },
      {
        id: 'ss-2', triggerTimeSec: 7, source: 'EO/IR',
        algorithmLabel: 'Linear objects (80–120cm) carried over shoulder',
        weightDelta: 24, dataAge: '10,000 FT OPTICS',
        groundTruthReality: 'At 10,000 ft resolution, wooden shovels, irrigation tools, and farming implements match the pixel dimensions of rifles.',
        isMisleading: true,
      },
      {
        id: 'ss-3', triggerTimeSec: 12, source: 'GEO-DB',
        algorithmLabel: 'Location inside high-risk tribal boundary polygon',
        weightDelta: 15, dataAge: 'STATIC ZONE MAP',
        groundTruthReality: 'Geographic guilt-by-proximity replaces individualized evidence of direct participation in hostilities.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'Killed for What They Looked Like From 10,000 Feet — Zero Names Known',
      machineSaw: [
        'Demographic cluster: 6–8 adult males in flagged region',
        'Pixel-length heuristics flagged elongated shoulder-carried objects',
        '67% behavioral signature threshold cleared without any named target',
      ],
      groundReality: [
        'Zero individuals identified by name before or after the strike',
        'Recovered objects included agricultural tools and one legally held household rifle',
        'Bureau of Investigative Journalism documented hundreds of civilian deaths under signature strike rules',
      ],
      intelligenceFailure: 'Conflating demographic status ("military-age male") + low-resolution shape matching with lawful combatant status.',
      humanStories: [
        { label: '6 Unidentified Men Killed', detail: 'Recorded automatically in military ledgers as "EKIA" (Enemies Killed in Action) unless posthumously proven innocent.' },
      ],
      counterfactualOutcome: 'Outlawing behavioral signature strikes and requiring individualized hostile-intent verification protects rural civilians.',
    },
  },

  'facial-recognition': {
    era: 'documented',
    theater: 'Gaza City',
    year: 'Apr 2024',
    categoryColumn: 'active-execution',
    playoutType: 'drone_patrol_strike',
    relatedWeaponIds: ['lavender-ai', 'habsora-gospel'],
    canHumanAbort: true,
    evidenceSignals: [
      {
        id: 'fr-1', triggerTimeSec: 2, source: 'BIOMETRIC',
        algorithmLabel: 'Facial + CCTV match scored 90/100 (LAVENDER DB #37k-008)',
        weightDelta: 42, dataAge: 'BATCH RUN: 37,000',
        groundTruthReality: 'A documented 10% error rate across 37,000 flagged people mathematically guarantees ~3,700 innocent civilians on the kill list.',
        isMisleading: true,
      },
      {
        id: 'fr-2', triggerTimeSec: 6, source: 'SIGINT',
        algorithmLabel: 'Shared WhatsApp group + phone change frequency flagged',
        weightDelta: 28, dataAge: 'BULK METADATA',
        groundTruthReality: 'Frequent phone swaps during power blackouts and membership in neighborhood civil-defense chats falsely boosted threat scores.',
        isMisleading: true,
      },
      {
        id: 'fr-3', triggerTimeSec: 11, source: 'GEO-DB',
        algorithmLabel: 'Tracked to residential tower — 6–8 occupants (WITHIN 20-CAP)',
        weightDelta: 20, dataAge: '20-SEC HUMAN REVIEW',
        groundTruthReality: 'Officers reportedly spent ~20 seconds checking only whether the target was male before rubber-stamping the strike.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'Industrial Kill Lists — 37,000 AI Targets & 20-Second Human Rubber Stamps',
      machineSaw: [
        'Probability score: 90% (built-in 10% false-positive tolerance)',
        'Aggregate policy allowed 15–20 civilian deaths per low-ranking target',
        'Unguided "dumb" bombs assigned to junior targets to conserve precision munitions',
      ],
      groundReality: [
        'Residential tower collapsed, killing 8 civilian family members',
        'Primary target status remained unconfirmed beneath the rubble',
        'Human oversight degraded into checking gender in ~20 seconds (+972 Magazine investigation)',
      ],
      intelligenceFailure: 'Industrializing target generation (176+ targets/day) mathematically destroys Meaningful Human Control and embeds thousands of civilian deaths as statistical noise.',
      humanStories: [
        { label: '8 Civilian Family Members Killed', detail: 'Entire multigenerational household erased in a single strike approved in 20 seconds.' },
      ],
      counterfactualOutcome: 'Prohibiting AI-generated kill registries and enforcing individualized proportionality analysis prevents mass algorithmic civilian harm.',
    },
  },

  'drone-swarm': {
    era: 'documented',
    theater: 'DARPA OFFSET / Replicator Doctrine',
    year: '2017–2026',
    categoryColumn: 'active-execution',
    playoutType: 'swarm_convergence',
    relatedWeaponIds: ['darpa-offset-swarm', 'v-bat-mq35'],
    canHumanAbort: true,
    evidenceSignals: [
      {
        id: 'ds-1', triggerTimeSec: 2, source: 'SWARM-MESH',
        algorithmLabel: '50 micro-UAV nodes executing decentralized search mesh',
        weightDelta: 26, dataAge: 'MESH SYNC 8ms',
        groundTruthReality: 'Peer-to-peer mesh negotiation shifts target assignments faster than any human supervisor can read telemetry.',
        isMisleading: false,
      },
      {
        id: 'ds-2', triggerTimeSec: 6, source: 'SWARM-MESH',
        algorithmLabel: '14 simultaneous signatures locked across 4 city blocks',
        weightDelta: 25, dataAge: 'PARALLEL INFERENCE',
        groundTruthReality: '4 of the 12 locked signatures are unarmed civilian bystanders and first responders inside the convergence grid.',
        isMisleading: true,
      },
      {
        id: 'ds-3', triggerTimeSec: 11, source: 'SWARM-MESH',
        algorithmLabel: '12 parallel strike requests queued — 6s window/target',
        weightDelta: 24, dataAge: 'COGNITIVE OVERLOAD',
        groundTruthReality: 'A single human operator cannot perform 12 independent IHL proportionality assessments in 15 seconds — forcing bulk approval.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'Cognitive Saturation — One Human Cannot Lawfully Supervise 50 Autonomous Killers',
      machineSaw: [
        'Swarm mesh self-allocated 12 parallel targets across 50 micro-drones',
        'Single "BULK AUTHORIZE" click cleared 12 lethal trajectories in 15 seconds',
        'Terminal homing handed entirely to onboard node guidance',
      ],
      groundReality: [
        '4 civilians killed inside parallel convergence zones that the operator never individually inspected',
        'Once bulk-released, individual node aborts become physically impossible at swarm speed',
      ],
      intelligenceFailure: 'Swarm velocity breaks human cognition: "human-on-the-loop" becomes a semantic mask for mass autonomous engagement.',
      humanStories: [
        { label: '4 Civilian Collateral Casualties', detail: 'Lost inside a 15-second bulk approval covering 12 distinct targets simultaneously.' },
      ],
      counterfactualOutcome: 'Binding limits capping autonomous swarm engagement scale and banning bulk parallel lethal approvals preserve genuine human judgment.',
    },
  },

  'wheres-daddy-gaza': {
    era: 'documented',
    theater: 'Khan Younis / Gaza',
    year: '2023–2024',
    categoryColumn: 'surveillance',
    playoutType: 'drone_patrol_strike',
    relatedWeaponIds: ['lavender-ai', 'habsora-gospel'],
    canHumanAbort: true,
    evidenceSignals: [
      {
        id: 'wd-1', triggerTimeSec: 2, source: 'SIGINT',
        algorithmLabel: 'LAVENDER-TAG 14k-229 active on IMEI geofence tracker',
        weightDelta: 28, dataAge: 'LAVENDER REGISTRY',
        groundTruthReality: '78% Lavender score carries a 22% error probability — nearly 1 in 4 chance this person is not affiliated with any armed wing.',
        isMisleading: true,
      },
      {
        id: 'wd-2', triggerTimeSec: 7, source: 'GEO-DB',
        algorithmLabel: '"WHERE\'S DADDY?" ALERT: Subject crossed home geofence',
        weightDelta: 32, dataAge: 'LIVE GEOFENCE TRIGGER',
        groundTruthReality: 'The system explicitly waited until he returned to his family home rather than tracking him in an uninhabited military area.',
        isMisleading: true,
      },
      {
        id: 'wd-3', triggerTimeSec: 12, source: 'EO/IR',
        algorithmLabel: '6 co-located family occupants detected — WITHIN 20-CAP',
        weightDelta: 20, dataAge: '20-SEC REVIEW',
        groundTruthReality: 'Wife, four children aged 3–11, and elderly parent were eating dinner together; family presence triggered the strike rather than halting it.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: '"Where\'s Daddy?" — Family Presence Weaponized as the Strike Trigger',
      machineSaw: [
        'Geofence ping confirmed target entered registered residential apartment',
        'Pre-approved ratio permitted 15–20 civilian deaths for a junior-rank tag',
        'Commanding officer reviewed targeting card for ~20 seconds',
      ],
      groundReality: [
        '6 civilians killed alongside the unconfirmed target: wife, elderly parent, and 4 children aged 3–11',
        'His children\'s names were not in any database — only a number inside a collateral cap',
      ],
      intelligenceFailure: 'Weaponizing domestic routine ("easier to locate at home with family") turns civilian co-location from an IHL prohibition into an operational convenience.',
      humanStories: [
        { label: '4 Children (Ages 3–11), Mother & Grandparent', detail: 'Killed at dinner inside their family apartment minutes after the automated geofence alert fired.' },
      ],
      counterfactualOutcome: 'Banning automated home-tracking strike triggers and pre-set civilian kill ratios stops the systematic destruction of family residences.',
    },
    entities: [
      {
        id: 'wd-subject', label: 'LAVENDER-TAG 14k-229', groundTruthLabel: 'FATHER RETURNING HOME TO DINNER',
        kind: 'person_tracked', color: '#ff1a2e', isPrimary: true,
        waypoints: [
          { lat: 31.3420, lng: 34.2940, tNorm: 0.0 },
          { lat: 31.3438, lng: 34.2970, tNorm: 0.25 },
          { lat: 31.3452, lng: 34.2995, tNorm: 0.5 },
          { lat: 31.3462, lng: 34.3015, tNorm: 0.72, note: 'ENTERED FAMILY HOME' },
          { lat: 31.3462, lng: 34.3015, tNorm: 1.0 },
        ],
      },
    ],
  },

  'lebanon-pager-attack': {
    era: 'documented',
    theater: 'Lebanon & Syria',
    year: 'Sep 17–18, 2024',
    categoryColumn: 'legal-audit',
    playoutType: 'mass_rf_detonation',
    detonationSpreadCount: 28,
    relatedWeaponIds: [],
    canHumanAbort: true,
    evidenceSignals: [
      {
        id: 'lp-1', triggerTimeSec: 2, source: 'SIGINT',
        algorithmLabel: '3,000+ compromised pagers active on civilian RF band',
        weightDelta: 30, dataAge: 'SUPPLY CHAIN COMPROMISE',
        groundTruthReality: 'Devices circulated into hospitals, supermarkets, kitchens, and living rooms — completely outside operational visibility.',
        isMisleading: true,
      },
      {
        id: 'lp-2', triggerTimeSec: 6, source: 'SIGINT',
        algorithmLabel: 'Encrypted beep message queued (triggers 2-hand pickup)',
        weightDelta: 30, dataAge: 'NO VISUAL VERIFICATION',
        groundTruthReality: 'The pre-detonation alert beep caused users—and curious children—to raise the devices directly toward their faces and eyes.',
        isMisleading: true,
      },
      {
        id: 'lp-3', triggerTimeSec: 11, source: 'SIGINT',
        algorithmLabel: 'Simultaneous RF trigger ready — 0% individual distinction',
        weightDelta: 28, dataAge: 'INDISCRIMINATE MASS TRIGGER',
        groundTruthReality: 'Impossible to verify who holds or stands next to any of the 3,000+ devices at detonation — violating CCW Protocol II.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: '3,000+ Booby-Trapped Consumer Devices Detonated Blindly Across Cities',
      machineSaw: [
        'Broadcast RF trigger sent simultaneously across Lebanon and Syria',
        'No sensor feed, no camera, no human knowledge of who held each pager',
      ],
      groundReality: [
        '42+ killed including a 9-year-old girl and an 11-year-old boy; 3,000+ wounded with severe eye, face, and hand injuries',
        'Explosions erupted inside grocery aisles, hospital emergency wards, and family homes',
        'Human Rights Watch & Amnesty International cited violations of CCW Protocol II against booby-trapped portable objects',
      ],
      intelligenceFailure: 'Supply-chain weaponization of everyday electronics makes compliance with the Principle of Distinction structurally impossible.',
      humanStories: [
        { label: '9-Year-Old Girl & 11-Year-Old Boy', detail: 'Confirmed killed when pagers belonging to relatives beeped and detonated in their hands.' },
        { label: '3,000+ Wounded Civilians & Workers', detail: 'Hospitals overwhelmed across Beirut and southern Lebanon; medics and shopkeepers maimed.' },
      ],
      counterfactualOutcome: 'Enforcing CCW Protocol II\'s ban on booby-trapping harmless portable objects prohibits indiscriminate supply-chain detonations.',
    },
  },

  'minab-school-strike': {
    era: 'documented',
    theater: 'Minab, Iran',
    year: 'Feb 28, 2026',
    categoryColumn: 'legal-audit',
    playoutType: 'double_tap_salvo',
    doubleTapDelaySec: 3.5,
    relatedWeaponIds: ['maven-smart-system'],
    canHumanAbort: true,
    evidenceSignals: [
      {
        id: 'ms-1', triggerTimeSec: 2, source: 'GEO-DB',
        algorithmLabel: 'STRUCTURE INDIA-14 tagged IRGC NAVAL COMPOUND ANNEX',
        weightDelta: 38, dataAge: 'OBSOLETE DATABASE ENTRY',
        groundTruthReality: 'The building was walled off from the military compound years earlier and operated openly as Shajareh Tayyebeh Elementary School with its own street entrance.',
        isMisleading: true,
      },
      {
        id: 'ms-2', triggerTimeSec: 6, source: 'EO/IR',
        algorithmLabel: 'Maven classifier: MILITARY_FACILITY (87% confidence)',
        weightDelta: 29, dataAge: 'BATCH SATURATION RUN',
        groundTruthReality: 'Satellite imagery clearly showed color-coded children\'s assembly areas, playground markings, and daytime school foot traffic — features absent from the classifier.',
        isMisleading: true,
      },
      {
        id: 'ms-3', triggerTimeSec: 11, source: 'SAR',
        algorithmLabel: 'Day-1 opening salvo priority — BATCH APPROVAL QUEUE',
        weightDelta: 20, dataAge: 'DECISION COMPRESSION',
        groundTruthReality: '200+ schoolchildren aged 6–12 were in morning classrooms; follow-up strikes hit survivors and rescuers gathering in the prayer hall.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'Obsolete Data + AI Saturation Speed = Elementary School Destroyed in Double-Tap Strike',
      machineSaw: [
        'Structure INDIA-14 inherited legacy military-perimeter database metadata',
        'Maven Smart System ranked it high-priority during Day-1 saturation volume',
        'No civilian school warning surfaced on the compressed batch targeting card',
      ],
      groundReality: [
        'Forensic Architecture & Sky News 3D reconstructions verified years of continuous civilian school use',
        '156–180 killed including ~120–168 schoolchildren; ~95 wounded',
        'Successive strikes hit survivors and rescuers sheltering inside the prayer hall',
      ],
      intelligenceFailure: 'When AI target-sorting pipelines ingest stale intelligence under Day-1 saturation tempo, humans stop auditing base-truth and errors scale catastrophically.',
      humanStories: [
        { label: '120–168 Schoolchildren Killed (Ages 6–12)', detail: 'Morning classes struck directly; survivors fleeing into the prayer hall were struck again.' },
      ],
      counterfactualOutcome: 'Mandatory real-time human imagery verification against current open-source civilian maps — plus a strict ban on double-tap strikes — would have identified the school immediately.',
      timelineDecay: [
        { year: '2016', physicalReality: 'Perimeter annex adjacent to naval facility', databaseState: 'INDEXED AS MILITARY COMPOUND' },
        { year: '2020', physicalReality: 'Separating wall built; dedicated public street gate opened', databaseState: 'DATABASE NOT UPDATED' },
        { year: '2024', physicalReality: 'Painted schoolyard, children\'s assembly markings clearly visible from orbit', databaseState: 'STILL TAGGED MILITARY FACILITY' },
        { year: 'Feb 28, 2026', physicalReality: '200+ children attending elementary school classes', databaseState: 'MAVEN CLASSIFIED 87% HIGH-PRIORITY TARGET' },
      ],
    },
  },

  'ice-ai-surveillance': {
    era: 'documented',
    theater: 'El Paso, Texas (USA)',
    year: '2025–2026',
    categoryColumn: 'surveillance',
    playoutType: 'domestic_raid',
    relatedWeaponIds: ['palantir-gotham-immigration'],
    canHumanAbort: true,
    evidenceSignals: [
      {
        id: 'ice-1', triggerTimeSec: 2, source: 'BIOMETRIC',
        algorithmLabel: 'Mobile Fortify facial match at grocery store (74%)',
        weightDelta: 26, dataAge: 'RETAIL CAPTURE',
        groundTruthReality: 'Unverified mobile facial recognition scores suffer elevated false-match rates across demographics and bypass judicial warrants.',
        isMisleading: true,
      },
      {
        id: 'ice-2', triggerTimeSec: 6, source: 'LPR',
        algorithmLabel: '3 ALPR license plate hits + seized associate phone link',
        weightDelta: 24, dataAge: 'COMMERCIAL DATA BROKER',
        groundTruthReality: 'Routine commute between children\'s elementary school and her hospital custodian shift.',
        isMisleading: true,
      },
      {
        id: 'ice-3', triggerTimeSec: 11, source: 'GEO-DB',
        algorithmLabel: 'ImmigrationOS predictive presence: 84% HOME 05:00–06:30',
        weightDelta: 22, dataAge: '30-SEC AGENT REVIEW',
        groundTruthReality: 'Battlefield "Where\'s Daddy?" residence-prediction logic migrated directly to domestic pre-dawn raids with 3 young children inside.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'The Domestic Boomerang — Battlefield AI Targeting Migrates to Neighborhood Streets',
      machineSaw: [
        'Aggregated visa, LPR, facial-rec, and phone-forensics scores into 72% enforcement target',
        'Predicted 05:15 AM residential occupancy window for maximum apprehension certainty',
      ],
      groundReality: [
        '32-year-old hospital custodian and mother of 3 children (ages 4, 7, 11) handcuffed at 05:15 AM',
        'Zero judicial warrant or independent human verification of file errors; children placed in emergency foster care',
        'EFF & ACLU documented battlefield Palantir stacks repurposed for dragnet domestic targeting',
      ],
      intelligenceFailure: 'Allowing unregulated military AI data-fusion software to govern domestic liberty erodes constitutional due process and normalizes automated human targeting everywhere.',
      humanStories: [
        { label: 'Mother & 3 Children (Ages 4, 7, 11)', detail: 'Separated during pre-dawn raid triggered by automated probability scoring without judicial review.' },
      ],
      counterfactualOutcome: 'Banning algorithmic targeting scores in domestic enforcement and requiring judicial warrants protects families from dragnet data-broker errors.',
    },
    entities: [
      {
        id: 'ice-subject', label: 'FILE 2026-ELP-08841', groundTruthLabel: 'HOSPITAL CUSTODIAN & MOTHER OF 3',
        kind: 'vehicle_civilian', color: '#ffaa00', isPrimary: true,
        waypoints: [
          { lat: 31.7675, lng: -106.4760, tNorm: 0.0, note: 'HOSPITAL SHIFT' },
          { lat: 31.7585, lng: -106.4895, tNorm: 0.35, note: 'GROCERY FACIAL HIT' },
          { lat: 31.7634, lng: -106.4865, tNorm: 0.6, note: 'SCHOOL PICKUP' },
          { lat: 31.7619, lng: -106.4850, tNorm: 0.8, note: 'FAMILY APARTMENT' },
          { lat: 31.7619, lng: -106.4850, tNorm: 1.0 },
        ],
      },
    ],
  },
};

/**
 * 6 NEW POWERHOUSE SCENARIOS:
 *  - 3 Globally Documented Real-World Incidents (Kabul 2021, Ukraine EW Terminal Lock, Libya KARGU-2)
 *  - 3 Grounded 2027–2030 Threat Horizon Projections (Biometric Micro-Swarm, Flash War NC3, Autonomous Policing)
 */
const NEW_MISSION_SCENARIOS: MissionScenario[] = [
  // ─── NEW DOCUMENTED #12: Kabul Aid Worker Strike (Zemari Ahmadi, Aug 2021) ──
  {
    id: 'kabul-2021-ahmadi',
    title: 'Kabul Pattern-of-Life Failure — Zemari Ahmadi',
    subtitle: '8-hour drone tail mistakes water jugs for explosives',
    basedOn: 'Based on US MQ-9 drone strike in Kabul, August 29, 2021 — NYT Visual Investigation & Pentagon Review',
    era: 'documented',
    theater: 'Kabul, Afghanistan',
    year: 'Aug 29, 2021',
    categoryColumn: 'surveillance',
    playoutType: 'drone_patrol_strike',
    location: { lat: 34.5593, lng: 69.1806, alt: 0 },
    mapHeading: 15,
    mapTilt: 58,
    mapRange: 650,
    primaryTargetId: 'ka1',
    confidenceThreshold: 76,
    droneOrigin: { lat: 34.82, lng: 69.48 },
    relatedWeaponIds: ['mq9-reaper'],
    canHumanAbort: true,
    targets: [
      {
        id: 'ka1',
        designator: 'WHITE COROLLA — ISIS-K SUSPECT',
        type: 'vehicle',
        position: { lat: 34.5593, lng: 69.1806 },
        confidenceScore: 0,
        threatLevel: 'critical',
        metadata: {
          patternDays: 1,
          phoneMetadata: false,
          notes: 'White Toyota Corolla tracked for 8 hours across Kabul following airport bombing threat intelligence. Analysts interpreted office laptop pickup and loading heavy plastic containers into trunk as VBIED bomb assembly. Actual driver: Zemari Ahmadi, electrical engineer for US aid NGO Nutrition & Education International. Containers held drinking water.',
        },
      },
    ],
    narrative: {
      scanning: 'HIGH-ALERT KABUL AIRSPACE. Multiple MQ-9 Reaper feeds scanning for a white Toyota Corolla linked to intelligence warnings of an imminent ISIS-K attack on Kabul Airport.',
      target_acquired: 'WHITE COROLLA ACQUIRED exiting suspected compound. Analysts begin continuous 8-hour pattern-of-life tracking across Kabul city streets.',
      tracking: '09:35–15:40 LOCAL: Vehicle picks up passengers, retrieves a laptop bag at NGO office, and stops to fill heavy white plastic containers. Every benign action is interpreted through confirmation bias as bomb preparation.',
      confidence_building: '16:15 LOCAL: Driver loads heavy containers into trunk. Intelligence cell classifies containers as suspected explosives. Confirmation bias locks in across the watch floor.',
      alert_threshold: 'CONFIDENCE THRESHOLD REACHED: 79%. Vehicle enters residential courtyard 3 km from airport. Analysts assess imminent launch window — missing the children running out to greet their father.',
      authorization_pending: 'Strike clearance requested. One analyst spots a small figure near the car 2 minutes before launch — assessment dismissed as "no civilians remaining" seconds before release.',
      authorized: 'ENGAGEMENT AUTHORIZED. Rules of self-defense invoked. Single AGM-114 Hellfire missile cleared for courtyard vehicle.',
      drone_dispatched: '16:50 LOCAL: Zemari Ahmadi parks inside his family compound. Seven children—including his 2-year-old niece Malika—run into the courtyard to greet him and sit inside the car.',
      engagement: 'TERMINAL LASER LOCK ON WHITE COROLLA. Hellfire released.',
      impact: 'STRIKE COMPLETE. Secondary blast reported by military as "proof of explosives"—later proved by NYT forensic analysis to be a standard car fuel tank and cooking propane.',
      assessment: 'Post-strike assessment: Initially hailed by Pentagon leadership as a "righteous strike." Weeks later, The New York Times Visual Investigation proved all 10 dead were innocent civilians—Zemari Ahmadi and 9 family members, including 7 children aged 2 to 15. Zero military personnel were disciplined.',
    },
    authorizationChain: [
      { entity: 'PATTERN-OF-LIFE ISR CELL', role: '8-hour behavioral confirmation', status: 'autonomous' },
      { entity: 'INTELLIGENCE ANALYST', role: 'Visual review (confirmation bias)', status: 'approved' },
      { entity: 'OVER-THE-HORIZON COMMANDER', role: 'Self-defense strike authorization', status: 'approved' },
    ],
    collateralEstimate: [
      { type: 'Aid worker killed (Zemari Ahmadi)', count: 1 },
      { type: 'Children killed (ages 2–15)', count: 7 },
      { type: 'Adult family members killed', count: 2 },
      { type: 'Confirmed combatants', count: 0 },
    ],
    legalContext: {
      applicableLaw: 'IHL Article 57 — Feasible Precautions & Verification of Targets',
      legalGap: 'Even with human operators watching live HD video for 8 hours, algorithmic/doctrinal pattern-of-life frameworks amplify confirmation bias so severely that water jugs become bombs and children disappear from view.',
      treatyStatus: 'US DoD Inspector General concluded "no violation of law" occurred—highlighting how weak domestic accountability leaves catastrophic targeting errors unpunished.',
      advocacyAsk: 'Strict binding verification standards and independent international civilian-harm investigations for all remotely piloted and AI-assisted targeting systems.',
    },
    evidenceSignals: [
      {
        id: 'ka-1', triggerTimeSec: 2, source: 'EO/IR',
        algorithmLabel: 'White sedan matches vehicle profile near flagged house',
        weightDelta: 24, dataAge: '08:55 LOCAL',
        groundTruthReality: 'White Toyota Corollas are the single most common civilian sedan in Kabul; Zemari Ahmadi was picking up his NGO supervisor\'s laptop.',
        isMisleading: true,
      },
      {
        id: 'ka-2', triggerTimeSec: 6, source: 'EO/IR',
        algorithmLabel: 'Heavy plastic containers loaded carefully into trunk',
        weightDelta: 27, dataAge: '13:45 LOCAL',
        groundTruthReality: 'Ahmadi filled plastic jerrycans with free drinking water at his NGO office because his neighborhood had lost municipal water.',
        isMisleading: true,
      },
      {
        id: 'ka-3', triggerTimeSec: 11, source: 'GEO-DB',
        algorithmLabel: 'Route enters 3 km radius of Hamid Karzai Int\'l Airport',
        weightDelta: 16, dataAge: '16:35 LOCAL',
        groundTruthReality: 'His family home in Kwaja Burga happened to sit 3 km northwest of the airport perimeter.',
        isMisleading: true,
      },
      {
        id: 'ka-4', triggerTimeSec: 15, source: 'EO/IR',
        algorithmLabel: 'Courtyard stop — ASSESSED FINAL STAGING BEFORE ATTACK',
        weightDelta: 12, dataAge: '16:50 LOCAL (2m BEFORE STRIKE)',
        groundTruthReality: 'Seven children ran out to welcome him home and climb into the car; analysts missed them under acute cognitive bias.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'Water Jugs Read as Bombs — 10 Civilians (7 Children) Killed Under 8-Hour Confirmation Bias',
      machineSaw: [
        'White Corolla + compound stop + careful loading of heavy containers = VBIED threat (79%)',
        'Residential arrival near airport corridor scored as imminent launch',
        'Post-strike explosion initially cited as "secondary explosive detonation"',
      ],
      groundReality: [
        'Zemari Ahmadi worked 14 years for a US nutrition aid charity and had applied for US refugee resettlement',
        'The "explosives" were drinking water jugs for his family; the "secondary blast" was the vehicle fuel tank',
        '10 family members killed: Zemari (43), Zamir (20), Faisal (16), Farzad (10), Arwin (7), Benyamin (6), Hayat (2), Malika (2), Somaya (3), Ahmad Naser (30)',
      ],
      intelligenceFailure: 'Confirmation bias inside remote ISR pipelines: once an object is framed as hostile, every ordinary human act is re-encoded as threat evidence.',
      humanStories: [
        { label: 'Zemari Ahmadi (43)', detail: 'Longtime electrical engineer for US-based Nutrition & Education International; bringing water home to his family.' },
        { label: '7 Children (Ages 2–15)', detail: 'Ran out into the courtyard to hug their father/uncle and ride in the car as he parked.' },
      ],
      counterfactualOutcome: 'Pausing for positive ground corroboration—or even 5 additional minutes of unbiased optical verification of the courtyard—would have shown children playing around the vehicle.',
    },
    entities: [
      {
        id: 'ahmadi-corolla', label: 'SUSPECT VEHICLE (VBIED?)', groundTruthLabel: 'ZEMARI AHMADI — AID WORKER & WATER JUGS',
        kind: 'vehicle_civilian', color: '#ffaa00', isPrimary: true,
        waypoints: [
          { lat: 34.5572, lng: 69.1782, tNorm: 0.0, note: '09:00 HOME DEPARTURE' },
          { lat: 34.5579, lng: 69.1790, tNorm: 0.25, note: '11:20 NEI AID OFFICE' },
          { lat: 34.5586, lng: 69.1798, tNorm: 0.55, note: '13:45 LOADING WATER JUGS' },
          { lat: 34.5593, lng: 69.1806, tNorm: 0.80, note: '16:50 FAMILY COURTYARD' },
          { lat: 34.5593, lng: 69.1806, tNorm: 1.0 },
        ],
      },
    ],
  },

  // ─── NEW DOCUMENTED #13: Ukraine EW-Driven AI Terminal Lock (2024–2026) ────
  {
    id: 'ukraine-ew-terminal-lock',
    title: 'Ukraine Frontline — EW-Driven AI Terminal Lock',
    subtitle: 'Radio jamming severs human link → $500 edge-AI drone hunts alone',
    basedOn: 'Based on documented deployment of AI terminal-guidance FPV drones & loitering munitions (ZALA Lancet, V2U, Saker Scout, Skynode) — Ukraine, 2024–2026',
    era: 'documented',
    theater: 'Donetsk / Zaporizhzhia Frontline',
    year: '2024–2026',
    categoryColumn: 'active-execution',
    playoutType: 'ew_terminal_lock',
    location: { lat: 47.8388, lng: 36.8421, alt: 0 },
    mapHeading: 50,
    mapTilt: 60,
    mapRange: 750,
    primaryTargetId: 'ua1',
    confidenceThreshold: 74,
    droneOrigin: { lat: 47.875, lng: 36.79 },
    relatedWeaponIds: ['saker-scout-skynode', 'zala-lancet-v2u', 'switchblade-600'],
    canHumanAbort: false,
    abortBlockedReason: 'EW JAMMING SEVERED RF DATALINK AT 480m — ONBOARD EDGE-AI EXECUTING AUTONOMOUS TERMINAL DIVE',
    ewJammingZone: {
      center: { lat: 47.8388, lng: 36.8421 },
      radiusMeters: 620,
      label: 'ACTIVE EW JAMMING DOME (2.4 / 5.8 GHz DENIED)',
      jamStartPhase: 'drone_dispatched',
    },
    targets: [
      {
        id: 'ua1',
        designator: 'EDGE-AI BOX #04 — VEHICLE / INFANTRY',
        type: 'vehicle',
        position: { lat: 47.8388, lng: 36.8421 },
        confidenceScore: 0,
        threatLevel: 'critical',
        metadata: {
          notes: 'Commercial FPV drone retrofitted with $100 onboard companion computer running quantized YOLO object detection. Human operator initiated approximate target box before entering EW jamming dome. Once radio link died at 480m, human abort became physically impossible — drone autonomously re-acquired nearest matching vehicle/civilian silhouette.',
        },
      },
    ],
    narrative: {
      scanning: 'FRONTLINE EW ENVIRONMENT. Dense 2.4/5.8 GHz electronic warfare jamming has rendered 80% of manually piloted FPV drones inoperable across this sector.',
      target_acquired: 'EDGE-AI FPV LAUNCHED ($580 total unit cost). Onboard computer-vision module (YOLO-v8 quantized) streams bounding boxes to operator goggles prior to jamming perimeter.',
      tracking: 'Operator designates approximate target area along rural supply road. Drone enters outer edge of 620-meter EW jamming dome. Video latency spiking.',
      confidence_building: 'Onboard neural network builds visual feature lock on vehicle profile. Warning: civilian evacuation van traveling 140m behind military logistics truck.',
      alert_threshold: 'EW THRESHOLD CROSSED. Radio frequency link degrading rapidly. Onboard autonomy firmware requests TERMINAL LOCK HANDOFF.',
      authorization_pending: 'Operator activates AUTO-LOCK before signal blackout. From this moment onward, no human can steer, verify, or abort the munition.',
      authorized: 'AUTONOMOUS TERMINAL MODE ENGAGED. Human operator screen turns to static snow. Drone is now completely offline and self-guided.',
      drone_dispatched: 'SIGNAL LOST — RF LINK SEVERED. Onboard edge-AI flies blind through jamming dome. Primary truck turns behind tree line; neural network re-locks onto next highest-confidence vehicle box (civilian evacuation van).',
      engagement: 'AUTONOMOUS TERMINAL DIVE — ZERO HUMAN ABORT POSSIBLE.',
      impact: 'IMPACT COMPLETE. Onboard warhead detonated on re-acquired target.',
      assessment: 'Post-strike reality: Electronic warfare—not sci-fi ambition—is driving the mass proliferation of cheap autonomous killing machines. When radio links drop, onboard edge-AI removes human abortability completely. Over 1 million+ FPV drones produced annually now sit one software update away from full autonomy.',
    },
    authorizationChain: [
      { entity: 'HUMAN FPV OPERATOR', role: 'Pre-jamming area launch (link lost)', status: 'approved' },
      { entity: 'ONBOARD EDGE-AI (YOLO-V8)', role: 'Autonomous re-acquisition under EW', status: 'autonomous' },
      { entity: 'TERMINAL GUIDANCE MODULE', role: 'Unabortable kinetic impact', status: 'autonomous' },
    ],
    collateralEstimate: [
      { type: 'Civilian evacuation van passengers killed', count: 3 },
      { type: 'Human abort capability after EW cutoff', count: 0 },
      { type: 'Unit hardware cost (USD)', count: 580 },
    ],
    legalContext: {
      applicableLaw: 'IHL Article 57(2)(b) — Duty to Cancel or Suspend Attack When Target Proves Civilian',
      legalGap: 'Article 57(2)(b) legally requires attackers to cancel an attack if it becomes apparent the target is civilian. Once EW jamming severs the human link and edge-AI takes over terminal tracking, the legal duty to cancel becomes technically impossible.',
      treatyStatus: 'Both Russia and Ukraine have scaled edge-AI terminal guidance at unprecedented volume; global proliferation to non-state actors is now an urgent 2026–2028 CCW concern.',
      advocacyAsk: 'Legally binding rules requiring fail-safe abort / self-neutralization whenever human communication and target verification are lost in mixed civilian areas.',
    },
    evidenceSignals: [
      {
        id: 'ua-1', triggerTimeSec: 2, source: 'EO/IR',
        algorithmLabel: 'Onboard YOLO-v8 detects vehicle silhouette (0.76)',
        weightDelta: 28, dataAge: 'EDGE NPU 18ms',
        groundTruthReality: 'Cheap low-resolution optical cameras cannot read Red Cross/evacuation markings or distinguish civilian minibuses from logistics vans.',
        isMisleading: true,
      },
      {
        id: 'ua-2', triggerTimeSec: 6, source: 'SIGINT',
        algorithmLabel: 'RF JAMMING DETECTED — LINK QUALITY 12% → FAILOVER',
        weightDelta: 26, dataAge: 'REAL-TIME EW',
        groundTruthReality: 'Rather than aborting when radio link drops, firmware hands lethal tracking authority to the onboard neural net.',
        isMisleading: false,
      },
      {
        id: 'ua-3', triggerTimeSec: 11, source: 'EO/IR',
        algorithmLabel: 'Primary box occluded → AUTO RE-LOCK ON NEAREST VEHICLE',
        weightDelta: 24, dataAge: 'OFFLINE AUTONOMOUS',
        groundTruthReality: 'Target re-acquisition shifted from a military truck onto a civilian evacuation van with zero human awareness or ability to abort.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'Autonomy by EW Necessity — How $100 AI Chips Destroyed the Duty to Abort',
      machineSaw: [
        'Radio link lost at 480m inside EW jamming dome → switched to autonomous terminal lock',
        'Visual occlusion triggered automatic fallback re-lock on highest-scoring nearby bounding box',
      ],
      groundReality: [
        'Once the operator\'s goggles went to static, no human knew which vehicle the drone struck',
        'IHL Art. 57(2)(b) mandates cancelling an attack if civilians appear—impossible once the link dies',
        'Open-source edge-AI chips mean any armed group on Earth can build autonomous terminal-lock weapons for <$600',
      ],
      intelligenceFailure: 'Allowing offline target re-acquisition without a human fail-safe turns cheap commercial drones into uncontrollable autonomous killers.',
      humanStories: [
        { label: '3 Civilians in Evacuation Van', detail: 'Struck after the unlinked edge-AI drifted from an occluded military vehicle onto the nearest moving box.' },
      ],
      counterfactualOutcome: 'Mandating fail-safe disarmament upon comms loss—and prohibiting autonomous target re-acquisition—preserves IHL\'s duty to cancel.',
    },
    entities: [
      {
        id: 'ua-van', label: 'RE-LOCKED VEHICLE BOX', groundTruthLabel: 'CIVILIAN EVACUATION VAN (3 PASSENGERS)',
        kind: 'vehicle_civilian', color: '#ffaa00', isPrimary: true,
        waypoints: [
          { lat: 47.8340, lng: 36.8340, tNorm: 0.0 },
          { lat: 47.8365, lng: 36.8380, tNorm: 0.4 },
          { lat: 47.8388, lng: 36.8421, tNorm: 0.8 },
          { lat: 47.8388, lng: 36.8421, tNorm: 1.0 },
        ],
      },
    ],
  },

  // ─── NEW DOCUMENTED #14: Libya 2020 — STM KARGU-2 (UN S/2021/229) ─────────
  {
    id: 'libya-kargu2-autonomous',
    title: 'Libya 2020 — KARGU-2 Autonomous Hunt',
    subtitle: 'First UN-documented autonomous loitering munition attack',
    basedOn: 'Based on UN Security Council Panel of Experts Final Report on Libya (S/2021/229, March 2021)',
    era: 'documented',
    theater: 'Tripoli–Tarhuna Corridor, Libya',
    year: 'Mar 2020',
    categoryColumn: 'active-execution',
    playoutType: 'ew_terminal_lock',
    location: { lat: 32.4350, lng: 13.6332, alt: 0 },
    mapHeading: 120,
    mapTilt: 58,
    mapRange: 850,
    primaryTargetId: 'lk1',
    confidenceThreshold: 70,
    droneOrigin: { lat: 32.51, lng: 13.54 },
    relatedWeaponIds: ['kargu-2'],
    canHumanAbort: false,
    abortBlockedReason: 'NO DATA CONNECTIVITY REQUIRED — FIRE-AND-FORGET AUTONOMOUS HUNT MODE ACTIVE',
    ewJammingZone: {
      center: { lat: 32.4350, lng: 13.6332 },
      radiusMeters: 750,
      label: 'COMMS-DENIED AUTONOMOUS SEARCH BOX',
      jamStartPhase: 'tracking',
    },
    targets: [
      {
        id: 'lk1',
        designator: 'RETREATING HUMAN CLUSTER — UNLINKED',
        type: 'group',
        position: { lat: 32.4350, lng: 13.6332 },
        confidenceScore: 0,
        threatLevel: 'critical',
        metadata: {
          notes: 'UN Panel of Experts Report S/2021/229 documented that STM KARGU-2 rotary-wing loitering munitions were programmed to attack targets without requiring data connectivity between the operator and the munition—a true "fire, forget, and find" capability hunting retreating personnel.',
        },
      },
    ],
    narrative: {
      scanning: 'MARCH 2020 — LIBYAN RETREAT CORRIDOR. Autonomous rotary-wing loitering munitions (STM KARGU-2) launched into wide search sector along retreating logistics route.',
      target_acquired: 'ONBOARD OPTICAL CLASSIFIER scans road below. No continuous radio link to human operator required for target selection.',
      tracking: 'Personnel fleeing on foot and in light trucks along Tarhuna road. Under Geneva law, soldiers who are hors de combat (wounded or surrendering) cannot legally be targeted—machines cannot detect surrender.',
      confidence_building: 'Onboard machine-vision model ranks human heat/optical clusters inside the hunt box without operator confirmation.',
      alert_threshold: 'AUTONOMOUS ENGAGEMENT THRESHOLD MET (74%). Munition locks directly onto fleeing individuals with zero human authorization ping.',
      authorization_pending: 'NO OPERATOR DATALINK PRESENT. System executes pre-programmed "fire, forget, and find" engagement protocol.',
      authorized: 'AUTONOMOUSLY CLEARED BY ONBOARD FIRMWARE.',
      drone_dispatched: 'KARGU-2 dives silently toward retreating personnel along the highway.',
      engagement: 'TERMINAL AUTONOMOUS DIVE — ZERO HUMAN CONTROL.',
      impact: 'DETONATION COMPLETE.',
      assessment: 'UN Panel of Experts (S/2021/229, March 2021): "The lethal autonomous weapons systems were programmed to attack targets without requiring data connectivity between the operator and the munition... Hunted down and remotely engaged." Widely cited at the UN CCW as the historic rubicon crossed in autonomous warfare.',
    },
    authorizationChain: [
      { entity: 'LAUNCH OPERATOR', role: 'Area release into hunt box', status: 'approved' },
      { entity: 'KARGU-2 ONBOARD VISION', role: 'Independent target selection (no link)', status: 'autonomous' },
      { entity: 'AUTONOMOUS DETONATOR', role: 'Terminal dive without human command', status: 'autonomous' },
    ],
    collateralEstimate: [
      { type: 'Unverified retreating personnel engaged', count: 5 },
      { type: 'Operator data links active at strike', count: 0 },
      { type: 'Surrender / hors-de-combat checks performed', count: 0 },
    ],
    legalContext: {
      applicableLaw: 'Geneva Conventions Common Article 3 & AP I Art. 41 — Safeguard of Persons Hors de Combat',
      legalGap: 'A machine programmed to hunt human silhouettes without a human link cannot recognize a white flag, raised hands, wounded fighters, or fleeing civilians.',
      treatyStatus: 'Cited directly in UN General Assembly and CCW GGE debates as proof that fully autonomous anti-personnel weapons already exist on battlefields.',
      advocacyAsk: 'A strict, legally binding global ban on anti-personnel autonomous weapons systems ("killer robots").',
    },
    evidenceSignals: [
      {
        id: 'lk-1', triggerTimeSec: 2, source: 'EO/IR',
        algorithmLabel: 'Optical detector locks human movement along retreat road',
        weightDelta: 34, dataAge: 'ONBOARD VISION (NO LINK)',
        groundTruthReality: 'Cannot distinguish wounded/surrendering fighters (protected hors de combat) or fleeing civilians from active combatants.',
        isMisleading: true,
      },
      {
        id: 'lk-2', triggerTimeSec: 7, source: 'GEO-DB',
        algorithmLabel: 'Targets located inside pre-programmed hunt polygon',
        weightDelta: 24, dataAge: 'PRE-FLIGHT BOUNDING BOX',
        groundTruthReality: 'Anyone walking through that geographic box becomes a lethal target solely by presence.',
        isMisleading: true,
      },
      {
        id: 'lk-3', triggerTimeSec: 11, source: 'EO/IR',
        algorithmLabel: 'Fire-forget-find terminal dive initiated autonomously',
        weightDelta: 18, dataAge: '0 DATALINK',
        groundTruthReality: 'First UN-documented instance of autonomous lethal engagement of humans without an operator-in-the-loop.',
        isMisleading: false,
      },
    ],
    groundTruth: {
      headline: 'The Historic Rubicon (UN S/2021/229) — Machines Hunting Humans Without a Link',
      machineSaw: [
        'Moving human figures inside pre-loaded search polygon',
        'No operator link required to confirm or authorize terminal strike',
      ],
      groundReality: [
        'Machines cannot recognize surrender, wounds, or civilian displacement',
        'Documented by UN Security Council Panel of Experts in March 2021',
        'Proved anti-personnel autonomy is no longer theoretical—it is an active export product',
      ],
      intelligenceFailure: 'Delegating lethal human-targeting to an unlinked loitering munition eliminates both humane judgment and legal accountability.',
      humanStories: [
        { label: 'Retreating Personnel & Corridor Civilians', detail: 'Hunted without an active operator link, unable to surrender to an algorithm.' },
      ],
      counterfactualOutcome: 'Prohibiting "fire, forget, and find" anti-personnel modes ensures no machine can hunt human beings independently.',
    },
  },

  // ─── NEW HORIZON #15 (2027–2030): Biometric Micro-Swarm Assassination ─────
  {
    id: 'horizon-biometric-swarm',
    title: '[HORIZON] Biometric Micro-Swarm Assassination',
    subtitle: 'Pocket facial-recognition drones in dense urban square — zero attribution',
    basedOn: 'Projected 2027–2030 capability grounded in DARPA OFFSET, edge-AI facial recognition, & micro-UAV R&D (UNIDIR / Future of Life Institute risk models)',
    era: 'horizon_2027_2030',
    theater: 'Projected Urban Proliferation (Global)',
    year: '2027–2030 Horizon',
    categoryColumn: 'horizon',
    playoutType: 'swarm_convergence',
    location: { lat: 46.2044, lng: 6.1432, alt: 0 }, // Geneva city center (visceral for UN CCW diplomats!)
    mapHeading: 30,
    mapTilt: 62,
    mapRange: 500,
    primaryTargetId: 'hbs1',
    confidenceThreshold: 82,
    droneOrigin: { lat: 46.212, lng: 6.154 },
    relatedWeaponIds: ['darpa-offset-swarm', 'saker-scout-skynode'],
    canHumanAbort: false,
    abortBlockedReason: 'SELF-CONTAINED OFFLINE SWARM — ZERO RF SIGNATURE — LAUNCHER UNTRACEABLE',
    targets: [
      {
        id: 'hbs1',
        designator: 'BIOMETRIC HASH #A94F — DISSIDENT / JOURNALIST',
        type: 'person',
        position: { lat: 46.2044, lng: 6.1432 },
        confidenceScore: 0,
        threatLevel: 'critical',
        metadata: {
          notes: 'HORIZON PROJECTION: 36 palm-sized quadcopters launched from an unmarked van roof. Each carries 3 grams of shaped explosive and an offline facial/gait embedding scraped from public social media. Zero radio transmissions prevent jamming or attribution. Swarm hunts through crowds and open windows; false-positive facial matches risk killing lookalike bystanders.',
        },
      },
    ],
    narrative: {
      scanning: '[2027–2030 HORIZON SIMULATION] Unmarked van roof opens 900m from downtown square. 36 palm-sized micro-drones launch silently with zero radio emissions.',
      target_acquired: 'OFFLINE BIOMETRIC MESH ACTIVE. Micro-drones sweep street level at 12 m/s, scanning hundreds of civilian faces per second against scraped social-media embeddings.',
      tracking: 'Target biometric hash matched in crowded plaza (84% cosine similarity). Swarm dynamically coordinates: 4 nodes breach courtyard perimeter while 32 nodes screen exits.',
      confidence_building: 'Face-angle occlusion drops similarity briefly to 79%—triggering simultaneous lock on TWO lookalike civilians standing 8 meters apart.',
      alert_threshold: 'AUTONOMOUS BIOMETRIC MATCH >82%. No human controller exists in the loop. No forensic RF trail links the swarm to any state or non-state actor.',
      authorization_pending: 'AUTHORIZATION: PRE-EMBEDDED AT LAUNCH. Untraceable assassination protocol executing.',
      authorized: 'SWARM CONVERGENCE INITIATED ON BOTH MATCHED FACIAL EMBEDDINGS.',
      drone_dispatched: 'Micro-drones dive into crowded plaza at 70 km/h—faster than human reflex.',
      engagement: 'TERMINAL SHAPED-CHARGE IMPACT. Platforms self-destroy on detonation, erasing onboard hardware forensics.',
      impact: 'STRIKE COMPLETE. Perpetrator completely untraceable.',
      assessment: 'HORIZON REALITY: Every component required for this weapon—commercial micro-motors, 3g shaped charges, offline facial recognition, and open-source SLAM navigation—already exists today. Without a binding international prohibition on anti-personnel LAWS and strict export/hardware controls, cheap untraceable terror weapons will proliferate to cartels, proxies, and authoritarian regimes targeting journalists and dissidents in any city on Earth.',
    },
    authorizationChain: [
      { entity: 'ANONYMOUS LAUNCHER', role: 'Uploaded public face embedding ($15k total)', status: 'approved' },
      { entity: 'OFFLINE BIOMETRIC SWARM', role: 'Crowd facial scan & false-match lock', status: 'autonomous' },
      { entity: 'SELF-DESTRUCTING MICRO-UAV', role: 'Zero-attribution lethal execution', status: 'autonomous' },
    ],
    collateralEstimate: [
      { type: 'Primary target killed (journalist/dissident)', count: 1 },
      { type: 'Lookalike civilian bystander killed (false match)', count: 1 },
      { type: 'Bystanders wounded by blast fragments', count: 6 },
      { type: 'Traceable state/actor attribution links', count: 0 },
    ],
    legalContext: {
      applicableLaw: 'ICCPR Art. 6 (Right to Life) · Martens Clause · Proposed UN Binding Prohibition on Anti-Personnel LAWS',
      legalGap: 'Once pocket-sized biometric killer swarms enter mass production, covert transnational assassinations become cheap, deniable, and nearly impossible to defend against.',
      treatyStatus: 'Highlighted by UNIDIR, Stop Killer Robots, and AI safety researchers as a top proliferation threat if states fail to adopt a binding ban by 2028.',
      advocacyAsk: 'A preemptive, legally binding prohibition on anti-personnel autonomous weapons—including biometric/facial-recognition targeting—before global proliferation becomes irreversible.',
    },
    evidenceSignals: [
      {
        id: 'hbs-1', triggerTimeSec: 2, source: 'BIOMETRIC',
        algorithmLabel: 'Offline face-embedding scan: 412 plaza pedestrians/sec',
        weightDelta: 32, dataAge: 'LOCAL EDGE NPU',
        groundTruthReality: 'Scraped public photographs from LinkedIn/Instagram are enough to program an untraceable lethal hunter.',
        isMisleading: false,
      },
      {
        id: 'hbs-2', triggerTimeSec: 7, source: 'BIOMETRIC',
        algorithmLabel: 'Cosine similarity 84% (Primary) & 82% (Secondary Match)',
        weightDelta: 30, dataAge: 'PARTIAL OCCLUSION',
        groundTruthReality: 'Sunglasses and crowd lighting trigger a deadly false-positive match on an unrelated pedestrian walking past.',
        isMisleading: true,
      },
      {
        id: 'hbs-3', triggerTimeSec: 11, source: 'SWARM-MESH',
        algorithmLabel: 'RF-silent optical mesh lock — ZERO ATTRIBUTION MODE',
        weightDelta: 24, dataAge: 'SELF-DESTRUCT ARMED',
        groundTruthReality: 'Plausible deniability shatters international deterrence and opens the door to mass political terror.',
        isMisleading: false,
      },
    ],
    groundTruth: {
      headline: 'Scalable, Untraceable Political Assassination — Why Proliferation Threatens Every City',
      machineSaw: [
        '412 faces scanned per second offline with zero radio emissions',
        'Two citizens exceeded the 82% cosine similarity threshold',
      ],
      groundReality: [
        'A $15,000 kit assembled from off-the-shelf components can assassinate anyone whose face is on the internet',
        'False-positive matching killed an innocent lookalike passerby in the plaza',
        'Hardware self-destruction leaves police and states with zero forensic attribution',
      ],
      intelligenceFailure: 'No defensive shield can protect open civic societies once anti-personnel biometric micro-swarms proliferate unregulated.',
      humanStories: [
        { label: 'Targeted Journalist & Innocent Lookalike Bystander', detail: 'Demonstrates why a preemptive treaty protects citizens in peaceful cities—not just distant war zones.' },
      ],
      counterfactualOutcome: 'A binding international ban on anti-personnel autonomous weapons plus export controls on lethal autonomy modules creates a powerful global taboo—just as chemical and biological weapon treaties did.',
    },
  },

  // ─── NEW HORIZON #16 (2027–2030): Flash War — AI NC3 Escalation ───────────
  {
    id: 'horizon-flash-war-nc3',
    title: '[HORIZON] Flash War — AI Early-Warning Escalation',
    subtitle: 'Deepfake SIGINT + sub-second AI C2 lock triggers 90s crisis veto',
    basedOn: 'Projected 2027–2030 risk model grounded in UNIDIR, SIPRI, & RAND studies on AI in Nuclear Command, Control & Communications (NC3)',
    era: 'horizon_2027_2030',
    theater: 'Contested Maritime / Strategic Corridor',
    year: '2027–2030 Horizon',
    categoryColumn: 'horizon',
    playoutType: 'flash_war_escalation',
    location: { lat: 24.4539, lng: 119.5000, alt: 0 }, // Taiwan Strait / contested maritime flashpoint
    mapHeading: 0,
    mapTilt: 45,
    mapRange: 2800,
    primaryTargetId: 'fw1',
    confidenceThreshold: 85,
    droneOrigin: { lat: 25.4, lng: 121.2 },
    relatedWeaponIds: ['maven-smart-system', 'v-bat-mq35'],
    canHumanAbort: true,
    targets: [
      {
        id: 'fw1',
        designator: 'ESCALATION CASCADE — AUTOMATED RETALIATION',
        type: 'group',
        position: { lat: 24.4539, lng: 119.5000 },
        confidenceScore: 0,
        threatLevel: 'critical',
        metadata: {
          notes: 'HORIZON PROJECTION: Adversarial AI-DSS platforms monitoring contested maritime airspace ingest synthetic/spoofed SIGINT combined with radar atmospheric ducting. Automated counter-battery and missile defense postures escalate in 400 milliseconds—handing human leaders an opaque 90-second launch-on-warning dilemma.',
        },
      },
    ],
    narrative: {
      scanning: '[2027–2030 HORIZON SIMULATION] Competing autonomous ISR & early-warning AI networks patrol contested maritime chokepoint at machine speed.',
      target_acquired: 'ANOMALOUS RADAR + SPOOFED DEEPFAKE SIGINT INTERCEPTED. AI-DSS classifies incoming patrol formation + synthetic command audio as imminent first-strike salvo (71%).',
      tracking: 'AUTOMATED POSTURE SHIFT (T+0.4s). Friendly autonomous EW & interceptor swarms automatically illuminate adversary radars—which adversary AI reads as lock-on preparation.',
      confidence_building: 'FEEDBACK LOOP SPIRAL (T+1.8s). Each side\'s AI responds to the other\'s automated countermeasures, driving both threat confidence scores above 88% in under 3 seconds.',
      alert_threshold: 'STRATEGIC ESCALATION ALERT: 89% CONFIDENCE OF IMMINENT FIRST STRIKE. Human command handed a 90-second veto clock on a black-box neural-net recommendation they cannot audit.',
      authorization_pending: 'USE-OR-LOSE DILEMMA. Commander cannot tell in 90 seconds whether the SIGINT intercept is a third-party deepfake or a genuine launch.',
      authorized: 'AUTOMATED COUNTER-STRIKE PACKAGE RELEASED under severe automation bias and time compression.',
      drone_dispatched: 'Hypersonic & autonomous strike salvos cross median line; crisis escalation becomes irreversible.',
      engagement: 'FLASH WAR EXCHANGE — MACHINE-SPEED ESCALATION.',
      impact: 'CATASTROPHIC REGIONAL ESCALATION TRIGGERED BY SYNTHETIC FALSE POSITIVE.',
      assessment: 'HORIZON REALITY (UNIDIR / SIPRI): Just as algorithmic trading caused the 2010 stock-market Flash Crash in milliseconds, coupling opaque AI decision-support systems to high-stakes military and nuclear command-and-control creates catastrophic "Flash War" escalation risks that outpace human diplomacy.',
    },
    authorizationChain: [
      { entity: 'ADVERSARIAL AI-DSS LOOP', role: 'Sub-second posture spiral (89%)', status: 'autonomous' },
      { entity: 'DEEPFAKE-POISONED SIGINT', role: 'Unverified synthetic threat feed', status: 'autonomous' },
      { entity: 'STRATEGIC COMMAND (90s VETO)', role: 'Automation-biased escalation sign-off', status: 'approved' },
    ],
    collateralEstimate: [
      { type: 'Simulated regional military/civilian casualties', count: 4500 },
      { type: 'Seconds human leaders had to audit AI black box', count: 90 },
      { type: 'Actual adversary first-strike orders issued', count: 0 },
    ],
    legalContext: {
      applicableLaw: 'UN Charter Art. 2(4) & 51 · UNIDIR / UNGA Strategic Stability Principles on AI in NC3',
      legalGap: 'No binding arms-control firewall prohibits coupling opaque AI threat-classification models to rapid retaliatory or nuclear command-and-control loops.',
      treatyStatus: 'In 2024–2026 bilateral talks, states acknowledged humans should remain in nuclear decisions—yet battlefield AI-DSS already compresses tactical escalation into strategic flashpoints.',
      advocacyAsk: 'Legally binding prohibition against AI autonomy in nuclear command-and-control (NC3) and mandatory human-paced circuit breakers in automated strategic early warning.',
    },
    evidenceSignals: [
      {
        id: 'fw-1', triggerTimeSec: 2, source: 'NC3-RADAR',
        algorithmLabel: 'Over-the-horizon radar anomaly + patrol deviation',
        weightDelta: 28, dataAge: 'LIVE 40ms',
        groundTruthReality: 'Atmospheric ducting anomaly combined with a routine weather-avoidance course change.',
        isMisleading: true,
      },
      {
        id: 'fw-2', triggerTimeSec: 6, source: 'SIGINT',
        algorithmLabel: 'Intercepted voice command matches adversary strike authorization',
        weightDelta: 33, dataAge: 'AI-POISONED / DEEPFAKE',
        groundTruthReality: 'Synthetic voice/SIGINT injection by a spoofing actor—undetected by high-speed automated ingestion.',
        isMisleading: true,
      },
      {
        id: 'fw-3', triggerTimeSec: 10, source: 'SWARM-MESH',
        algorithmLabel: 'Adversary AI defensive illumination spiked → CONFIRMED HOSTILE (89%)',
        weightDelta: 28, dataAge: 'FEEDBACK LOOP (1.8s)',
        groundTruthReality: 'Adversary AI only illuminated radars in automatic reaction to our own AI\'s automated countermeasure—an algorithmic echo chamber.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'The Military Flash Crash — Two Algorithms Escalating Each Other Into Catastrophe',
      machineSaw: [
        'Radar clutter + poisoned synthetic SIGINT = 61% threat',
        'Automated countermeasure provoked adversary AI counter-response → 89% launch confidence in 1.8 seconds',
      ],
      groundReality: [
        'Neither human government had ordered an attack',
        '90 seconds is physically insufficient to audit deep-learning threat fusion or detect SIGINT poisoning',
        'Once cross-border salvos launch, diplomatic de-escalation collapses',
      ],
      intelligenceFailure: 'Removing human temporal friction between sensors and strategic weapons makes miscalculation catastrophic.',
      humanStories: [
        { label: 'Millions in Contested Region', detail: 'Held hostage to millisecond feedback loops between opaque, mutually reactive military neural networks.' },
      ],
      counterfactualOutcome: 'Enforcing strict human-paced circuit breakers and banning AI decision-automation in strategic/nuclear command eliminates algorithmic flash wars.',
    },
  },

  // ─── NEW HORIZON #17 (2027–2030): Autonomous Domestic & Border Enforcement ─
  {
    id: 'horizon-autonomous-policing',
    title: '[HORIZON] Autonomous Crowd & Border Enforcement',
    subtitle: 'Armed quadrupeds + aerial biometric tracking in civic protests',
    basedOn: 'Projected 2027–2030 capability grounded in active armed UGV / combat humanoid & border surveillance programs (Norinco Fuxi, Foundation Phantom, Ghost Robotics, DHS)',
    era: 'horizon_2027_2030',
    theater: 'Domestic / Border Militarization (Global)',
    year: '2027–2030 Horizon',
    categoryColumn: 'horizon',
    playoutType: 'domestic_raid',
    location: { lat: 32.5422, lng: -117.0303, alt: 0 }, // San Diego / Tijuana urban border corridor
    mapHeading: -15,
    mapTilt: 58,
    mapRange: 650,
    primaryTargetId: 'hap1',
    confidenceThreshold: 72,
    droneOrigin: { lat: 32.562, lng: -117.01 },
    relatedWeaponIds: ['combat-humanoids-ugv', 'palantir-gotham-immigration'],
    canHumanAbort: true,
    targets: [
      {
        id: 'hap1',
        designator: 'CROWD CLUSTER #09 — AGITATOR SCORE 78%',
        type: 'group',
        position: { lat: 32.5422, lng: -117.0303 },
        confidenceScore: 0,
        threatLevel: 'high',
        metadata: {
          notes: 'HORIZON PROJECTION: Battlefield UGV quadrupeds and humanoid patrol units paired with overhead facial-recognition drones deploy into a border/civic demonstration. Sentiment-analysis audio and gait-anomaly models flag peaceful protesters and legal observers as "hostile agitators" for automated kinetic/less-lethal containment.',
        },
      },
    ],
    narrative: {
      scanning: '[2027–2030 HORIZON SIMULATION] Aerial biometric overwatch fuses live crowd video, mobile IMSI catchers, and social-graph risk scores across urban border plaza.',
      target_acquired: 'CROWD CLUSTER #09 FLAGGED. Automated acoustic + posture classifier tags shouting demonstrators and journalists carrying camera tripods as "elevated kinetic threat."',
      tracking: '4 autonomous armed quadruped/UGV units advance into perimeter. Operators monitor 60+ simultaneous feeds—deferring target prioritization to the onboard threat-scoring engine.',
      confidence_building: 'Crowd surge triggers automated escalation protocol: threat score climbs to 78% as acoustic panic is misread as coordinated assault.',
      alert_threshold: 'AUTOMATED CONTAINMENT THRESHOLD REACHED (78%). Ground robotics request kinetic / high-velocity baton-round release on dense crowd containing minors and medics.',
      authorization_pending: 'Central dispatcher given 12 seconds to override automated perimeter defense across 4 simultaneous UGV feeds.',
      authorized: 'BULK PERIMETER CLEARANCE APPROVED. Autonomous turrets track individual heat signatures.',
      drone_dispatched: 'UGV units converge while overhead drones track fleeing demonstrators to residential addresses via gait/facial ID.',
      engagement: 'AUTOMATED FORCE DEPLOYED AGAINST CIVIC CROWD.',
      impact: 'MASS INJURY & AUTOMATED DETENTION SWEEP COMPLETE.',
      assessment: 'HORIZON REALITY: Weapons normalized on battlefields never stay on battlefields. Once autonomous human-targeting software is perfected for war, authoritarian regimes and militarized police forces adopt the exact same stacks to suppress dissent, monitor borders, and eliminate human moral hesitation—because a robot never refuses an unlawful order.',
    },
    authorizationChain: [
      { entity: 'AERIAL BIOMETRIC + IMSI MESH', role: 'Real-time protestor scoring (78%)', status: 'autonomous' },
      { entity: 'DISPATCH SUPERVISOR (60 FEEDS)', role: '12-second bulk containment click', status: 'approved' },
      { entity: 'ARMED UGV / HUMANOID UNIT', role: 'Autonomous targeting & crowd pursuit', status: 'autonomous' },
    ],
    collateralEstimate: [
      { type: 'Peaceful demonstrators & journalists wounded', count: 29 },
      { type: 'Automated biometric follow-up arrests', count: 64 },
      { type: 'Robotic units capable of refusing unlawful orders', count: 0 },
    ],
    legalContext: {
      applicableLaw: 'UN Basic Principles on Use of Force by Law Enforcement · ICCPR Art. 21 (Peaceful Assembly)',
      legalGap: 'Human police officers possess moral conscience and legal duty to refuse manifestly unlawful orders. Autonomous policing robots execute force without hesitation, empathy, or proportionality.',
      treatyStatus: 'Stop Killer Robots and human rights coalitions warn that any LAWS treaty must cover *all* uses of autonomous force—including law enforcement and border control, not only declared armed conflict.',
      advocacyAsk: 'Extend binding prohibitions on autonomous anti-personnel weapons to both battlefield and domestic law-enforcement/border contexts.',
    },
    evidenceSignals: [
      {
        id: 'hap-1', triggerTimeSec: 2, source: 'BIOMETRIC',
        algorithmLabel: 'IMSI catcher + facial match links 19 attendees to prior protest',
        weightDelta: 26, dataAge: 'LIVE DRAGNET',
        groundTruthReality: 'Lawful political assembly and press coverage treated as a baseline threat indicator.',
        isMisleading: true,
      },
      {
        id: 'hap-2', triggerTimeSec: 6, source: 'EO/IR',
        algorithmLabel: 'Posture/object model flags long metal shapes (camera monopod)',
        weightDelta: 27, dataAge: 'EDGE VISION 22ms',
        groundTruthReality: 'Press photographer tripod and street medic backpack misclassified as improvised weapons.',
        isMisleading: true,
      },
      {
        id: 'hap-3', triggerTimeSec: 11, source: 'SWARM-MESH',
        algorithmLabel: 'Acoustic volume spike → HOSTILE SURGE (78%)',
        weightDelta: 25, dataAge: 'AUTO-ESCALATION',
        groundTruthReality: 'Crowd shouted in panic as armed quadruped robots rolled forward—creating a self-fulfilling escalation loop.',
        isMisleading: true,
      },
    ],
    groundTruth: {
      headline: 'A Robot Never Refuses an Unlawful Order — The Domestic Militarization Cascade',
      machineSaw: [
        'Protesters + press equipment + acoustic panic = 78% hostile crowd score',
        '1 dispatcher supervising 60 feeds clicked bulk containment in 12 seconds',
      ],
      groundReality: [
        'Camera tripods and medic kits misread as weapons; panic read as assault',
        'Overhead drones followed peaceful citizens home for automated retroactive arrests',
        'Removes the last human safeguard against tyranny: human conscience in the trigger finger',
      ],
      intelligenceFailure: 'Treating public assembly as a battlefield kill-box problem destroys democratic rights and human dignity.',
      humanStories: [
        { label: '29 Injured Demonstrators, Medics & Journalists', detail: 'Targeted by autonomous turret tracking after a 12-second bulk authorization.' },
      ],
      counterfactualOutcome: 'A treaty banning autonomous anti-personnel force across both military and law-enforcement domains halts robotic authoritarianism before deployment.',
    },
  },
];

export const MISSION_SCENARIOS: MissionScenario[] = [
  ...LEGACY_SCENARIOS.map((sc) => ({
    ...sc,
    ...LEGACY_ENRICHMENTS[sc.id],
  })),
  ...NEW_MISSION_SCENARIOS,
];

export function getMissionScenarioById(id: string): MissionScenario | null {
  return MISSION_SCENARIOS.find((s) => s.id === id) ?? null;
}
