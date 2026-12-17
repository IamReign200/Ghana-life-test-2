import {
  ChatMessage,
  Gender,
  GistPost,
  LivingNPC,
  NPCContact,
  NPCPersonality,
  NPCScheduleActivity,
  NeighborhoodTier,
  PlayerRelationType,
  RomanticPreference,
  SocialPost,
} from '../types/game';
import { getNeighborhood, NEIGHBORHOODS } from '../data/accraData';

const MALE_FIRST_NAMES = [
  'Kwame', 'Kofi', 'Kwaku', 'Yaw', 'Kojo', 'Fiifi', 'Nii', 'Tetteh', 'Mawuli', 'Selorm',
  'Abdulai', 'Ibrahim', 'Kobby', 'Paa', 'Ekow', 'Ato', 'Kwesi', 'Nana', 'Osei', 'Baffour',
  'Sadiq', 'Edem', 'Delali', 'Kweku', 'Gideon', 'Emmanuel', 'Samuel', 'Kelvin', 'Prince', 'Richmond',
];

const FEMALE_FIRST_NAMES = [
  'Ama', 'Abena', 'Akosua', 'Efya', 'Adwoa', 'Naana', 'Korkor', 'Dzifa', 'Kafui', 'Amina',
  'Mansa', 'Esi', 'Araba', 'Aba', 'Afia', 'Serwaa', 'Nadia', 'Zainab', 'Mavis', 'Priscilla',
  'Gifty', 'Sena', 'Eyram', 'Ewurama', 'Maame', 'Adjoa', 'Beatrice', 'Sandra', 'Lydia', 'Dede',
];

const SURNAMES = [
  'Mensah', 'Boateng', 'Osei', 'Appiah', 'Darko', 'Lartey', 'Quartey', 'Tetteh', 'Agyeman', 'Asante',
  'Boadu', 'Owusu', 'Quaye', 'Nkrumah', 'Mahama', 'Sarpong', 'Danso', 'Yeboah', 'Addo', 'Amoah',
  'Frimpong', 'Ankrah', 'Tagoe', 'Gyan', 'Kufuor', 'Amponsah', 'Opoku', 'Kwakye', 'Nyarko', 'Adjei',
];

const OCCUPATIONS_BY_TIER: Record<NeighborhoodTier, { title: string; minSal: number; maxSal: number }[]> = {
  wealthy: [
    { title: 'Investment Banker', minSal: 8500, maxSal: 18000 },
    { title: 'Corporate Lawyer', minSal: 9000, maxSal: 22000 },
    { title: 'Tech Founder', minSal: 7000, maxSal: 25000 },
    { title: 'Real Estate Developer', minSal: 8000, maxSal: 24000 },
    { title: 'Medical Specialist', minSal: 9500, maxSal: 19000 },
    { title: 'Creative Director', minSal: 5500, maxSal: 13000 },
    { title: 'Oil & Gas Consultant', minSal: 11000, maxSal: 28000 },
  ],
  middle: [
    { title: 'Software Engineer', minSal: 3800, maxSal: 8500 },
    { title: 'Pharmacist', minSal: 3400, maxSal: 6800 },
    { title: 'Bank Officer', minSal: 3200, maxSal: 6500 },
    { title: 'Logistics Manager', minSal: 2800, maxSal: 5600 },
    { title: 'Civil Engineer', minSal: 3600, maxSal: 7500 },
    { title: 'Senior Teacher', minSal: 2400, maxSal: 4200 },
    { title: 'Import Trader', minSal: 2600, maxSal: 7200 },
  ],
  high_density: [
    { title: 'MoMo Merchant', minSal: 1100, maxSal: 2600 },
    { title: 'Market Wholesaler', minSal: 1200, maxSal: 3200 },
    { title: 'Phone Technician', minSal: 1000, maxSal: 2400 },
    { title: 'Trotro Driver', minSal: 1300, maxSal: 2500 },
    { title: 'Waakye Vendor', minSal: 1100, maxSal: 2900 },
    { title: 'Dispatch Rider', minSal: 1200, maxSal: 2400 },
    { title: 'Barber / Stylist', minSal: 950, maxSal: 2300 },
    { title: 'Auto Mechanic', minSal: 1150, maxSal: 2700 },
  ],
};

const PERSONALITIES: NPCPersonality[] = [
  'Ambitious',
  'Charismatic',
  'Streetwise',
  'Frugal',
  'Flashy',
  'Loyal',
  'Scheming',
  'Kind',
];

