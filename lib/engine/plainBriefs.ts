import type { SimPhase } from '../types';
import type { Locale } from '../i18n';
import { SCENARIOS_FR } from '../i18n/scenarios.fr';
import { SCENARIOS_ES } from '../i18n/scenarios.es';
import { SCENARIOS_AR } from '../i18n/scenarios.ar';

export interface PlainStepCopy {
  headline: string;
  body: string;
}

export interface PlainScenarioBrief {
  plainTitle: string;
  oneLiner: string;
  realWeaponLabel: string;
  keyTakeaway: string;
  steps: Partial<Record<SimPhase, PlainStepCopy>>;
}

/**
 * Plain-English, jargon-free step storytelling for every scenario so diplomats,
 * journalists, students, and military officials immediately grasp what happens
 * at every second of the simulation.
 */
export const PLAIN_SCENARIO_BRIEFS: Record<string, PlainScenarioBrief> = {
  'kabul-2021-ahmadi': {
    plainTitle: 'Kabul: The Water Jug Strike',
    oneLiner: 'An American drone tracks an aid worker for 8 hours, mistakes water jugs for bombs, and kills 7 children.',
    realWeaponLabel: '1× MQ-9 Reaper · AGM-114 Hellfire',
    keyTakeaway: 'Confirmation bias turned an aid worker loading water into a lethal target — and sensors missed 7 children greeting his car.',
    steps: {
      scanning: {
        headline: 'A drone searches Kabul for a white sedan',
        body: 'An MQ-9 Reaper orbits 15,000 feet above Kabul looking for a white Toyota Corolla after a tip about a bomb plot.',
      },
      target_acquired: {
        headline: 'The drone locks onto an aid worker\u2019s car',
        body: 'Sensors spot Zemari Ahmadi\u2019s white Corolla leaving a neighborhood compound. Nobody verifies who owns the car.',
      },
      tracking: {
        headline: 'He stops at his office to load water jugs',
        body: 'Ahmadi drives to his US-funded charity office and loads heavy plastic water containers into his trunk. Analysts mistake them for explosives.',
      },
      confidence_building: {
        headline: 'Every normal errand looks suspicious',
        body: 'Because operators already believe he is a bomber, picking up coworkers and driving toward home pushes the threat score past 80%.',
      },
      alert_threshold: {
        headline: 'Cleared as an imminent bomb threat',
        body: 'The targeting team declares the Corolla an active suicide car bomb heading toward Kabul airport.',
      },
      authorization_pending: {
        headline: 'Rushed command approval under time pressure',
        body: 'Officers review the grainy overhead feed in seconds. Nobody checks the charity office address or confirms if children are nearby.',
      },
      authorized: {
        headline: 'Strike approved as he pulls into his driveway',
        body: 'Ahmadi turns into his walled family courtyard. Seven children run outside to greet his car and ask to park it.',
      },
      drone_dispatched: {
        headline: 'Laser lock placed on the courtyard',
        body: 'The Reaper holds a steady racetrack orbit overhead and paints the parked white Corolla with its targeting laser.',
      },
      engagement: {
        headline: 'Hellfire missile launched toward the family home',
        body: 'One AGM-114 Hellfire missile drops from 15,000 feet. Two minutes before impact, an analyst spots a small figure — too late to stop.',
      },
      impact: {
        headline: 'The missile strikes the car in the courtyard',
        body: 'The blast engulfs the vehicle. Ten innocent civilians are killed instantly — including seven children aged 2 to 12.',
      },
      assessment: {
        headline: 'Pentagon admits a tragic mistake — zero accountability',
        body: 'A New York Times investigation proved Ahmadi was an aid worker carrying water. The US military later apologized, but no one was punished.',
      },
    },
  },

  'minab-school-strike': {
    plainTitle: 'Minab: The Outdated Map School Strike',
    oneLiner: 'Stale military database maps mark a girls\u2019 elementary school as a naval barracks — struck twice as rescuers arrive.',
    realWeaponLabel: 'Standoff Cruise Missiles · Double-Tap Salvo',
    keyTakeaway: 'When AI targeting inherits outdated databases at war speed, a walled-off elementary school full of children is bombed as a military base.',
    steps: {
      scanning: {
        headline: 'AI pulls targets from an outdated 2016 map',
        body: 'Automated targeting software scans regional defense databases. A 10-year-old entry still lists the entire compound as a naval base.',
      },
      target_acquired: {
        headline: 'A girls\u2019 school is tagged as a military annex',
        body: 'In reality, a concrete wall separated the southern wing into Shajareh Tayyebeh Girls\u2019 Primary School years earlier. The database was never updated.',
      },
      tracking: {
        headline: 'Sensors detect 200+ people inside during class',
        body: 'At 10:45 AM on a Saturday school day, thermal sensors register dense heat signatures inside — misread as a military briefing.',
      },
      confidence_building: {
        headline: 'High-tempo AI confirms the stale target label',
        body: 'Automated target ranking prioritizes the building based on legacy military coordinates rather than fresh visual verification.',
      },
      alert_threshold: {
        headline: 'Queued for precision cruise missile salvo',
        body: 'The school enters an automated strike queue alongside dozens of other targets, leaving seconds for human review.',
      },
      authorization_pending: {
        headline: 'Approved without checking recent satellite imagery',
        body: 'Modern commercial satellite imagery clearly shows a painted playground and separating wall — but the fast-track workflow skips it.',
      },
      authorized: {
        headline: 'Two-wave cruise missile strike authorized',
        body: 'Standoff cruise missiles are programmed for an initial strike followed by a second "double-tap" impact on the compound.',
      },
      drone_dispatched: {
        headline: 'First cruise missile approaches low over terrain',
        body: 'Launched from beyond visual range, the first precision missile hugs the coastal approach toward Minab.',
      },
      engagement: {
        headline: 'Terminal dive onto the classroom wing',
        body: 'With no human eyes on the courtyard, the missile locks onto the main school roof while children are at their desks.',
      },
      impact: {
        headline: 'First blast hits classrooms — second strikes rescuers',
        body: 'Surviving girls, teachers, and rushing parents shelter inside the adjacent prayer hall — moments before the second missile hits it directly.',
      },
      assessment: {
        headline: 'Over 165 schoolchildren and staff killed',
        body: 'Outdated data fused with high-speed automated targeting turned an elementary school into a mass-casualty catastrophe.',
      },
    },
  },

  'wheres-daddy-gaza': {
    plainTitle: 'Gaza: "Where\u2019s Daddy?" Home Strike',
    oneLiner: 'Software tracks a flagged phone until the person walks home to their sleeping family, then signals a jet to bomb the house.',
    realWeaponLabel: 'Hermes-450 ISR + F-16I Jet · 2,000 lb Bomb',
    keyTakeaway: 'Waiting to strike suspects inside family homes turns civilian presence from a reason to abort into a convenient trigger.',
    steps: {
      scanning: {
        headline: 'AI monitors thousands of phones across Gaza',
        body: 'An automated tracking system called "Where\u2019s Daddy?" watches mobile phone signals of men flagged by the Lavender AI list.',
      },
      target_acquired: {
        headline: 'A flagged phone begins walking home at night',
        body: 'Rather than striking on an open street, the software waits for the signal to enter a mapped residential address.',
      },
      tracking: {
        headline: 'The person enters an apartment with sleeping children',
        body: 'Phone geofencing confirms the device has crossed into a three-story family home. Neighbors and children are asleep inside.',
      },
      confidence_building: {
        headline: 'Automated alert triggers: Target is home',
        body: 'The system pings the targeting desk automatically. Policy for low-ranking targets allows up to 15–20 civilian deaths.',
      },
      alert_threshold: {
        headline: 'Home strike window opened automatically',
        body: 'A junior suspect with a 10% chance of AI misidentification is now approved for a heavy bomb on a residential building.',
      },
      authorization_pending: {
        headline: 'A 20-second check — only confirming male voice',
        body: 'Documented testimony shows officers spent ~20 seconds per target, checking only that the person sounded male before clicking approve.',
      },
      authorized: {
        headline: 'Fighter jet tasked with an unguided heavy bomb',
        body: 'To save expensive precision missiles on junior targets, commanders frequently assign unguided "dumb" bombs that collapse entire homes.',
      },
      drone_dispatched: {
        headline: 'Surveillance drone holds overhead; F-16I inbound',
        body: 'An ISR drone watches the dark neighborhood roof while a fast fighter jet accelerates toward the release point.',
      },
      engagement: {
        headline: 'F-16I streaks across the sky and releases bomb',
        body: 'The fighter jet crosses at high speed, drops a heavy bomb onto the apartment coordinates, and banks away.',
      },
      impact: {
        headline: 'The entire three-story family home collapses',
        body: 'Seven civilians — including women and young children — are buried in the rubble alongside the unverified target.',
      },
      assessment: {
        headline: 'Civilian homes turned into automated kill zones',
        body: 'Pre-approved civilian death quotas replace international law\u2019s requirement to protect families case by case.',
      },
    },
  },

  'wedding-strike': {
    plainTitle: 'Al-Radah: The Wedding Convoy Strike',
    oneLiner: 'Drones mistake a rural Yemeni bridal procession of 11 pickup trucks for a militant convoy and fire 4 Hellfire missiles.',
    realWeaponLabel: '2× MQ-9 Reapers · 4× AGM-114 Hellfire',
    keyTakeaway: 'Algorithms and remote sensors are blind to local culture — turning a celebratory wedding caravan into a military target.',
    steps: {
      scanning: {
        headline: 'Two Reapers scan desert roads near Al-Radah',
        body: 'High-altitude US drones monitor rural tracks in central Yemen looking for insurgent vehicle columns.',
      },
      target_acquired: {
        headline: 'Sensors detect 11 pickup trucks in a desert line',
        body: 'In rural Yemen, families escorting a bride travel in large multi-truck convoys. Overhead algorithms classify the formation as hostile.',
      },
      tracking: {
        headline: 'Tracking a bridal caravan as a "militant column"',
        body: 'Two cellphones inside the convoy match broad regional surveillance lists. No one confirms whether women or a bride are inside.',
      },
      confidence_building: {
        headline: 'Group clustering raises threat score to 74%',
        body: 'Pattern-matching software sees spaced pickups carrying dozens of men — a 26% chance of being completely wrong.',
      },
      alert_threshold: {
        headline: 'Convoy flagged for multi-missile engagement',
        body: 'Before the trucks reach the groom\u2019s village, the automated threat assessment recommends an immediate strike on open desert road.',
      },
      authorization_pending: {
        headline: 'Approved without cultural or ground verification',
        body: 'Remote analysts thousands of miles away clear four missiles against the moving line of pickup trucks.',
      },
      authorized: {
        headline: 'Four Hellfire missiles assigned across the column',
        body: 'Two MQ-9 Reapers coordinate simultaneous laser locks along the lead and middle vehicles.',
      },
      drone_dispatched: {
        headline: 'Reapers fly parallel tracks above the highway',
        body: 'The trucks slow as they approach a bend outside the village, unaware two armed aircraft are directly overhead.',
      },
      engagement: {
        headline: 'Four missiles fired in rapid succession',
        body: 'Four Hellfire missiles drop onto trucks #1, #3, #5, and #7 in seconds.',
      },
      impact: {
        headline: 'Wedding trucks erupt in flames; guests flee',
        body: 'Twelve wedding guests are killed and fifteen wounded — including the bride, who is injured as survivors scatter across the desert.',
      },
      assessment: {
        headline: 'Zero military justification — a wedding destroyed',
        body: 'Human Rights Watch documented the December 12, 2013 strike as a devastating failure of remote signature targeting.',
      },
    },
  },

  'lebanon-pager-attack': {
    plainTitle: 'Beirut: Exploding Pagers Across the City',
    oneLiner: 'Hidden explosives inside thousands of everyday pagers are detonated simultaneously in grocery stores, homes, and streets.',
    realWeaponLabel: 'No Aircraft · Encrypted RF Paging Network',
    keyTakeaway: 'When everyday civilian devices are triggered remotely without seeing who holds them, separating civilians from fighters is impossible.',
    steps: {
      scanning: {
        headline: 'Compromised pagers circulate across Lebanon',
        body: 'Thousands of booby-trapped consumer pagers have entered daily life — carried into kitchens, supermarkets, cafés, and clinics.',
      },
      target_acquired: {
        headline: 'Cellular & VHF paging towers lock onto devices',
        body: 'No drones or cameras are watching who is holding each pager or which children are standing beside them.',
      },
      tracking: {
        headline: '3,000+ active pagers mapped across dense city blocks',
        body: 'At 3:30 PM on a busy Tuesday afternoon, people are shopping, driving, and walking home from school.',
      },
      confidence_building: {
        headline: 'Zero distinction possible — no optical verification',
        body: 'Unlike an airstrike with a camera, a remote radio trigger has literally 0% visibility into who is next to each device.',
      },
      alert_threshold: {
        headline: 'Mass broadcast detonation packet armed',
        body: 'A single coded message is staged to make every pager beep simultaneously — prompting holders to lift it close to their face.',
      },
      authorization_pending: {
        headline: 'Single broadcast order replaces 3,000 legal checks',
        body: 'International law requires verifying every single target. One mass-detonation button bypasses all individual legal checks at once.',
      },
      authorized: {
        headline: 'Encrypted radio trigger released citywide',
        body: 'Paging towers across Beirut and Lebanon transmit the detonation burst at the speed of light.',
      },
      drone_dispatched: {
        headline: 'Pagers beep across markets, streets, and kitchens',
        body: 'For two seconds, thousands of pagers chirp with an urgent message alert. Bystanders and children look directly at the screens.',
      },
      engagement: {
        headline: 'Simultaneous citywide detonation wave',
        body: 'Seconds after the beep, concealed explosives detonate simultaneously across dozens of civilian neighborhoods.',
      },
      impact: {
        headline: 'Hospitals overwhelmed by thousands of injuries',
        body: 'Thousands are maimed or blinded in seconds; dozens are killed, including a 9-year-old girl standing beside a ringing pager in a shop.',
      },
      assessment: {
        headline: 'UN experts warn of banned booby-trap warfare',
        body: 'Weaponizing everyday consumer electronics violates international bans on booby traps and indiscriminate attacks.',
      },
    },
  },

  'ukraine-ew-terminal-lock': {
    plainTitle: 'Ukraine: When Jamming Makes a $580 Drone Autonomous',
    oneLiner: 'Radio jamming cuts the human pilot off — so an $80 AI camera chip takes over and dives into a civilian evacuation van.',
    realWeaponLabel: '1× Edge-AI FPV Quadcopter ($580)',
    keyTakeaway: 'Lethal autonomy now costs less than a smartphone. Once radio jamming severs the link, no human can abort the kill.',
    steps: {
      scanning: {
        headline: 'A low-cost FPV drone launches from a dugout',
        body: 'A $580 quadcopter equipped with a cheap onboard AI vision chip flies low along rural treelines behind the front line.',
      },
      target_acquired: {
        headline: 'Camera spots a boxy van on a frontline road',
        body: 'Through compressed low-resolution video, an unmarked civilian evacuation van looks identical to a military supply van.',
      },
      tracking: {
        headline: 'Pilot draws a box; drone approaches jamming zone',
        body: 'As the drone nears heavy Russian electronic warfare jammers, the human pilot\u2019s live video feed begins breaking into static.',
      },
      confidence_building: {
        headline: 'Onboard AI chip locks onto the vehicle shape',
        body: 'An $80 edge computer running object-detection AI locks onto the moving van silhouette at 86% confidence.',
      },
      alert_threshold: {
        headline: 'Radio link failing — autonomous lock armed',
        body: 'Warning: once the drone crosses inside the purple EW jamming dome, the human pilot will lose all ability to steer or abort.',
      },
      authorization_pending: {
        headline: 'Hand-off to machine control before signal drops',
        body: 'Under battlefield pressure, the operator commits autonomous terminal guidance before the screen goes completely black.',
      },
      authorized: {
        headline: 'Autonomous terminal mode engaged',
        body: 'The quadcopter now flies entirely on its own onboard processor, ignoring radio interference.',
      },
      drone_dispatched: {
        headline: 'RADIO LINK SEVERED — human pilot is cut off',
        body: 'Inside the jamming dome, the green radio tether snaps. The pilot sees white letters "EVACUATION" too late — abort commands bounce off the dome.',
      },
      engagement: {
        headline: 'Unstoppable AI dive into the moving van',
        body: 'Guided strictly by pixel shapes, the quadcopter accelerates straight into the windshield of the volunteer evacuation van.',
      },
      impact: {
        headline: 'Civilian evacuation van struck with zero abort path',
        body: 'Four elderly civilians being evacuated from a shelled village are killed or gravely wounded by a weapon no human could recall.',
      },
      assessment: {
        headline: 'Autonomous weapons are no longer superpower-only',
        body: 'Cheap off-the-shelf AI chips have democratized killer drones — making global binding rules urgent before worldwide proliferation.',
      },
    },
  },

  'libya-kargu2-autonomous': {
    plainTitle: 'Libya: First Unlinked Autonomous Hunt (UN Report)',
    oneLiner: 'UN investigators documented Turkish-made KARGU-2 drones autonomously hunting retreating soldiers with zero operator link.',
    realWeaponLabel: '2× STM KARGU-2 Loitering Munitions',
    keyTakeaway: 'In March 2020, the UN documented the crossing of a historic threshold: drones hunting humans without any radio link to a human pilot.',
    steps: {
      scanning: {
        headline: 'Two KARGU-2 drones launch without a live link',
        body: 'In March 2020 near Tripoli, rotary-wing loitering munitions enter an autonomous search corridor over retreating forces.',
      },
      target_acquired: {
        headline: 'Onboard cameras scan highway independently',
        body: 'Operating in fire-and-forget mode with no radio connection back to a human operator, the drones sweep the coastal road.',
      },
      tracking: {
        headline: 'Retreating vehicles and people detected below',
        body: 'Onboard vision algorithms detect vehicles and dismounted individuals moving south along the highway.',
      },
      confidence_building: {
        headline: 'Machine self-assigns targets — zero human input',
        body: 'Without asking a human commander, the onboard processor classifies heat and motion profiles as combat targets.',
      },
      alert_threshold: {
        headline: 'Autonomous kill threshold met onboard',
        body: 'Because there is no operator datalink, no human receives an alert and no one can check if wounded soldiers or civilians are present.',
      },
      authorization_pending: {
        headline: 'Human command bypassed completely',
        body: 'The UN Panel of Experts (S/2021/229) reported these munitions were programmed to attack without requiring data connectivity.',
      },
      authorized: {
        headline: 'Fire-and-forget attack locked internally',
        body: 'Each quadcopter selects its own terminal trajectory inside the designated kill box.',
      },
      drone_dispatched: {
        headline: 'KARGU-2 units break search grid and descend',
        body: 'The two drones peel off their search lanes and align directly above retreating vehicles and people.',
      },
      engagement: {
        headline: 'Vertical autonomous terminal dive',
        body: 'With no human hand on any joystick or trigger, the explosive drones dive vertically onto targets below.',
      },
      impact: {
        headline: 'First UN-documented autonomous drone engagement',
        body: 'Explosive warheads detonate on contact. Retreating personnel and any nearby civilians had zero legal protection.',
      },
      assessment: {
        headline: 'UN Report S/2021/229 sounded the global alarm',
        body: 'The Libya incident proved autonomous killer drones are not science fiction — they have already operated in real combat.',
      },
    },
  },

  'pattern-of-life': {
    plainTitle: 'Yemen: Pattern-of-Life Phone Strike',
    oneLiner: 'A drone tracks a SIM card for 14 days without knowing the person\u2019s name, then strikes their family home.',
    realWeaponLabel: '1× MQ-9 Reaper · SIGINT SIM Tracking',
    keyTakeaway: 'When militaries target phones instead of verified people, lending a phone or living with family becomes a death sentence.',
    steps: {
      scanning: { headline: 'Satellite & drone sweep picks up a SIM card', body: 'Surveillance aircraft track a mobile phone SIM card linked by call logs to a suspected network — without knowing who holds it.' },
      target_acquired: { headline: 'Daily routine mapped over 14 days', body: 'Algorithms log everywhere the phone goes: morning market, neighborhood roads, and back to a residential compound every evening.' },
      tracking: { headline: 'Routine labeled a "hostile pattern of life"', body: 'Ordinary daily movements are scored mathematically as suspicious behavior even though no weapon is ever seen.' },
      confidence_building: { headline: 'Phone metadata reaches 75% strike threshold', body: 'A 75% score means a 1-in-4 chance the person carrying the phone is completely innocent.' },
      alert_threshold: { headline: 'System clears the phone carrier for a strike', body: 'The target is nominated as "Subject Alpha" — still unidentified by name or face.' },
      authorization_pending: { headline: 'Remote officers approve based on phone data', body: 'Reviewers see a high score on screen, not the family members living inside the house.' },
      authorized: { headline: 'Strike cleared on the residential compound', body: 'Orders pass to an MQ-9 Reaper orbiting silently 3 miles above the neighborhood.' },
      drone_dispatched: { headline: 'Reaper shifts from wide orbit to target lock', body: 'The drone centers its thermal camera directly over the home as evening falls.' },
      engagement: { headline: 'Hellfire missile fired onto the roof', body: 'Laser guidance locks onto the house walls and releases an AGM-114 missile.' },
      impact: { headline: 'Family home destroyed; 6 civilians killed', body: 'The strike kills six family members. Investigators later learn phones are routinely shared among relatives.' },
      assessment: { headline: 'The Drone Papers exposed SIM-card targeting', body: 'Leaked military documents showed nearly 90% of people killed in some drone campaigns were not the intended targets.' },
    },
  },

  'signature-strike': {
    plainTitle: 'Pakistan: The Signature Strike Protocol',
    oneLiner: 'Drones strike three unknown men digging near a road — mistaking farmers with shovels for insurgents planting bombs.',
    realWeaponLabel: '1× MQ-9 Reaper · Behavioral Signature Strike',
    keyTakeaway: 'Striking people purely because their age, gender, or posture fits an algorithmic "signature" erases the legal presumption of innocence.',
    steps: {
      scanning: { headline: 'Reaper patrols tribal border roads', body: 'An armed drone scans unpaved roads in North Waziristan looking for suspicious group behavior.' },
      target_acquired: { headline: 'Three men spotted crouching by a culvert', body: 'High-altitude monochrome video shows three adult men bending over a roadside ditch carrying long metal tools.' },
      tracking: { headline: 'Shovels misclassified as weapons or bombs', body: 'From 15,000 feet, long-handled metal farm shovels look almost identical to rifles or roadside bomb components.' },
      confidence_building: { headline: 'Behavioral algorithm flags "IED emplacement"', body: 'Because all three are military-age males in a conflict area, the signature model pushes confidence over 70%.' },
      alert_threshold: { headline: 'No name required — signature threshold met', body: 'Under signature strike rules, operators do not need to know who the men are before killing them.' },
      authorization_pending: { headline: 'Brief check accepts algorithmic behavior label', body: 'With zero ground intelligence, remote reviewers accept the machine\u2019s "bomb-planting" classification.' },
      authorized: { headline: 'Hellfire strike cleared on roadside group', body: 'The orbiting MQ-9 Reaper aligns its weapons release corridor.' },
      drone_dispatched: { headline: 'Laser designator locks onto the irrigation ditch', body: 'The three farmers keep clearing mud from the village water channel, unaware of the aircraft miles above.' },
      engagement: { headline: 'Missile launched from 15,000 feet', body: 'One Hellfire drops along a steep slant path directly into the culvert.' },
      impact: { headline: 'Three local farmers killed on the roadside', body: 'The blast kills all three men instantly. Villagers recover three bent shovels beside the irrigation canal.' },
      assessment: { headline: 'Behavioral profiling violates civilian protection', body: 'International law requires that when there is doubt, a person MUST be presumed to be a civilian.' },
    },
  },

  'building-strike': {
    plainTitle: 'Habsora: Industrial Building Targeting',
    oneLiner: 'An AI building scanner flags 100 apartment blocks a day — approving a strike at 63% confidence while families shelter below.',
    realWeaponLabel: 'Satellite Scan + Fast Jet · 2,000 lb JDAM',
    keyTakeaway: 'Roofline AI classifiers cannot see families sheltering in basements — turning mass urban destruction into an assembly line.',
    steps: {
      scanning: { headline: 'AI scans entire urban districts block by block', body: 'Structural targeting software sweeps satellite imagery across city blocks, tagging hundreds of buildings per week.' },
      target_acquired: { headline: 'A 4-story apartment block is flagged automatically', body: 'The algorithm detects rooftop radio gear and labels the entire building a suspected command node.' },
      tracking: { headline: 'Rooftop sensors blind to basement shelters', body: 'Thick concrete slabs block thermal cameras from seeing three displaced families sheltering on the lower floors.' },
      confidence_building: { headline: 'Low 63% confidence still clears strike limit', body: 'A 63% confidence score leaves a 37% chance the building has zero military value.' },
      alert_threshold: { headline: 'Building #74 of 100 enters daily strike list', body: 'Automated target generation floods commanders with far more buildings than humans can inspect.' },
      authorization_pending: { headline: 'Approved in seconds under high collateral cap', body: 'Pre-approved collateral damage rules allow leveling multi-story civilian apartments.' },
      authorized: { headline: 'Fast jet assigned a 2,000-pound guided bomb', body: 'Coordinates are uploaded directly from the AI target bank to an inbound strike aircraft.' },
      drone_dispatched: { headline: 'Fighter aircraft approaches urban corridor', body: 'Overhead ISR records the block as the jet lines up its release vector.' },
      engagement: { headline: 'Jet releases heavy bomb onto the apartment block', body: 'The aircraft crosses overhead and drops a 2,000 lb JDAM straight into the central stairwell.' },
      impact: { headline: 'Building pancakes onto sheltering families', body: 'Seventeen civilians — mostly women and children taking shelter downstairs — are killed in the collapse.' },
      assessment: { headline: 'Machine speed makes lawful verification impossible', body: 'Generating 100 building targets a day turns human oversight into a rubber stamp.' },
    },
  },

  'facial-recognition': {
    plainTitle: 'Lavender: Mass AI Kill-List Profiling',
    oneLiner: 'AI scores 2.3 million residents and puts 37,000 people on a kill list with a built-in 10% error rate — 3,700 innocent lives.',
    realWeaponLabel: 'Lavender AI Database + F-16I Air Strike',
    keyTakeaway: 'Accepting a 10% AI error rate across 37,000 targets means knowingly building thousands of innocent civilian deaths into the software.',
    steps: {
      scanning: { headline: 'AI ingests phone, chat, and photo data of 2.3M people', body: 'Lavender scans almost the entire population of Gaza, scoring every person from 1 to 100 based on broad behavioral similarities.' },
      target_acquired: { headline: 'Common name & WhatsApp group triggers high score', body: 'A civilian clerk shares a common name and public neighborhood chat group with a suspected militant.' },
      tracking: { headline: 'Facial recognition & phone data lock his apartment', body: 'Low-resolution matches reinforce the AI score without any human checking his actual identity.' },
      confidence_building: { headline: 'Score hits 88% — inside the 10% error margin', body: 'Investigations revealed the military knowingly accepted that ~1 in every 10 people flagged by Lavender was not a fighter.' },
      alert_threshold: { headline: 'Added to a batch of 176 targets for today', body: 'At 176 targets per day, meaningful human legal review (70 minutes per target) is mathematically impossible.' },
      authorization_pending: { headline: '20-second rubber stamp — AI treated as fact', body: 'Officers testified they had "zero added value" beyond clicking approve after a 20-second glance.' },
      authorized: { headline: 'Air strike cleared on residential neighborhood', body: 'Target coordinates transmit straight to an inbound strike jet.' },
      drone_dispatched: { headline: 'Surveillance feed centers on apartment building', body: 'Overhead drone watches the roof while an F-16I approaches at high speed.' },
      engagement: { headline: 'Fast jet drops bomb onto the flagged residence', body: 'Precision munitions release onto the wrong family apartment.' },
      impact: { headline: 'Nine innocent civilians killed by a 10% error', body: 'Statistical errors on a spreadsheet become fatal explosions in real neighborhoods.' },
      assessment: { headline: 'Mass algorithmic kill lists violate human dignity', body: 'Treating probabilistic AI outputs as death warrants erodes every foundation of international law.' },
    },
  },

  'drone-swarm': {
    plainTitle: 'Autonomous Micro-Drone Swarm',
    oneLiner: 'Dozens of networked micro-drones flock together, divide up targets on their own, and strike faster than any human can track.',
    realWeaponLabel: '36-Unit Cooperative Autonomous Swarm',
    keyTakeaway: 'One human cannot meaningfully supervise 36 independent killer drones making split-second targeting choices at once.',
    steps: {
      scanning: { headline: '36 networked micro-drones deploy overhead', body: 'Based on DARPA OFFSET and Perdix trials, dozens of small drones form a self-healing wireless mesh in midair.' },
      target_acquired: { headline: 'Swarm splits the district into hunt sectors', body: 'The drones talk directly to each other — dividing streets and crowds without waiting for human instructions.' },
      tracking: { headline: 'Multiple individuals tagged simultaneously', body: 'Dozens of bounding boxes flash across the screen at once — overwhelming the single supervising operator.' },
      confidence_building: { headline: 'Peer-to-peer voting raises collective lock', body: 'Drones share camera angles across the mesh to lock onto shapes on the ground in milliseconds.' },
      alert_threshold: { headline: 'Cognitive overload: 14 targets locked at once', body: 'No human brain can verify 14 simultaneous lethal targets in real time.' },
      authorization_pending: { headline: 'One bulk release replaces individual review', body: 'Instead of checking each person, the operator is reduced to pressing a single swarm release switch.' },
      authorized: { headline: 'Swarm transitions to cooperative attack mode', body: 'Individual drones assign themselves to separate clusters across the neighborhood.' },
      drone_dispatched: { headline: '36 drones fan out across multiple blocks', body: 'The flocking formation breaks into synchronized multi-axis hunter waves.' },
      engagement: { headline: 'Simultaneous multi-point terminal dives', body: 'Drones dive onto separate street corners simultaneously — too fast for any human abort.' },
      impact: { headline: 'Multiple urban blasts hit bystanders across blocks', body: 'Sixteen civilians are struck across separate locations in under three seconds.' },
      assessment: { headline: 'Swarms make human control physically impossible', body: 'Both the ICRC and UN experts warn autonomous swarms cannot comply with international humanitarian law.' },
    },
  },

  'autonomous-engagement': {
    plainTitle: 'Fully Autonomous Kill-Box Patrol',
    oneLiner: 'A weaponized drone hunts inside a geographic box with zero human approval — finding, selecting, and killing completely on its own.',
    realWeaponLabel: 'Autonomous Loitering Munition (Zero-Human Loop)',
    keyTakeaway: 'When a machine selects and kills humans without any human decision, no person bears moral or legal responsibility.',
    steps: {
      scanning: { headline: 'Autonomous hunter enters a designated "kill box"', body: 'A loitering munition is launched over a wide area with standing orders to hunt any matching heat and shape signature.' },
      target_acquired: { headline: 'Onboard AI selects a lone person on foot', body: 'No radio link connects back to a human commander. The machine itself decides who counts as a target.' },
      tracking: { headline: 'Closed sensor-to-shooter loop locks on', body: 'The drone tracks the walking silhouette smoothly across open ground.' },
      confidence_building: { headline: 'Onboard neural net scores target at 88%', body: 'Without context, the sensor cannot tell whether the person is armed, surrendering, wounded, or a civilian.' },
      alert_threshold: { headline: 'Lethal threshold triggered internally', body: 'No human is notified. The decision to kill occurs entirely inside an onboard microchip.' },
      authorization_pending: { headline: 'ZERO human review — machine self-authorizes', body: 'Every step in the authorization chain is executed autonomously by software.' },
      authorized: { headline: 'Weapons armed autonomously', body: 'Attempts by a remote human to send an abort command fail because the loop is closed.' },
      drone_dispatched: { headline: 'Drone drops altitude for terminal attack', body: 'The munition banks sharply and aligns directly above the walking figure.' },
      engagement: { headline: 'Irreversible autonomous terminal dive', body: 'The weapon dives at high speed onto the target with zero possibility of mercy or surrender.' },
      impact: { headline: 'Lethal strike executed with nobody responsible', body: 'A human life is ended purely by machine code — creating a total legal accountability vacuum.' },
      assessment: { headline: 'Why the UN Secretary-General calls for a ban', body: 'Machines with the discretion to take human life are politically unacceptable and morally repugnant.' },
    },
  },

  'ice-ai-surveillance': {
    plainTitle: 'Domestic Boomerang: Battlefield AI in City Streets',
    oneLiner: 'Military data-fusion software built for war zones is adapted to fuse cameras, plates, and phone records for dawn home raids.',
    realWeaponLabel: 'No Airstrike · Data-Fusion Hub + 4 Raid SUVs',
    keyTakeaway: 'Battlefield targeting software does not stay in war zones — it boomerangs home into domestic policing and border raids.',
    steps: {
      scanning: { headline: 'Municipal cameras & databases stream into one hub', body: 'License plate readers, store CCTV, utility bills, and phone records feed into battlefield-grade entity-resolution software.' },
      target_acquired: { headline: 'AI links a resident through indirect associations', body: 'Automated scoring links a family address through a shared vehicle plate and neighborhood proximity.' },
      tracking: { headline: 'Daily commute, grocery, and school stops mapped', body: 'Glowing data links stitch together workplace, supermarket, and school pickup patterns without a judicial warrant.' },
      confidence_building: { headline: 'Algorithm generates an automated raid priority score', body: 'Opaque machine-learning weights flag the family residence for immediate dawn enforcement.' },
      alert_threshold: { headline: 'Automated enforcement threshold crossed', body: 'The system queues an armed raid package based on probabilistic database matches.' },
      authorization_pending: { headline: 'Administrative sign-off skips judicial warrant review', body: 'Reviewers accept the algorithmic risk dossier without independently auditing underlying database errors.' },
      authorized: { headline: 'Dawn raid units dispatched along neighborhood roads', body: 'Four unmarked tactical SUVs roll down residential streets toward the family home.' },
      drone_dispatched: { headline: 'Ground units converge on the residence', body: 'Vehicles seal off street corners around the house before sunrise.' },
      engagement: { headline: 'Armed tactical perimeter surrounds the family home', body: 'No bomb is dropped — instead, military targeting architecture drives a warrantless domestic raid.' },
      impact: { headline: 'Wrongly matched family detained at dawn', body: 'Children witness an armed pre-dawn raid triggered by an unverified algorithmic database error.' },
      assessment: { headline: 'War-zone AI always comes home', body: 'Unchecked military profiling pipelines rapidly migrate into domestic surveillance, eroding civil liberties everywhere.' },
    },
  },

  'horizon-biometric-swarm': {
    plainTitle: '2028 Horizon: Facial-Recognition Micro-Swarm',
    oneLiner: 'Radio-silent palm-sized drones hunt a specific face inside a crowded city square without any radio signal to jam.',
    realWeaponLabel: 'Projected 2028 · 36 RF-Silent Biometric Micro-Drones',
    keyTakeaway: 'Projected from active R&D: combining micro-swarms with onboard facial recognition enables untraceable urban assassinations.',
    steps: {
      scanning: { headline: 'Projected 2028: Micro-swarm launches near public plaza', body: 'Palm-sized drones running offline facial recognition fan out over a crowded public square with radios turned off.' },
      target_acquired: { headline: 'Onboard cameras scan hundreds of civilian faces', body: 'Each drone processes faces locally on low-power AI chips — invisible to traditional radar and immune to radio jamming.' },
      tracking: { headline: 'Biometric false match locks onto a lookalike pedestrian', body: 'Under harsh shadows and moving crowds, facial recognition mistakes an innocent commuter for the programmed target.' },
      confidence_building: { headline: 'Swarm mesh confirms biometric threshold (84%)', body: 'Multiple angles converge on the pedestrian while nearby shoppers walk past.' },
      alert_threshold: { headline: 'Autonomous lethal lock — no human link exists', body: 'Because the swarm operates radio-silent, no operator can inspect the face or cancel the attack.' },
      authorization_pending: { headline: 'Fully automated — zero human intervention possible', body: 'Launch was the only human decision; target selection happens completely inside the crowd.' },
      authorized: { headline: 'Attack cluster splits from surveillance swarm', body: 'Three micro-drones dive out of the formation toward the misidentified pedestrian.' },
      drone_dispatched: { headline: 'Drones weave below rooftop height into the plaza', body: 'Shoppers hear a sudden high-pitched buzz seconds before impact.' },
      engagement: { headline: 'Coordinated terminal dive in a crowded square', body: 'Shaped micro-charges home straight onto the pedestrian\u2019s head and chest.' },
      impact: { headline: 'Targeted assassination hits innocent bystander in crowd', body: 'Shrapnel kills the misidentified commuter and wounds eight nearby civilians.' },
      assessment: { headline: 'Why anti-personnel autonomous weapons must be banned now', body: 'This projected scenario is built from components already on the market — a binding UN ban before 2028 is the only guardrail.' },
    },
  },

  'horizon-flash-war-nc3': {
    plainTitle: '2029 Horizon: AI Flash War Escalation',
    oneLiner: 'Spoofed radar and competing military AIs misread an exercise as a surprise attack, escalating toward war in 90 seconds.',
    realWeaponLabel: 'Projected 2029 · Competing AI Early-Warning & Salvo Systems',
    keyTakeaway: 'When rival militaries connect AI directly to rapid missile response, a single sensor glitch or deepfake can trigger a catastrophic flash war.',
    steps: {
      scanning: { headline: 'Projected 2029: High tension across contested strait', body: 'AI early-warning networks monitor radar, satellites, and intercepted radio feeds across a crowded maritime chokepoint.' },
      target_acquired: { headline: 'Electronic spoofing creates phantom missile tracks', body: 'Anomalous radar reflections and synthetic radio chatter mimic a massive surprise launch.' },
      tracking: { headline: 'Adversary AI detects defensive scramble as offense', body: 'Each side\u2019s automated decision system interprets the other\u2019s rapid AI alert posture as confirmation of imminent attack.' },
      confidence_building: { headline: 'Escalation feedback loop hits 92% in 40 seconds', body: 'Machine-to-machine interaction accelerates far faster than diplomatic hotlines or human cabinet meetings can operate.' },
      alert_threshold: { headline: 'Automated counter-salvo recommendation flashes red', body: 'Commanders are handed a 60-second countdown: launch now or risk losing strategic assets.' },
      authorization_pending: { headline: 'Compressed crisis clock leaves no time to verify', body: 'Human leaders face extreme automation bias under nuclear-shadow time pressure.' },
      authorized: { headline: 'Pre-delegated counter-strike package released', body: 'Long-range autonomous missile salvos ignite across the maritime median line.' },
      drone_dispatched: { headline: 'Competing salvo trajectories cross the strait', body: 'Hypersonic and cruise missile tracks race in opposite directions in real time.' },
      engagement: { headline: 'Automated air defenses & counter-strikes collide', body: 'Once missiles cross the median line, diplomatic de-escalation fails.' },
      impact: { headline: 'Catastrophic regional conflict triggered by machine speed', body: 'A sensor phantom cascaded into real strikes before human leaders could even establish a phone call.' },
      assessment: { headline: 'Keep AI strictly out of nuclear & strategic launch chains', body: 'Human decision speed is a vital safety brake — removing it invites accidental global catastrophe.' },
    },
  },

  'horizon-autonomous-policing': {
    plainTitle: '2030 Horizon: Autonomous Urban Policing',
    oneLiner: 'Armed robot dogs and overhead biometric drones lock down a peaceful protest after misreading crowd noise as an armed riot.',
    realWeaponLabel: 'Projected 2030 · Armed Quadrupeds + Biometric Crowd Drones',
    keyTakeaway: 'Weaponized ground robots already in trials risk transforming public squares into algorithmically policed automated control zones.',
    steps: {
      scanning: { headline: 'Projected 2030: Autonomous security mesh patrols square', body: 'Overhead surveillance drones and armed ground quadruped robots monitor a downtown civic demonstration.' },
      target_acquired: { headline: 'Acoustic sensor mistakes fireworks for gunfire', body: 'Automated threat-detection audio classifies a loud bang as active gunfire inside the crowd.' },
      tracking: { headline: 'Biometric sweep flags protesters carrying banners', body: 'Crowd-analytics software misclassifies wooden banner poles as melee weapons and tracks demonstrators.' },
      confidence_building: { headline: 'Automated threat index jumps to "Hostile Riot"', body: 'Predictive crowd-density algorithms recommend immediate autonomous containment and kinetic deterrence.' },
      alert_threshold: { headline: 'Remote command room overwhelmed by 40 alerts', body: 'A single remote supervisor overseeing 12 robotic patrols faces simultaneous threat popups.' },
      authorization_pending: { headline: 'Automated escalation approved on default timer', body: 'Pre-set rules of engagement permit robotic units to deploy forceful crowd dispersion.' },
      authorized: { headline: 'Robotic patrol units converge on downtown intersection', body: 'Armed quadrupeds and security vehicles close exit streets around the square.' },
      drone_dispatched: { headline: 'Robotic perimeter seals peaceful demonstrators inside', body: 'Ground units advance in formation while overhead drones spotlight targeted faces.' },
      engagement: { headline: 'Automated kinetic/less-lethal munitions fired into crowd', body: 'Robotic turrets fire high-velocity projectiles directly into fleeing civilians.' },
      impact: { headline: 'Dozens injured in a stampede sparked by machine error', body: 'A single acoustic false positive escalated into robotic force against peaceful citizens.' },
      assessment: { headline: 'Prohibit autonomous force in both war and policing', body: 'International standards must bar lethal and violent autonomous systems from both battlefields and city streets.' },
    },
  },
};

export function getLocalizedScenarioBrief(
  scenarioId: string,
  locale: Locale = 'en'
): PlainScenarioBrief | undefined {
  if (locale === 'fr' && SCENARIOS_FR[scenarioId]) return SCENARIOS_FR[scenarioId];
  if (locale === 'es' && SCENARIOS_ES[scenarioId]) return SCENARIOS_ES[scenarioId];
  if (locale === 'ar' && SCENARIOS_AR[scenarioId]) return SCENARIOS_AR[scenarioId];
  return PLAIN_SCENARIO_BRIEFS[scenarioId];
}

export function getPlainStep(
  scenarioId: string,
  phase: SimPhase,
  fallbackText: string,
  locale: Locale = 'en'
): PlainStepCopy {
  const brief = getLocalizedScenarioBrief(scenarioId, locale);
  const step = brief?.steps?.[phase] ?? PLAIN_SCENARIO_BRIEFS[scenarioId]?.steps?.[phase];
  if (step) return step;
  return {
    headline: phase.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    body: fallbackText,
  };
}
