export type TreatyStatus = 'party' | 'signatory' | 'observer' | '-';
export type LawsPosition = 'PRO' | 'NEUTRAL' | 'MIXED' | 'AGAINST';

export interface CountryTreatyRecord {
  code: string;
  name: string;
  region: string;
  position: LawsPosition;
  unga79Vote: 'YES' | 'NO' | 'ABSTAIN' | 'ABSENT';
  unga2026Vote: 'YES' | 'NO' | 'ABSTAIN' | 'ABSENT';
  positionNote: string;
  ministryTitle: string;
  gc: TreatyStatus;
  ccw: TreatyStatus;
  ccw2: TreatyStatus;
  ccw5: TreatyStatus;
  icc: TreatyStatus;
  unPaper: boolean;
  source: string;
}

/**
 * Verified multilateral treaty & UN voting data updated through the
 * November 2026 CCW Seventh Review Conference (2026–2028 instrument framework).
 * Sources: UNODA, ICRC Treaty DB, Stop Killer Robots, UNGA Res 79/62 (166-3-15),
 * Oct 2026 First Committee (163 in favor).
 */
export const TREATY_COUNTRIES: CountryTreatyRecord[] = [
  // AGAINST — Oppose/Block Binding Treaty
  {
    code: 'US', name: 'United States', region: 'North America', position: 'AGAINST',
    unga79Vote: 'YES', unga2026Vote: 'ABSTAIN',
    positionNote: 'Opposes a legally binding LAWS treaty; advocates non-binding political declarations and DoD Directive 3000.09 while accelerating Replicator swarms and Project Maven.',
    ministryTitle: 'U.S. Secretary of State & Congressional Representative',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: '-', unPaper: true,
    source: 'https://undocs.org/CCW/GGE.1/2023/WP.4',
  },
  {
    code: 'RU', name: 'Russia', region: 'Eurasia', position: 'AGAINST',
    unga79Vote: 'NO', unga2026Vote: 'NO',
    positionNote: 'One of only 3 states voting NO on UNGA Res. 79/62. Formally opposes any new binding instrument while mass-deploying AI-guided Lancet and V2U loitering munitions in Ukraine.',
    ministryTitle: 'Ministry of Foreign Affairs of the Russian Federation',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: '-', unPaper: true,
    source: 'https://undocs.org/CCW/GGE.1/2023/WP.5',
  },
  {
    code: 'IL', name: 'Israel', region: 'Middle East', position: 'AGAINST',
    unga79Vote: 'ABSTAIN', unga2026Vote: 'ABSTAIN',
    positionNote: 'Maintains existing IHL is adequate and opposes a new treaty. Deployed Lavender, Habsora (The Gospel), and Where\'s Daddy AI targeting pipelines at industrial scale in Gaza.',
    ministryTitle: 'Ministry of Foreign Affairs & Knesset Foreign Affairs Committee',
    gc: 'party', ccw: '-', ccw2: '-', ccw5: '-', icc: '-', unPaper: false,
    source: 'https://www.972mag.com/lavender-ai-israeli-army-gaza/',
  },
  {
    code: 'IN', name: 'India', region: 'Asia', position: 'AGAINST',
    unga79Vote: 'ABSTAIN', unga2026Vote: 'ABSTAIN',
    positionNote: 'Resists a binding treaty that could restrict defense modernization; favors voluntary norms within CCW while developing autonomous UGVs and loitering munitions.',
    ministryTitle: 'Minister of External Affairs, Government of India',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: '-', icc: '-', unPaper: true,
    source: 'https://disarmament.unoda.org/en/our-work/conventional-arms/convention-certain-conventional-weapons',
  },
  {
    code: 'KR', name: 'South Korea', region: 'Asia', position: 'AGAINST',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Cautious on binding prohibitions due to DMZ security posture (operates SGR-A1 sentry systems); supports incremental GGE norms.',
    ministryTitle: 'Minister of Foreign Affairs, Republic of Korea',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: '-', icc: 'party', unPaper: false,
    source: 'https://undocs.org/CCW/GGE.1/2023/WP.4',
  },

  // NEUTRAL — Voluntary Regulation / Political Declaration Only
  {
    code: 'GB', name: 'United Kingdom', region: 'Europe', position: 'NEUTRAL',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Supports responsible military AI declarations and CCW consensus elements, but has not committed to a legally binding prohibition treaty.',
    ministryTitle: 'Foreign Secretary & Member of Parliament',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://undocs.org/CCW/GGE.1/2023/WP.4',
  },
  {
    code: 'FR', name: 'France', region: 'Europe', position: 'NEUTRAL',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Supports two-tier normative frameworks inside CCW but resists an immediate standalone ban outside consensus-bound Geneva talks.',
    ministryTitle: 'Minister for Europe and Foreign Affairs',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://undocs.org/CCW/GGE.1/2023/WP.4',
  },
  {
    code: 'DE', name: 'Germany', region: 'Europe', position: 'NEUTRAL',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Historically championed political declarations on meaningful human control; faces civil-society pressure to back a binding 2028 instrument.',
    ministryTitle: 'Federal Foreign Minister & Bundestag Representative',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://undocs.org/CCW/GGE.1/2023/WP.4',
  },
  {
    code: 'JP', name: 'Japan', region: 'Asia', position: 'NEUTRAL',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'States it has no plans to develop fully autonomous weapons, yet stops short of endorsing a binding ban due to regional alliance dynamics.',
    ministryTitle: 'Minister for Foreign Affairs of Japan',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: '-', icc: 'party', unPaper: true,
    source: 'https://undocs.org/CCW/GGE.1/2023/WP.4',
  },
  {
    code: 'AU', name: 'Australia', region: 'Oceania', position: 'NEUTRAL',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Supports GGE discussions and AUKUS autonomy development (Ghost Shark XL-AUV, MQ-28 Ghost Bat); resists legally binding prohibitions.',
    ministryTitle: 'Minister for Foreign Affairs & Federal MP',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://undocs.org/CCW/GGE.1/2023/WP.4',
  },
  {
    code: 'CA', name: 'Canada', region: 'North America', position: 'NEUTRAL',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Voted YES on UNGA Res. 79/62 and supports meaningful human control principles, but has yet to formally champion a standalone binding treaty.',
    ministryTitle: 'Minister of Foreign Affairs & Member of Parliament',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://www.stopkillerrobots.org/',
  },

  // MIXED — Conditional / Tactical Support
  {
    code: 'CN', name: 'China', region: 'Asia', position: 'MIXED',
    unga79Vote: 'ABSTAIN', unga2026Vote: 'ABSTAIN',
    positionNote: 'Previously proposed banning battlefield *use* (not development/production) of fully autonomous weapons while rapidly advancing combat humanoids and drone swarms.',
    ministryTitle: 'Ministry of Foreign Affairs of the People\'s Republic of China',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: '-', unPaper: true,
    source: 'https://undocs.org/CCW/GGE.1/2019/WP.1',
  },
  {
    code: 'TR', name: 'Turkey', region: 'Europe/Asia', position: 'MIXED',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Major autonomous drone exporter (STM KARGU-2 cited in UN Libya Report S/2021/229) while officially endorsing multilateral discussions.',
    ministryTitle: 'Ministry of Foreign Affairs of the Republic of Türkiye',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: '-', icc: '-', unPaper: true,
    source: 'https://undocs.org/S/2021/229',
  },
  {
    code: 'UA', name: 'Ukraine', region: 'Europe', position: 'MIXED',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Voted YES on UNGA LAWS resolutions while facing existential EW jamming that drove widespread deployment of AI terminal-guidance FPV drones.',
    ministryTitle: 'Ministry of Foreign Affairs of Ukraine',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: false,
    source: 'https://www.stopkillerrobots.org/',
  },
  {
    code: 'PK', name: 'Pakistan', region: 'Asia', position: 'MIXED',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Longtime advocate for a binding CCW protocol restricting autonomous weapons; deeply impacted by historic signature drone strikes.',
    ministryTitle: 'Ministry of Foreign Affairs, Government of Pakistan',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: '-', icc: '-', unPaper: true,
    source: 'https://disarmament.unoda.org/en/our-work/conventional-arms/convention-certain-conventional-weapons',
  },

  // PRO — Champions of a Legally Binding Treaty
  {
    code: 'AT', name: 'Austria', region: 'Europe', position: 'PRO',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Global diplomatic leader pushing the UNGA resolutions (78/241, 79/62, 2026 First Committee) and Vienna Conference for a binding two-tier prohibition & regulation treaty.',
    ministryTitle: 'Federal Minister for European and International Affairs',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://www.stopkillerrobots.org/',
  },
  {
    code: 'CH', name: 'Switzerland', region: 'Europe', position: 'PRO',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Host of the Geneva CCW talks and strong supporter of legally binding IHL-grounded prohibitions on unpredictable and anti-personnel LAWS.',
    ministryTitle: 'Federal Department of Foreign Affairs (FDFA)',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://www.icrc.org/en/document/icrc-position-autonomous-weapon-systems',
  },
  {
    code: 'NZ', name: 'New Zealand', region: 'Oceania', position: 'PRO',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Firm champion of a legally binding international treaty prohibiting autonomous targeting of humans and enforcing meaningful human control.',
    ministryTitle: 'Minister of Foreign Affairs, New Zealand',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://www.stopkillerrobots.org/',
  },
  {
    code: 'BR', name: 'Brazil', region: 'Latin America', position: 'PRO',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Core Group leader on UNGA LAWS resolutions and regional Latin American champion for a binding two-tier instrument by 2028.',
    ministryTitle: 'Minister of Foreign Affairs (Itamaraty)',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://www.stopkillerrobots.org/',
  },
  {
    code: 'MX', name: 'Mexico', region: 'Latin America', position: 'PRO',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Leading humanitarian disarmament advocate calling for strict legal prohibitions on anti-personnel and unpredictable autonomous weapons.',
    ministryTitle: 'Secretariat of Foreign Affairs (SRE)',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: '-', icc: 'party', unPaper: true,
    source: 'https://www.stopkillerrobots.org/',
  },
  {
    code: 'CR', name: 'Costa Rica', region: 'Latin America', position: 'PRO',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Co-author of the Belén Communiqué and forceful champion for an immediate, legally binding treaty outside consensus deadlocks.',
    ministryTitle: 'Minister of Foreign Affairs and Worship',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://www.stopkillerrobots.org/',
  },
  {
    code: 'ZA', name: 'South Africa', region: 'Africa', position: 'PRO',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Key voice for African Group disarmament principles calling for legally binding rules to prevent digital dehumanization in warfare.',
    ministryTitle: 'Minister of International Relations and Cooperation',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: 'party', unPaper: true,
    source: 'https://www.stopkillerrobots.org/',
  },
  {
    code: 'EG', name: 'Egypt', region: 'Africa/MENA', position: 'PRO',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Supports a binding international legal instrument under the UN framework addressing accountability gaps in autonomous warfare.',
    ministryTitle: 'Minister of Foreign Affairs of Egypt',
    gc: 'party', ccw: 'party', ccw2: '-', ccw5: '-', icc: '-', unPaper: true,
    source: 'https://disarmament.unoda.org/en/our-work/conventional-arms/convention-certain-conventional-weapons',
  },
  {
    code: 'PH', name: 'Philippines', region: 'Asia', position: 'PRO',
    unga79Vote: 'YES', unga2026Vote: 'YES',
    positionNote: 'Active ASEAN leader hosting regional LAWS consultations and advocating for binding international legal protections.',
    ministryTitle: 'Secretary of Foreign Affairs, Republic of the Philippines',
    gc: 'party', ccw: 'party', ccw2: 'party', ccw5: 'party', icc: '-', unPaper: true,
    source: 'https://www.stopkillerrobots.org/',
  },
];