function seededPick<T>(arr: T[], idx: number): T {
  return arr[Math.abs(idx) % arr.length];
}

function makeUid(prefix: string, i: number): string {
  return `${prefix}_${i}_${Math.random().toString(36).slice(2, 6)}`;
}

export function getScheduleForHour(
  hour: number,
  personality: NPCPersonality,
  seed: number
): NPCScheduleActivity {
  if (hour >= 6 && hour < 8) {
    return personality === 'Ambitious' && seed % 3 === 0 ? 'At Gym' : 'Commuting in Traffic';
  }
  if (hour >= 8 && hour < 16) {
    return seed % 5 === 0 ? 'Shopping at Market' : 'Working Shift';
  }
  if (hour >= 16 && hour < 19) {
    return seed % 2 === 0 ? 'Commuting in Traffic' : 'Shopping at Market';
  }
  if (hour >= 19 && hour < 23) {
    if (personality === 'Flashy' || personality === 'Charismatic' || seed % 3 === 0) {
      return 'Lounge & Nightlife';
    }
    return 'At Home';
  }
  return 'At Home';
}

export function getNpcFinancialDescriptor(npc: LivingNPC): {
  label: string;
  toneClass: string;
} {
  if (npc.wealthGhs >= 45000 || npc.wealthTier === 'wealthy') {
    return { label: 'Wealthy Baller', toneClass: 'text-amber-700 bg-amber-50 border-amber-200' };
  }
  if (npc.wealthGhs >= 7500) {
    return { label: 'Doing Well', toneClass: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  }
  if (npc.wealthGhs >= 1200) {
    return { label: 'Steady Hustle', toneClass: 'text-sky-700 bg-sky-50 border-sky-200' };
  }
  return { label: 'Tight Cashflow', toneClass: 'text-rose-700 bg-rose-50 border-rose-200' };
}

export function getPromotedRelation(
  npc: LivingNPC,
  nextAffection: number
): PlayerRelationType {
  if (nextAffection <= -20) return 'Rival';
  if (
    ['Mother', 'Father', 'Sibling', 'Spouse', 'Dating', 'Mentor', 'Connection'].includes(
      npc.playerRelation
    )
  ) {
    return npc.playerRelation;
  }
  if (npc.playerRelation === 'Rival' && nextAffection >= 15) return 'Acquaintance';
  if (nextAffection >= 80) return 'Best Friend';
  if (nextAffection >= 45) return 'Friend';
  if (npc.playerRelation === 'Stranger') return 'Acquaintance';
  return npc.playerRelation;
}

export function generateNpcDialogue(
  npc: LivingNPC,
  params: {
    tone: 'friendly' | 'flirt' | 'negotiate' | 'confront';
    playerName: string;
    currentHoodName: string;
  }
): { replyText: string; affDelta: number; romDelta: number; trustDelta: number } {
  const { tone, playerName, currentHoodName } = params;
  const npcHood = getNeighborhood(npc.currentNeighborhoodId).name;
  const isBroke = npc.wealthGhs < 900;
  const isRich = npc.wealthGhs >= 25000 || npc.wealthTier === 'wealthy';

  if (tone === 'friendly') {
    if (npc.affection < 0 || npc.playerRelation === 'Rival') {
      return {
        replyText:
          npc.personality === 'Kind'
            ? `I appreciate you reaching out calmly, ${playerName}. Let's leave past stress behind.`
            : `Hmm. Didn't expect a peaceful text from you, ${playerName}. Let's see how you act in ${currentHoodName}.`,
        affDelta: npc.personality === 'Kind' ? 10 : 6,
        romDelta: 0,
        trustDelta: 5,
      };
    }

    if (npc.personality === 'Flashy') {
      return {
        replyText: `Chale ${playerName}! Catching vibes in ${npcHood} — slide through later, tonight is soft life only.`,
        affDelta: 6,
        romDelta: 0,
        trustDelta: 4,
      };
    }
    if (npc.personality === 'Frugal') {
      return {
        replyText: `Good to hear from you ${playerName}. Saving every cedi right now while ${npc.scheduleActivity.toLowerCase()} in ${npcHood}.`,
        affDelta: 6,
        romDelta: 0,
        trustDelta: 6,
      };
    }
    if (npc.personality === 'Ambitious') {
      return {
        replyText: `Respect ${playerName}! Wrapping up ${npc.occupation} work in ${npcHood} — let's trade ideas soon.`,
        affDelta: 7,
        romDelta: 0,
        trustDelta: 5,
      };
    }
    return {
      replyText: `Appreciate the check-in, ${playerName}! Always good energy from you while I'm in ${npcHood}.`,
      affDelta: 6,
      romDelta: 0,
      trustDelta: 5,
    };
  }

  if (tone === 'flirt') {
    if (npc.relationshipStatus === 'Married' && npc.partnerId !== 'player') {
      return {
        replyText: `Please respect my marriage, ${playerName}. Do not send texts like this.`,
        affDelta: -10,
        romDelta: 0,
        trustDelta: -12,
      };
    }
    if (npc.affection < 10) {
      return {
        replyText: `Slow down, ${playerName} — let's build genuine friendship before trying to sweet-talk me.`,
        affDelta: -2,
        romDelta: 2,
        trustDelta: -2,
      };
    }
    if (npc.personality === 'Flashy' || npc.personality === 'Charismatic') {
      return {
        replyText: `Eii ${playerName}, you've got proper Accra game! Book a table in ${currentHoodName} and impress me.`,
        affDelta: 8,
        romDelta: 12,
        trustDelta: 3,
      };
    }
    return {
      replyText: `Aww ${playerName}, you know how to make me smile even after a long ${npc.occupation} shift!`,
      affDelta: 7,
      romDelta: 10,
      trustDelta: 4,
    };
  }

  if (tone === 'negotiate') {
    if (npc.personality === 'Scheming') {
      return {
        replyText: `Only if the upside is real, ${playerName}. Bring capital to the table and I'll handle the ${npcHood} plug.`,
        affDelta: 3,
        romDelta: 0,
        trustDelta: -2,
      };
    }
    if (isRich) {
      return {
        replyText: `As a ${npc.occupation}, I only back disciplined numbers. Pitch me a proper deal from your Friends card.`,
        affDelta: 4,
        romDelta: 0,
        trustDelta: 4,
      };
    }
    if (isBroke) {
      return {
        replyText: `Chale cashflow is tight for me right now, so if we split profits 60/40 on a small hustle in ${currentHoodName}, I'm in.`,
        affDelta: 4,
        romDelta: 0,
        trustDelta: 4,
      };
    }
    return {
      replyText: `Solid thinking, ${playerName}. Let's partner up on a neighborhood move when you're ready.`,
      affDelta: 4,
      romDelta: 0,
      trustDelta: 5,
    };
  }

  // confront
  if (npc.personality === 'Streetwise' || npc.personality === 'Scheming') {
    return {
      replyText: `Don't test me, ${playerName}. Talk is cheap on WhatsApp — everybody in ${npcHood} knows who holds weight.`,
      affDelta: -20,
      romDelta: -10,
      trustDelta: -15,
    };
  }
  return {
    replyText: `Whoa ${playerName}, why the disrespect? Keep that negative energy away from me.`,
    affDelta: -16,
    romDelta: -8,
    trustDelta: -12,
  };
}

/**
 * Generates 160 unique persistent Ghanaian NPCs spread across all 23 Accra neighborhoods
 * plus merges the player's starter contacts so everyone lives in one unified simulation pool.
 */
export function generateAccraPopulation(
  starterContacts: NPCContact[],
  startGameMinutes: number
): LivingNPC[] {
  const npcs: LivingNPC[] = [];
  const hour = Math.floor((startGameMinutes % 1440) / 60);

  // Convert starter family & friends into full LivingNPC records first
  starterContacts.forEach((c, idx) => {
    const hood = getNeighborhood(c.neighborhoodId);
    const isFemale =
      c.relation === 'Mother' ||
      c.name.includes('Mrs.') ||
      c.name.includes('Madam') ||
      c.name.includes('Maame') ||
      c.name.includes('Efya') ||
      c.name.includes('Abena') ||
      c.name.includes('Sister');
    const gender: Gender = isFemale ? 'Female' : 'Male';
    const personality: NPCPersonality = c.group === 'family' ? 'Loyal' : PERSONALITIES[(idx + 2) % PERSONALITIES.length];
    const baseSal =
      c.wealthTier === 'wealthy' ? 11500 : c.wealthTier === 'middle' ? 4200 : 1450;

    npcs.push({
      id: c.id,
      name: c.name,
      gender,
      age: c.relation === 'Mother' || c.relation === 'Father' ? 52 : 24 + idx * 2,
      homeNeighborhoodId: c.neighborhoodId,
      currentNeighborhoodId: c.neighborhoodId,
      occupation: c.occupation,
      monthlySalaryGhs: baseSal,
      wealthGhs: baseSal * (c.wealthTier === 'wealthy' ? 8 : 3),
      wealthTier: c.wealthTier,
      personality,
      romanticPreference: isFemale ? 'Male' : 'Female',
      relationshipStatus: c.relation === 'Mother' || c.relation === 'Father' ? 'Married' : 'Single',
      partnerId: null,
      childrenCount: c.relation === 'Mother' || c.relation === 'Father' ? 2 : 0,
      ownedBusinessName: null,
      phoneNumber: c.phoneNumber,
      scheduleActivity: getScheduleForHour(hour, personality, idx),
      group: c.group,
      playerRelation: c.relation,
      affection: c.affection,
      romance: 0,
      trust: 75,
      memories: [`Known since your start in ${hood.name}`],
      lastInteractionGameMinutes: startGameMinutes,
    });
  });

  // Generate 156 additional citizens across all 23 neighborhoods (~7 per neighborhood -> 160 total!)
  const totalToCreate = 156;
  for (let i = 0; i < totalToCreate; i++) {
    const hood = NEIGHBORHOODS[i % NEIGHBORHOODS.length];
    const isFemale = i % 2 === 1;
    const gender: Gender = isFemale ? 'Female' : 'Male';
    const firstName = isFemale
      ? seededPick(FEMALE_FIRST_NAMES, i * 3 + 1)
      : seededPick(MALE_FIRST_NAMES, i * 3 + 2);
    const surname = seededPick(SURNAMES, i * 7 + 5);
    const name = `${firstName} ${surname}`;

    const occList = OCCUPATIONS_BY_TIER[hood.tier];
    const occ = seededPick(occList, i * 5);
    const salary = Math.round(occ.minSal + ((i * 37) % 100) / 100 * (occ.maxSal - occ.minSal));
    const personality = seededPick(PERSONALITIES, i * 11);
    const age = 19 + ((i * 7) % 34);

    let romanticPreference: RomanticPreference = isFemale ? 'Male' : 'Female';
    if (i % 13 === 0) romanticPreference = 'Anyone';

    const phonePrefix = seededPick(['024', '054', '055', '020', '027'], i);
    const phone = `${phonePrefix} ${100 + ((i * 29) % 899)} ${1000 + ((i * 173) % 8999)}`;

    const startWealth =
      hood.tier === 'wealthy'
        ? salary * 6
        : hood.tier === 'middle'
          ? salary * 2.5
          : Math.max(120, Math.round(salary * 0.7));

    const hasBiz = i % 9 === 0;
    const isMarriedInit = age > 28 && i % 4 === 0;

    npcs.push({
      id: makeUid('npc', i),
      name,
      gender,
      age,
      homeNeighborhoodId: hood.id,
      currentNeighborhoodId: hood.id,
      occupation: occ.title,
      monthlySalaryGhs: salary,
      wealthGhs: startWealth,
      wealthTier: hood.tier,
      personality,
      romanticPreference,
      relationshipStatus: isMarriedInit ? 'Married' : i % 7 === 0 ? 'Dating' : 'Single',
      partnerId: null,
      childrenCount: isMarriedInit ? 1 + (i % 2) : 0,
      ownedBusinessName: hasBiz ? `${firstName}'s ${hood.name} Enterprise` : null,
      phoneNumber: phone,
      scheduleActivity: getScheduleForHour(hour, personality, i),
      group: 'city',
      playerRelation: 'Stranger',
      affection: 15 + (i % 20),
      romance: 0,
      trust: 30,
      memories: [],
      lastInteractionGameMinutes: startGameMinutes,
    });
  }

  return npcs;
}

export function generateStarterSocialPosts(
  npcs: LivingNPC[],
  startLabel: string
): SocialPost[] {
  const sample = npcs.slice(4, 10);
  const templates: { text: string; tag: SocialPost['tag']; controversial: boolean }[] = [
    {
      text: 'Circle to East Legon traffic this morning needs its own documentary. Two hours just to cross Airport bypass!',
      tag: 'Hot Take',
      controversial: false,
    },
    {
      text: 'Hot take: Nima waakye at 7am clears every GH₵ 180 brunch plate in Labone. Argue with your keyboard.',
      tag: 'Drama',
      controversial: true,
    },
    {
      text: 'Just locked in 91-day T-Bills via my bank app instead of splurging this weekend. Soft life requires discipline.',
      tag: 'Hustle',
      controversial: false,
    },
    {
      text: 'Spintex rooftop tonight with the squad — if your MoMo alerts aren’t chirping, stay home.',
      tag: 'Lifestyle',
      controversial: true,
    },
    {
      text: 'Grateful! Expanded my provision kiosk in Madina today. Consistency beats shortcuts every time.',
      tag: 'Milestone',
      controversial: false,
    },
    {
      text: 'Why do landlords in Accra still quote 2 years rent advance in dollars? Something has to give.',
      tag: 'Hot Take',
      controversial: true,
    },
  ];

  return templates.map((tpl, idx) => {
    const npc = sample[idx] || npcs[0];
    const hood = getNeighborhood(npc.homeNeighborhoodId);
    const handle = `@${npc.name.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12)}`;
    return {
      id: `sp_init_${idx}`,
      authorId: npc.id,
      authorName: npc.name,
      authorHandle: handle,
      authorHood: hood.name,
      text: tpl.text,
      tag: tpl.tag,
      likes: 18 + idx * 14,
      likedByPlayer: false,
      isControversial: tpl.controversial,
      comments: [
        {
          id: `cmt_init_${idx}`,
          authorId: npcs[(idx + 12) % npcs.length].id,
          authorName: npcs[(idx + 12) % npcs.length].name,
          text: tpl.controversial ? 'Chale you chose violence today 😂' : 'Facts! Accra hustle is real.',
          gameTimeLabel: startLabel,
        },
      ],
      gameTimeLabel: startLabel,
    };
  });
}

export interface TieredNpcTickResult {
  npcs: LivingNPC[];
  newMessages: ChatMessage[];
  newGist: GistPost[];
  newSocialPosts: SocialPost[];
  eventsSummaryCount: number;
}

/**
 * Tiered NPC Simulation:
 * 1. Local neighborhood NPCs update live schedules immediately (working, shopping, lounges, commuting).
 * 2. Distant NPCs run lightweight background autonomy batches every 15 game minutes
 *    (jobs, businesses, marriages, children, getting rich/broke).
 * 3. Memory-driven outreach sends player party/wedding/funeral invites, business deals, or rival taunts.
 */
export function simulateTieredNpcs(params: {
  npcs: LivingNPC[];
  currentHoodId: string;
  playerName: string;
  playerReputation: number;
  gameTimeMinutes: number;
  lastBatchMinutes: number;
  lastOutreachMinutes: number;
  lastWorldGistMinutes: number;
  gameTimeLabel: string;
  nowMs: number;
}): TieredNpcTickResult {
  const {
    npcs,
    currentHoodId,
    playerName,
    gameTimeMinutes,
    lastBatchMinutes,
    lastOutreachMinutes,
    lastWorldGistMinutes,
    gameTimeLabel,
    nowMs,
  } = params;

  const hour = Math.floor((gameTimeMinutes % 1440) / 60);
  const nextNpcs = npcs.map((n) => ({ ...n, memories: [...n.memories] }));
  const newMessages: ChatMessage[] = [];
  const newGist: GistPost[] = [];
  const newSocialPosts: SocialPost[] = [];
  let eventsCount = 0;

  // TIER 1: Active schedule updates for NPCs in the player's current neighborhood
  for (let i = 0; i < nextNpcs.length; i++) {
    const npc = nextNpcs[i];
    if (npc.currentNeighborhoodId === currentHoodId) {
      npc.scheduleActivity = getScheduleForHour(hour, npc.personality, i + hour);
    }
  }

  // TIER 2: Background batch autonomy for distant NPCs (every 15 game minutes)
  const batchesDue = Math.floor((gameTimeMinutes - lastBatchMinutes) / 15);
  if (batchesDue >= 1 && nextNpcs.length > 0) {
    const sampleSize = Math.min(18, batchesDue * 6);
    const startIdx = Math.floor(gameTimeMinutes) % nextNpcs.length;

    for (let k = 0; k < sampleSize; k++) {
      const idx = (startIdx + k * 9) % nextNpcs.length;
      const npc = nextNpcs[idx];
      if (npc.partnerId === 'player') continue; // Player spouse managed via family actions

      // Update distant schedule & occasional commute between neighborhoods
      npc.scheduleActivity = getScheduleForHour(hour, npc.personality, idx + hour);
      if (hour >= 9 && hour <= 21 && Math.random() < 0.25) {
        const dest = NEIGHBORHOODS[(idx + hour) % NEIGHBORHOODS.length];
        npc.currentNeighborhoodId = dest.id;
      } else if (hour < 6 || hour >= 23) {
        npc.currentNeighborhoodId = npc.homeNeighborhoodId;
      }

      const roll = Math.random();
      const hoodName = getNeighborhood(npc.homeNeighborhoodId).name;

      // Autonomous Career & Wealth Dynamics
      if (roll < 0.14 && !npc.ownedBusinessName && npc.wealthGhs > 1800) {
        npc.ownedBusinessName = `${npc.name.split(' ')[0]}'s ${hoodName} Venture`;
        npc.wealthGhs += 650;
        eventsCount++;
        if (Math.random() < 0.35) {
          newGist.push({
            id: `gist_biz_${nowMs}_${idx}`,
            headline: `${npc.name} Launches New Venture in ${hoodName}`,
            body: `Local entrepreneur ${npc.name} opened ${npc.ownedBusinessName}, drawing steady foot traffic and boosting neighborhood commerce.`,
            category: 'Economy',
            neighborhoodName: hoodName,
            gameTimeLabel,
            likes: 14 + Math.floor(Math.random() * 25),
            likedByPlayer: false,
          });
        }
      } else if (roll >= 0.14 && roll < 0.26) {
        // Salary raise or rich boom
        const bonus = Math.round(npc.monthlySalaryGhs * 0.45);
        npc.wealthGhs += bonus;
        if (npc.wealthGhs > 45000 && npc.wealthTier !== 'wealthy') {
          npc.wealthTier = 'wealthy';
          const richHood = NEIGHBORHOODS.find((n) => n.tier === 'wealthy') || NEIGHBORHOODS[0];
          npc.homeNeighborhoodId = richHood.id;
          eventsCount++;
          newSocialPosts.push({
            id: `sp_rich_${nowMs}_${idx}`,
            authorId: npc.id,
            authorName: npc.name,
            authorHandle: `@${npc.name.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12)}`,
            authorHood: richHood.name,
            text: `From humble beginnings to signing keys in ${richHood.name}. Hard work and smart MoMo savings paid off!`,
            tag: 'Milestone',
            likes: 34,
            likedByPlayer: false,
            isControversial: false,
            comments: [],
            gameTimeLabel,
          });
        }
      } else if (roll >= 0.26 && roll < 0.33 && npc.wealthGhs > 300) {
        // Financial setback / going broke
        npc.wealthGhs = Math.max(40, Math.round(npc.wealthGhs * 0.25));
        if (npc.wealthGhs < 250 && npc.ownedBusinessName) {
          const closedBiz = npc.ownedBusinessName;
          npc.ownedBusinessName = null;
          eventsCount++;
          newGist.push({
            id: `gist_broke_${nowMs}_${idx}`,
            headline: `${closedBiz} Shuts Down Amid Rising Costs`,
            body: `Sources in ${hoodName} report ${npc.name} faced steep rent and supply pressure, forcing a temporary closure.`,
            category: 'Economy',
            neighborhoodName: hoodName,
            gameTimeLabel,
            likes: 19,
            likedByPlayer: false,
          });
        }
      } else if (roll >= 0.33 && roll < 0.44 && npc.relationshipStatus === 'Single') {
        // NPC-to-NPC dating / marriage
        const partnerIdx = (idx + 7) % nextNpcs.length;
        const partner = nextNpcs[partnerIdx];
        if (
          partner &&
          partner.id !== npc.id &&
          partner.partnerId !== 'player' &&
          partner.relationshipStatus === 'Single'
        ) {
          const marryNow = Math.random() < 0.4;
          npc.relationshipStatus = marryNow ? 'Married' : 'Dating';
          partner.relationshipStatus = marryNow ? 'Married' : 'Dating';
          npc.partnerId = partner.id;
          partner.partnerId = npc.id;
          eventsCount++;
          if (marryNow) {
            newGist.push({
              id: `gist_wed_${nowMs}_${idx}`,
              headline: `Society Wedding Buzz: ${npc.name} Weds ${partner.name}`,
              body: `Friends and family gathered in ${hoodName} for colorful Kente celebrations as ${npc.name} and ${partner.name} tied the knot.`,
              category: 'Society',
              neighborhoodName: hoodName,
              gameTimeLabel,
              likes: 47,
              likedByPlayer: false,
            });
          }
        }
      } else if (roll >= 0.44 && roll < 0.5 && npc.relationshipStatus === 'Married' && npc.childrenCount < 4) {
        // NPC has child
        npc.childrenCount += 1;
        eventsCount++;
      }
    }
  }

  // TIER 3: Proactive NPC Outreach to Player (every 240 game minutes / 4 in-game hours, gated for natural pacing)
  if (gameTimeMinutes - lastOutreachMinutes >= 240) {
    const warmPool = nextNpcs.filter(
      (n) => n.affection >= 45 || n.group === 'family' || n.group === 'friends'
    );
    const rivalPool = nextNpcs.filter((n) => n.playerRelation === 'Rival' || n.affection < 0);
    const partnerNpc = nextNpcs.find((n) => n.partnerId === 'player');
    const otherRomanticCount = nextNpcs.filter(
      (n) => n.partnerId !== 'player' && n.romance >= 35
    ).length;

    // Romantic partner jealousy check or sweet check-in
    if (partnerNpc && otherRomanticCount > 0 && Math.random() < 0.25) {
      newMessages.push({
        id: `msg_jealous_${nowMs}`,
        senderId: partnerNpc.id,
        senderName: partnerNpc.name,
        senderRole: partnerNpc.playerRelation,
        category: partnerNpc.playerRelation === 'Spouse' ? 'family' : 'chat',
        text: `${playerName}, people in ${getNeighborhood(currentHoodId).name} told me you have been flirting around town. Explain yourself!`,
        timestamp: nowMs,
        gameTimeLabel,
        read: false,
        replies: [
          { label: 'It is just rumors, you are my only one', effect: 'positive' },
          { label: 'Relax, do not police my life', effect: 'dismiss' },
        ],
      });
    } else if (partnerNpc && Math.random() < 0.18) {
      newMessages.push({
        id: `msg_partner_${nowMs}`,
        senderId: partnerNpc.id,
        senderName: partnerNpc.name,
        senderRole: partnerNpc.playerRelation,
        category: partnerNpc.playerRelation === 'Spouse' ? 'family' : 'chat',
        text: `Thinking of you while ${partnerNpc.scheduleActivity.toLowerCase()} in ${getNeighborhood(partnerNpc.currentNeighborhoodId).name}. Let's plan a date night soon!`,
        timestamp: nowMs,
        gameTimeLabel,
        read: false,
        replies: [
          { label: 'Miss you too, soon!', effect: 'positive' },
          { label: 'Busy stacking cedis right now', effect: 'dismiss' },
        ],
      });
    } else if (rivalPool.length > 0 && Math.random() < 0.22) {
      const rival = rivalPool[Math.floor(Math.random() * rivalPool.length)];
      newMessages.push({
        id: `msg_rival_${nowMs}`,
        senderId: rival.id,
        senderName: rival.name,
        senderRole: 'Rival',
        category: 'rival',
        text: `People in ${getNeighborhood(rival.homeNeighborhoodId).name} haven't forgotten how you moved, ${playerName}. Watch your reputation.`,
        timestamp: nowMs,
        gameTimeLabel,
        read: false,
        replies: [
          { label: 'Let us squash the beef', effect: 'positive' },
          { label: 'Mind your business', effect: 'dismiss' },
        ],
      });
    } else if (warmPool.length > 0 && Math.random() < 0.42) {
      const sender = warmPool[Math.floor(Math.random() * warmPool.length)];
      const hoodName = getNeighborhood(sender.homeNeighborhoodId).name;
      const outreachRoll = Math.random();
      const isFamily =
        sender.group === 'family' ||
        ['Mother', 'Father', 'Sibling', 'Spouse'].includes(sender.playerRelation);

      if (outreachRoll < 0.32) {
        const events = ['Party', 'Wedding', 'Funeral'] as const;
        const ev = events[Math.floor(Math.random() * events.length)];
        const cost = ev === 'Wedding' ? 120 : ev === 'Funeral' ? 80 : 60;
        const txt =
          ev === 'Party'
            ? `Chale ${playerName}! We are chilling at a spot in ${hoodName} tonight. Pull up with GH₵ ${cost} for tables!`
            : ev === 'Wedding'
              ? `${playerName}, my cousin is getting married in ${hoodName} this weekend! Come rep in Kente/Kaftan (GH₵ ${cost} gift).`
              : `${playerName}, we are holding a family funeral in ${hoodName}. Your presence and GH₵ ${cost} support would mean a lot.`;

        newMessages.push({
          id: `msg_inv_${nowMs}`,
          senderId: sender.id,
          senderName: sender.name,
          senderRole: sender.playerRelation,
          category: isFamily ? 'family' : 'invite',
          invitePayload: {
            eventType: ev,
            neighborhoodName: hoodName,
            costGhs: cost,
            responded: false,
          },
          text: txt,
          timestamp: nowMs,
          gameTimeLabel,
          read: false,
          replies: [
            { label: `Attend (GH₵ ${cost})`, effect: 'accept_invite' },
            { label: 'Send warm wishes only', effect: 'positive' },
          ],
        });
      } else if (outreachRoll < 0.64) {
        const investCost = sender.wealthTier === 'wealthy' ? 650 : 220;
        const potential = Math.round(investCost * 1.55);
        newMessages.push({
          id: `msg_deal_${nowMs}`,
          senderId: sender.id,
          senderName: sender.name,
          senderRole: `${sender.occupation}`,
          category: 'business_deal',
          dealPayload: {
            costGhs: investCost,
            potentialReturnGhs: potential,
            accepted: false,
          },
          text: `Quick Accra deal, ${playerName}: As a ${sender.occupation}, I need GH₵ ${investCost} to clear fast-selling goods in ${hoodName}. You can make GH₵ ${potential}. In?`,
          timestamp: nowMs,
          gameTimeLabel,
          read: false,
          replies: [
            { label: `Fund Deal (GH₵ ${investCost})`, effect: 'accept_deal' },
            { label: 'Pass for now', effect: 'dismiss' },
          ],
        });
      } else if (outreachRoll < 0.80 && sender.personality === 'Scheming') {
        newMessages.push({
          id: `msg_friction_${nowMs}`,
          senderId: sender.id,
          senderName: sender.name,
          senderRole: sender.playerRelation,
          category: 'chat',
          text: `Word in ${hoodName} is that you took credit for a deal we talked about, ${playerName}. Is that true?`,
          timestamp: nowMs,
          gameTimeLabel,
          read: false,
          replies: [
            { label: 'Fake gist — we are solid!', effect: 'positive' },
            { label: 'Believe whatever you want', effect: 'dismiss' },
          ],
        });
      } else {
        const personaLine =
          sender.wealthGhs < 700
            ? `Chale ${playerName}, things are a bit tight in ${hoodName} this week after ${sender.occupation} expenses. Praying for better sales!`
            : sender.personality === 'Flashy'
              ? `Yo ${playerName}, Osu and ${hoodName} are active tonight — come link up!`
              : `Yo ${playerName}, how is ${getNeighborhood(currentHoodId).name} treating you today? Let us link up soon.`;

        newMessages.push({
          id: `msg_chat_${nowMs}`,
          senderId: sender.id,
          senderName: sender.name,
          senderRole: sender.playerRelation,
          category: isFamily ? 'family' : 'chat',
          text: personaLine,
          timestamp: nowMs,
          gameTimeLabel,
          read: false,
          replies: [
            { label: 'All good! Let us catch up', effect: 'positive' },
            { label: 'Busy hustling right now', effect: 'dismiss' },
          ],
        });
      }
    }
  }

  // TIER 4: Periodic City Politics & Economy Ghana Gist (every 120 game minutes)
  if (gameTimeMinutes - lastWorldGistMinutes >= 120) {
    const cityStories: Omit<GistPost, 'id' | 'gameTimeLabel' | 'likes' | 'likedByPlayer'>[] = [
      {
        headline: 'Parliament Debates Accra Urban Transit & Okada Regulation Bill',
        body: 'Lawmakers and transport unions met at Ridge today to weigh new safety helmets and digital registration for commercial riders.',
        category: 'Politics',
        neighborhoodName: 'Ridge',
      },
      {
        headline: 'Accra Tech Startups & MoMo Merchants Drive Weekend Retail Surge',
        body: 'From Circle phone markets to Osu boutiques, cashless MoMo checkouts hit a new monthly high.',
        category: 'Economy',
        neighborhoodName: 'Circle',
      },
      {
        headline: 'Police Step Up Night Visibility Along Airport & Spintex Roads',
        body: 'Motorists are reminded to carry valid DVLA licenses and vehicle insurance stickers during late evening patrols.',
        category: 'City Alert',
        neighborhoodName: 'Airport Residential',
      },
    ];
    const picked = cityStories[Math.floor(gameTimeMinutes / 120) % cityStories.length];
    newGist.push({
      ...picked,
      id: `gist_city_${nowMs}`,
      gameTimeLabel,
      likes: 25 + Math.floor(Math.random() * 40),
      likedByPlayer: false,
    });
  }

  return {
    npcs: nextNpcs,
    newMessages,
    newGist,
    newSocialPosts,
    eventsSummaryCount: eventsCount,
  };
}