/** Generates a tailored, evidence-cited advocacy letter for the user's selected country */
export function generateAdvocacyLetter(
  country: CountryTreatyRecord,
  scenarioTitle?: string,
  applicableLaw?: string,
  advocacyAsk?: string
): string {
  const scenarioLine = scenarioTitle
    ? `I recently reviewed a documented simulation of "${scenarioTitle}" (sim.sovdash.com), which illustrates severe compliance failures under ${applicableLaw || 'International Humanitarian Law'}.`
    : 'Recent active conflicts in Gaza, Ukraine, Lebanon, and Afghanistan demonstrate that AI-enabled targeting pipelines and autonomous terminal-guidance munitions are already outpacing international law.';

  const askByPosition =
    country.position === 'PRO'
      ? `I commend ${country.name}'s leadership in supporting UNGA Resolution 79/62 and the push for a legally binding instrument. As the 2026–2028 CCW negotiating window opens, I urge your delegation to resist watered-down voluntary declarations and, if CCW consensus stalls again, to champion an independent diplomatic treaty process—just as states successfully achieved for landmines and cluster munitions.`
      : country.position === 'AGAINST'
      ? `I am deeply concerned by ${country.name}'s opposition to a legally binding treaty on Lethal Autonomous Weapons Systems. Non-binding political declarations and internal directives have failed to prevent industrial-scale kill lists, 20-second rubber-stamp reviews, and catastrophic AI misclassifications. I urge ${country.name} to reverse its obstruction during the 2026–2028 CCW negotiating mandate and support binding prohibitions.`
      : `While ${country.name} has expressed support for responsible military AI norms, voluntary guidelines alone cannot prevent automation bias, electronic-warfare-driven autonomous lock, or accountability vacuums. During the 2026–2028 CCW mandate, I urge ${country.name} to join the global majority of 160+ states calling for a legally binding two-tier treaty.`;

  const specificAsk = advocacyAsk
    ? `\nSpecifically, I urge ${country.name} to support: ${advocacyAsk}\n`
    : '';

  return `Subject: Urgent Action Needed: Support a Legally Binding Treaty on Autonomous Weapons (2026–2028 UN Mandate)

Dear ${country.ministryTitle},

I am writing as a concerned constituent regarding the rapid battlefield deployment of Lethal Autonomous Weapons Systems (LAWS) and AI-enabled targeting decision-support systems.

${scenarioLine}

In December 2024, 166 nations adopted UN General Assembly Resolution 79/62 recognizing the urgent need for international rules, and in November 2026 the CCW Seventh Review Conference established a decisive 2026–2028 negotiating window. The International Committee of the Red Cross (ICRC) and UN Secretary-General have repeatedly warned that delegating life-and-death decisions to algorithms crosses a fundamental legal and moral red line.

${askByPosition}
${specificAsk}
A credible treaty must adopt the two-tier framework endorsed by the ICRC and the Campaign to Stop Killer Robots:
1. PROHIBIT autonomous weapons that are unpredictable or designed/programmed to target humans directly;
2. STRICTLY REGULATE all other military AI targeting systems to guarantee Meaningful Human Control, real-time human verification, and clear command accountability.

Please confirm how ${country.name} plans to advance legally binding prohibitions ahead of the 2028 deadline.

Sincerely,
[Your Name]
[Your City / Constituency]`;
}

/** Days remaining until the end of the November 2028 CCW instrument deadline */
export function getDaysTo2028Deadline(): number {
  const deadline = new Date('2028-11-15T00:00:00Z').getTime();
  const now = Date.now();
  return Math.max(0, Math.ceil((deadline - now) / (1000 * 60 * 60 * 24)));
}
