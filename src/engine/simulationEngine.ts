import {
  BackgroundType,
  BusinessApplicant,
  BusinessEmployee,
  BusinessStaffRole,
  BusinessWorkplaceEvent,
  CharacterProfile,
  GameNotification,
  GameState,
  IndustryTemplate,
  LivingNPC,
  MoMoTransaction,
  NPCContact,
  OwnedIndustry,
  WorldCityEvent,
} from '../types/game';
import {
  BUSINESS_CATALOG,
  FOOD_CATALOG,
  getNeighborhood,
  GYM_CATALOG,
  HOSPITAL_CATALOG,
  NEIGHBORHOODS,
  PROPERTY_CATALOG,
  VEHICLE_CATALOG,
} from '../data/accraData';
import { CAREER_TRACKS, EDUCATION_PROGRAMS, FURNITURE_CATALOG } from '../data/expansionData';
import { CORPORATE_ACQUISITION_CATALOG, INDUSTRY_CATALOG } from '../data/industriesData';
import {
  generateAccraPopulation,
  generateStarterSocialPosts,
  simulateTieredNpcs,
} from './npcEngine';
import {
  ensureGovernmentInitialized,
  simulateGovernmentTick,
} from './governmentEngine';

export const STORAGE_KEY = 'ghana_life_state_v1';

// 1 real second = 1 game minute at 1x speed (1 game hour = 1 real minute, 1 game day = 24 real minutes)
export const GAME_MINUTES_PER_REAL_SECOND = 1;

export function formatGhs(amount: number): string {
  return `GH₵ ${amount.toLocaleString('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatGameTime(totalMinutes: number): {
  day: number;
  hour: number;
  minute: number;
  clockStr: string;
  dayTimeLabel: string;
} {
  const safe = Math.max(0, Math.floor(totalMinutes));
  const day = Math.floor(safe / 1440) + 1;
  const minInDay = safe % 1440;
  const hour = Math.floor(minInDay / 60);
  const minute = minInDay % 60;
  const clockStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const period =
    hour >= 5 && hour < 12
      ? 'Morning'
      : hour >= 12 && hour < 17
        ? 'Afternoon'
        : hour >= 17 && hour < 21
          ? 'Evening'
          : 'Night';
  return {
    day,
    hour,
    minute,
    clockStr,
    dayTimeLabel: `Day ${day} · ${clockStr} (${period})`,
  };
}

export function clamp(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, val));
}

export function isIndustryOperational(ind: OwnedIndustry, tpl: IndustryTemplate): boolean {
  return tpl.requirements.every((req) => {
    if (req.kind === 'consumable') {
      return (ind.consumableCyclesLeft[req.id] || 0) > 0;
    }
    return ind.purchasedRequirementIds.includes(req.id);
  });
}

function createNotification(
  params: Omit<GameNotification, 'id' | 'timestamp' | 'gameTimeLabel' | 'read'>,
  nowMs: number,
  gameTimeLabel: string
): GameNotification {
  return {
    id: uid('notif'),
    timestamp: nowMs,
    gameTimeLabel,
    read: false,
    ...params,
  };
}

export function generateBusinessApplicants(
  livingNpcs: LivingNPC[],
  excludeNpcIds: string[] = [],
  count = 5
): BusinessApplicant[] {
  const roles: BusinessStaffRole[] = ['Cashier', 'Driver', 'Security', 'Manager'];
  const pool = livingNpcs
    .filter((n) => !excludeNpcIds.includes(n.id) && n.group === 'city')
    .sort(() => Math.random() - 0.5)
    .slice(0, count);

  return pool.map((npc, idx) => {
    const preferredRole: BusinessStaffRole =
      npc.occupation.toLowerCase().includes('driver')
        ? 'Driver'
        : npc.occupation.toLowerCase().includes('manager') || npc.wealthTier === 'wealthy'
          ? 'Manager'
          : npc.personality === 'Charismatic' || npc.personality === 'Streetwise'
            ? roles[idx % 4]
            : roles[(idx + 1) % 4];

    const starRating = Math.min(
      5,
      Math.max(1, (npc.wealthTier === 'wealthy' ? 4 : npc.wealthTier === 'middle' ? 3 : 2) + (idx % 2))
    );
    const skillLevel = Math.min(10, Math.max(2, starRating * 2 - (idx % 2)));
    const workEthic = clamp(
      52 + starRating * 8 + (npc.personality === 'Ambitious' || npc.personality === 'Frugal' ? 12 : 0) - (idx % 3) * 5,
      35,
      98
    );
    const loyalty = clamp(
      50 + (npc.personality === 'Loyal' || npc.personality === 'Kind' ? 25 : 0) + starRating * 5 - (npc.personality === 'Scheming' ? 18 : 0),
      25,
      96
    );
    const honesty = clamp(
      npc.personality === 'Scheming' ? 32 + (idx % 3) * 10 : 68 + starRating * 5,
      25,
      99
    );
    const baseRoleRate =
      preferredRole === 'Manager' ? 28 : preferredRole === 'Security' ? 18 : preferredRole === 'Driver' ? 16 : 13;
    const requestedWageGhs = baseRoleRate + starRating * 3;

    const interviewNote =
      honesty < 50
        ? `Sharp talker, but references hinted at past register discrepancies (Honesty ${honesty}%).`
        : workEthic >= 80
          ? `Outstanding track record in ${getNeighborhood(npc.homeNeighborhoodId).name}; eager to grow sales.`
          : `Dependable worker open to negotiating GH₵ ${Math.max(10, requestedWageGhs - 3)}/hr if hired today.`;

    return {
      id: `app_${npc.id}_${Math.floor(Math.random() * 10000)}`,
      npcId: npc.id,
      name: npc.name,
      gender: npc.gender,
      occupation: npc.occupation,
      preferredRole,
      skillLevel,
      starRating,
      workEthic,
      loyalty,
      honesty,
      requestedWageGhs,
      interviewed: false,
      interviewNote,
    };
  });
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function buildStarterContacts(background: BackgroundType): NPCContact[] {
  if (background === 'dada_ba') {
    return [
      {
        id: 'npc_dad',
        name: 'Mr. Kwabena Mensah',
        relation: 'Father',
        group: 'family',
        neighborhoodId: 'east_legon',
        occupation: 'Executive Director, Ridge Holdings',
        phoneNumber: '024 410 8821',
        affection: 82,
        wealthTier: 'wealthy',
        lastContactGameMinutes: 480,
      },
      {
        id: 'npc_mum',
        name: 'Mrs. Akosua Mensah',
        relation: 'Mother',
        group: 'family',
        neighborhoodId: 'east_legon',
        occupation: 'Boutique Importer, Airport',
        phoneNumber: '024 410 8822',
        affection: 90,
        wealthTier: 'wealthy',
        lastContactGameMinutes: 480,
      },
      {
        id: 'npc_conn1',
        name: 'Nii Armah',
        relation: 'Connection',
        group: 'friends',
        neighborhoodId: 'cantonments',
        occupation: 'Venture Partner',
        phoneNumber: '055 901 3340',
        affection: 72,
        wealthTier: 'wealthy',
        lastContactGameMinutes: 480,
      },
      {
        id: 'npc_friend1',
        name: 'Efya Boateng',
        relation: 'Friend',
        group: 'friends',
        neighborhoodId: 'labone',
        occupation: 'Creative Director',
        phoneNumber: '020 778 4112',
        affection: 78,
        wealthTier: 'wealthy',
        lastContactGameMinutes: 480,
      },
    ];
  }

  if (background === 'middle_class') {
    return [
      {
        id: 'npc_mum',
        name: 'Madam Beatrice Osei',
        relation: 'Mother',
        group: 'family',
        neighborhoodId: 'adenta',
        occupation: 'Headmistress',
        phoneNumber: '024 612 9044',
        affection: 88,
        wealthTier: 'middle',
        lastContactGameMinutes: 480,
      },
      {
        id: 'npc_sib',
        name: 'Kojo Osei',
        relation: 'Sibling',
        group: 'family',
        neighborhoodId: 'spintex',
        occupation: 'IT Support Officer',
        phoneNumber: '054 331 7621',
        affection: 80,
        wealthTier: 'middle',
        lastContactGameMinutes: 480,
      },
      {
        id: 'npc_friend1',
        name: 'Abena Darko',
        relation: 'Friend',
        group: 'friends',
        neighborhoodId: 'dansoman',
        occupation: 'Pharmacist Intern',
        phoneNumber: '027 554 1190',
        affection: 76,
        wealthTier: 'middle',
        lastContactGameMinutes: 480,
      },
      {
        id: 'npc_mentor',
        name: 'Uncle Yaw',
        relation: 'Mentor',
        group: 'friends',
        neighborhoodId: 'dzorwulu',
        occupation: 'Branch Manager',
        phoneNumber: '024 889 1205',
        affection: 65,
        wealthTier: 'wealthy',
        lastContactGameMinutes: 480,
      },
    ];
  }

  // ohiani_ba
  return [
    {
      id: 'npc_mum',
      name: 'Maame Serwaa',
      relation: 'Mother',
      group: 'family',
      neighborhoodId: 'chorkor',
      occupation: 'Smoked Fish Trader',
      phoneNumber: '024 291 5402',
      affection: 92,
      wealthTier: 'high_density',
      lastContactGameMinutes: 480,
    },
    {
      id: 'npc_sib',
      name: 'Fiifi Appiah',
      relation: 'Sibling',
      group: 'family',
      neighborhoodId: 'madina',
      occupation: 'Apprentice Mechanic',
      phoneNumber: '055 449 8871',
      affection: 84,
      wealthTier: 'high_density',
      lastContactGameMinutes: 480,
    },
    {
      id: 'npc_friend1',
      name: 'Yaw "Trotro" Kofi',
      relation: 'Friend',
      group: 'friends',
      neighborhoodId: 'circle',
      occupation: 'Phone & Accessory Hustler',
      phoneNumber: '054 712 0083',
      affection: 80,
      wealthTier: 'high_density',
      lastContactGameMinutes: 480,
    },
    {
      id: 'npc_conn1',
      name: 'Sister Mercy',
      relation: 'Mentor',
      group: 'friends',
      neighborhoodId: 'kaneshie',
      occupation: 'Wholesale Provision Vendor',
      phoneNumber: '020 318 9945',
      affection: 70,
      wealthTier: 'middle',
      lastContactGameMinutes: 480,
    },
  ];
}

export function createInitialGameState(profile: CharacterProfile): GameState {
  const now = Date.now();
  const startGameMinutes = 8 * 60; // Day 1, 08:00 AM Accra time
  const startTime = formatGameTime(startGameMinutes);

  const bg = profile.background;
  const startingNeighborhoodId = profile.startingNeighborhoodId;

  const isDada = bg === 'dada_ba';
  const isMid = bg === 'middle_class';

  const cash = isDada ? 800 : isMid ? 300 : 45;
  const momo = isDada ? 2500 : isMid ? 650 : 85;
  const bank = isDada ? 12000 : isMid ? 2200 : 0;

  const propertyId = isDada
    ? 'east_legon_mansion'
    : isMid
      ? 'spintex_2bed'
      : startingNeighborhoodId === 'chorkor'
        ? 'chorkor_single'
        : 'madina_single';
  const prop = PROPERTY_CATALOG.find((p) => p.id === propertyId) || PROPERTY_CATALOG[0];

  const starterTransactions: MoMoTransaction[] = [
    {
      id: uid('tx'),
      type: isDada ? 'allowance' : 'receive',
      direction: 'in',
      amount: momo,
      fee: 0,
      counterParty: isDada ? 'Family Trust (Daddy)' : isMid ? 'Opening Balance' : 'Pocket Savings',
      note: isDada
        ? 'Monthly East Legon upkeep allowance'
        : isMid
          ? 'Starter MoMo balance'
          : 'Hard-earned hustle savings',
      timestamp: now,
      gameTimeLabel: startTime.dayTimeLabel,
      method: 'momo',
    },
  ];

  const contacts = buildStarterContacts(bg);
  const livingNpcs = generateAccraPopulation(contacts, startGameMinutes);
  const socialPosts = generateStarterSocialPosts(livingNpcs, startTime.dayTimeLabel);
  const startHood = getNeighborhood(startingNeighborhoodId);

  const welcomeMessage =
    bg === 'dada_ba'
      ? `Akwaaba ${profile.firstName}! Daddy sent GH₵ 2,500 to your MoMo for upkeep. The Corolla is fueled in East Legon — try not to spend everything in Labone tonight.`
      : bg === 'middle_class'
        ? `Morning ${profile.firstName}! Hope the ${startHood.name} place is settling well. Remember ECG prepaid and weekly rent come up fast in Accra.`
        : `${profile.firstName}, keep your head up! Accra rewards people who move smart. Start with a small hustle or shop shift around ${startHood.name} and watch your hunger.`;

  return {
    initialized: true,
    profile: {
      ...profile,
      reputation: isDada ? 65 : isMid ? 45 : 30,
      followers: isDada ? 420 : isMid ? 110 : 28,
      skills: {
        streetSmarts: profile.traits.includes('Streetwise') || bg === 'ohiani_ba' ? 4 : 2,
        businessAcumen: profile.traits.includes('Ambitious') || isDada ? 3 : 2,
        techLiteracy: profile.traits.includes('Book Smart') ? 4 : 2,
        charisma: profile.traits.includes('Charismatic') ? 4 : 2,
        stamina: profile.traits.includes('Resilient') || bg === 'ohiani_ba' ? 4 : 2,
        driving: isDada ? 3 : 1,
      },
    },
    needs: {
      health: 92,
      energy: 88,
      hunger: 80,
      hygiene: 88,
      mentalWellbeing: isDada ? 86 : isMid ? 78 : 68,
      fitness: 72,
    },
    finance: {
      cash,
      momo,
      bank,
      savings: isDada ? 5000 : isMid ? 500 : 0,
      savingsAprPercent: 14,
      investments: [],
      loans: [],
      airtimeGhs: isDada ? 120 : isMid ? 35 : 8,
      dataMb: isDada ? 12000 : isMid ? 2500 : 350,
      creditScore: isDada ? 720 : isMid ? 620 : 510,
      nextAllowanceGameMinutes: isDada ? startGameMinutes + 720 : null, // Every 12 game hours
      ecgPrepaidUnits: isDada ? 280 : isMid ? 95 : 22,
      waterBillDueGhs: isDada ? 0 : isMid ? 45 : 25,
      transactions: starterTransactions,
    },
    currentNeighborhoodId: startingNeighborhoodId,
    residence: {
      propertyId: prop.id,
      owned: false,
      weeklyRentGhs: isDada ? 0 : prop.weeklyRentGhs,
      rentNextDueGameMinutes: isDada ? null : startGameMinutes + 720,
      isFamilyHome: isDada,
    },
    ownedProperties: [],
    ownedFurnitureIds: [],
    propertyLeases: [],
    vehicles: isDada
      ? [
          {
            id: uid('veh'),
            optionId: 'toyota_corolla_2019',
            name: 'Toyota Corolla 2022 (New)',
            category: 'car',
            vehicleGroup: 'everyday',
            conditionLabel: 'New Showroom',
            fuelPercent: 85,
            conditionPercent: 95,
            insured: true,
            assignedDriverNpcId: null,
            assignedDriverName: null,
            driverHourlyWageGhs: 0,
            commercialHourlyGrossGhs: 480,
            cycleProgressGameMinutes: 0,
            lastCyclePayoutGhs: 0,
            totalFleetEarnedGhs: 0,
          },
        ]
      : [],
    activeVehicleId: null, // assigned below if dada_ba
    generatorOwned: isDada,
    generatorFuelPercent: isDada ? 80 : 0,
    bodyguard: null,
    hangoutCooldowns: {},
    footballBets: [],
    lastPlayerRankTitle: 'Street Hustler',
    education: {
      enrolledProgramId: null,
      hostelActive: false,
      hostelNextDueGameMinutes: null,
      lecturesCompleted: 0,
      completedDegrees: isDada ? ['basic', 'shs'] : isMid ? ['basic'] : [],
      graduatedPrograms: isDada ? ['edu_basic', 'edu_shs'] : isMid ? ['edu_basic'] : [],
    },
    career: null,
    currentJobId: null,
    hustleCooldowns: {},
    businesses: [],
    industries: [],
    corporateStakes: [],
    contacts,
    livingNpcs,
    spouseNpcId: null,
    children: [],
    socialPosts,
    lastNpcBatchGameMinutes: startGameMinutes,
    lastNpcOutreachGameMinutes: startGameMinutes,
    lastWorldGistGameMinutes: startGameMinutes,
    lastWorldEventGameMinutes: startGameMinutes,
    activeWorldEvents: [],
    messages: [
      {
        id: uid('msg'),
        senderId: contacts[0].id,
        senderName: contacts[0].name,
        senderRole: contacts[0].relation,
        category: contacts[0].group === 'family' ? 'family' : 'chat',
        text: welcomeMessage,
        timestamp: now,
        gameTimeLabel: startTime.dayTimeLabel,
        read: false,
        replies: [
          { label: 'Thank you, I am on it!', effect: 'positive' },
          { label: 'Any small MoMo support?', effect: 'ask_help' },
        ],
      },
    ],
    gistPosts: [
      {
        id: uid('gist'),
        headline: 'Morning Rush Builds Across Spintex & Circle Interchange',
        body: 'Commuters heading from Madina, Kasoa, and Spintex into central Accra are advised to leave early or hop on Okada as morning gridlock peaks.',
        category: 'Traffic',
        neighborhoodName: 'Circle',
        gameTimeLabel: startTime.dayTimeLabel,
        likes: 42,
        likedByPlayer: false,
      },
      {
        id: uid('gist'),
        headline: 'Bank of Ghana 91-Day T-Bill Rates Hold Strong at 24%',
        body: 'Retail savers using mobile banking apps are locking in treasury yields ahead of utility tariff adjustments.',
        category: 'Economy',
        neighborhoodName: 'Ridge',
        gameTimeLabel: startTime.dayTimeLabel,
        likes: 29,
        likedByPlayer: false,
      },
      {
        id: uid('gist'),
        headline: 'Weekend Waakye & Tilapia Spot Rankings Heat Up in Labone',
        body: 'Food lovers are debating whether Nima waakye or Labone grilled tilapia takes the crown this week.',
        category: 'Lifestyle',
        neighborhoodName: 'Labone',
        gameTimeLabel: startTime.dayTimeLabel,
        likes: 64,
        likedByPlayer: false,
      },
    ],
    ownedBoutiqueIds: [],
    government: ensureGovernmentInitialized(
      {
        ghanaCardIssued: isDada || isMid,
        ghanaCardNumber:
          isDada || isMid ? `GHA-${Math.floor(100000000 + Math.random() * 899999999)}-1` : null,
        passportIssued: isDada,
        passportNumber: isDada ? `G${Math.floor(1000000 + Math.random() * 8999999)}` : null,
        nhisActive: isDada,
        nhisExpiresGameMinutes: isDada ? startGameMinutes + 4320 : null,
        graTinIssued: isDada,
        graTinNumber: isDada ? `P00${Math.floor(10000000 + Math.random() * 89999999)}` : null,
        businessRegIssued: false,
        businessRegNumber: null,
        driversLicense: isDada,
        taxBalanceDueGhs: 0,
        lastTaxAssessedGameMinutes: startGameMinutes,
        electedOffice: null,
        electionCampaignProgress: 0,
      },
      startGameMinutes,
      startTime.dayTimeLabel
    ),
    police: {
      fines: [],
      reports: [],
      cleanRecord: true,
    },
    activeTravel: null,
    activeActivity: null,
    notifications: [
      {
        id: uid('notif'),
        type: 'city',
        title: `Akwaaba to Accra, ${profile.firstName}!`,
        body: `Your Life Hub is live in ${startHood.name}. Tap the top-right Phone icon anytime for Business, Industries, Hustles & Messages.`,
        timestamp: now,
        gameTimeLabel: startTime.dayTimeLabel,
        read: false,
        targetSection: 'home',
      },
    ],
    lowHealthWarned: false,
    lowHungerWarned: false,
    lifeLogs: [
      {
        id: uid('log'),
        text: `Started your Accra journey in ${startHood.name} (${bg === 'dada_ba' ? 'Dada Ba' : bg === 'middle_class' ? 'Middle-Class' : 'Ohiani Ba'}).`,
        gameTimeLabel: startTime.dayTimeLabel,
        category: 'city',
      },
    ],
    createdAtMs: now,
    lastTickAtMs: now,
    gameTimeMinutes: startGameMinutes,
    speedMultiplier: 1,
    soundEnabled: true,
    uiTheme: 'light',
    callLogs: [],
    phoneWallpaper: 'accra_skyline',
    offlineSummary: null,
  };
}

export function initializeVehicleId(state: GameState): GameState {
  if (state.vehicles.length > 0 && !state.activeVehicleId) {
    return { ...state, activeVehicleId: state.vehicles[0].id };
  }
  return state;
}

/**
 * Advances the entire world state continuously in real-time using Date.now() deltas.
 * Handles both live 1s ticks and offline catch-up when returning after closing the app.
 */
export function advanceWorldState(prev: GameState, nowMs: number): GameState {
  if (!prev.initialized) return prev;
  const rawDeltaMs = Math.max(0, nowMs - prev.lastTickAtMs);
  if (rawDeltaMs < 200) return prev;

  // Cap offline catch-up at 7 real days to prevent absurd overflow while still richly rewarding returns
  const clampedDeltaMs = Math.min(rawDeltaMs, 7 * 24 * 60 * 60 * 1000);
  const baseDeltaGameMinutes = (clampedDeltaMs / 1000) * GAME_MINUTES_PER_REAL_SECOND;
  const deltaGameMinutes = baseDeltaGameMinutes * prev.speedMultiplier;
  const payoutSpeed = prev.speedMultiplier < 1 ? 1 : prev.speedMultiplier;
  const payoutDeltaGameMinutes = baseDeltaGameMinutes * payoutSpeed;

  if (deltaGameMinutes <= 0) {
    return { ...prev, lastTickAtMs: nowMs };
  }

  const newGameMinutes = prev.gameTimeMinutes + deltaGameMinutes;
  const deltaHours = deltaGameMinutes / 60;
  const currentClock = formatGameTime(newGameMinutes);

  let nextFinance = {
    ...prev.finance,
    transactions: [...prev.finance.transactions],
    investments: prev.finance.investments.map((inv) => ({ ...inv })),
    loans: prev.finance.loans.map((l) => ({ ...l })),
  };
  let nextNeeds = { ...prev.needs };
  let nextProfile = { ...prev.profile, skills: { ...prev.profile.skills } };
  let nextResidence = { ...prev.residence };
  let nextMessages = [...prev.messages];
  let nextLogs = [...prev.lifeLogs];
  let nextPolice = { ...prev.police, fines: [...prev.police.fines], reports: [...(prev.police.reports || [])] };
  let nextGov = { ...prev.government };
  let nextNeighborhoodId = prev.currentNeighborhoodId;
  let nextActiveTravel = prev.activeTravel;
  let nextActiveActivity = prev.activeActivity;
  let nextEducation = { ...prev.education };
  let nextCareer = prev.career ? { ...prev.career } : null;
  let nextBusinesses = (prev.businesses || []).map((b) => ({
    ...b,
    branches: [...(b.branches || [b.neighborhoodId])],
    employees: [...(b.employees || [])],
  }));
  let nextIndustries = (prev.industries || []).map((ind) => ({
    ...ind,
    purchasedRequirementIds: [...(ind.purchasedRequirementIds || [])],
    consumableCyclesLeft: { ...(ind.consumableCyclesLeft || {}) },
  }));
  let nextCorporateStakes = (prev.corporateStakes || []).map((st) => ({ ...st }));
  let nextVehicles = (prev.vehicles || []).map((v) => ({ ...v }));
  let nextLeases = (prev.propertyLeases || []).map((l) => ({ ...l }));
  let nextGistPosts = [...prev.gistPosts];
  let nextSocialPosts = [...(prev.socialPosts || [])];
  let nextChildren = (prev.children || []).map((ch) => ({ ...ch }));
  let nextNotifications = [...(prev.notifications || [])];
  let nextGeneratorOwned = prev.generatorOwned ?? false;
  let nextGeneratorFuel = prev.generatorFuelPercent ?? 0;
  let nextBodyguard = prev.bodyguard ? { ...prev.bodyguard } : null;
  let nextFootballBets = [...(prev.footballBets || [])];
  let lowHealthWarned = prev.lowHealthWarned ?? false;
  let lowHungerWarned = prev.lowHungerWarned ?? false;
  let nextWorldEvents = (prev.activeWorldEvents || []).filter(
    (ev) => ev.expiresAtGameMinutes > newGameMinutes
  );

  // ECG Prepaid consumption + Dumsor / Generator backup logic
  const hadPrepaid = nextFinance.ecgPrepaidUnits > 0;
  const ecgDrain = deltaHours * (0.4 + nextBusinesses.length * 0.95 + nextIndustries.length * 1.9);
  nextFinance.ecgPrepaidUnits = Math.max(0, Math.round((nextFinance.ecgPrepaidUnits - ecgDrain) * 100) / 100);
  if (hadPrepaid && nextFinance.ecgPrepaidUnits <= 0) {
    nextNotifications.unshift(
      createNotification(
        {
          type: 'warning',
          title: 'ECG Prepaid Finished!',
          body: 'Top up ECG prepaid in MoMo or run a Standby Generator to avoid 50% slower shops.',
          targetSection: 'momo',
        },
        nowMs,
        currentClock.dayTimeLabel
      )
    );
  }
  const dumsorEventActive = nextWorldEvents.some((e) => e.type === 'power_outage');
  const powerOut = nextFinance.ecgPrepaidUnits <= 0 || dumsorEventActive;
  let powerOutputMultiplier = 1.0;
  if (powerOut) {
    if (nextGeneratorOwned && nextGeneratorFuel > 0) {
      const genDrain = deltaHours * (1.8 + nextBusinesses.length * 0.4 + nextIndustries.length * 0.7);
      const prevFuel = nextGeneratorFuel;
      nextGeneratorFuel = Math.max(0, Math.round((nextGeneratorFuel - genDrain) * 100) / 100);
      powerOutputMultiplier = 1.0;
      if (prevFuel > 0 && nextGeneratorFuel <= 0) {
        nextNotifications.unshift(
          createNotification(
            {
              type: 'warning',
              title: 'Generator Diesel Empty!',
              body: 'Buy diesel in MoMo -> Bills & Power to keep shops running at 100%.',
              targetSection: 'momo',
            },
            nowMs,
            currentClock.dayTimeLabel
          )
        );
      }
    } else {
      powerOutputMultiplier = 0.5;
    }
  }

  let offlineBusinessEarned = 0;
  let offlineFleetAndRentEarned = 0;
  let offlineInterestEarned = 0;
  let offlineRentOrLoanPaid = 0;

  // Furniture comfort & status bonuses for current home
  const furnitureComfort = (prev.ownedFurnitureIds || []).reduce((acc, fid) => {
    const f = FURNITURE_CATALOG.find((x) => x.id === fid);
    return acc + (f?.comfortBonus || 0);
  }, 0);
  const propDef = PROPERTY_CATALOG.find((p) => p.id === nextResidence.propertyId);
  const sleepMultiplier = (propDef?.energyRegenBonus || 1) + furnitureComfort * 0.008;

  // 1. Needs decay / sleep recovery
  const isSleeping = prev.activeActivity?.type === 'sleep' && nowMs < prev.activeActivity.endsAtMs;
  const hungerDecay = deltaHours * (isSleeping ? 1.1 : 2.3);
  const energyDelta = isSleeping ? deltaHours * 18 * sleepMultiplier : -deltaHours * 1.9;
  const hygieneDecay = deltaHours * (isSleeping ? 0.5 : 1.4);
  const fitnessDecay = deltaHours * 0.45;

  nextNeeds.hunger = clamp(nextNeeds.hunger - hungerDecay);
  nextNeeds.energy = clamp(nextNeeds.energy + energyDelta);
  nextNeeds.hygiene = clamp(nextNeeds.hygiene - hygieneDecay);
  nextNeeds.fitness = clamp(nextNeeds.fitness - fitnessDecay);

  // Mental wellbeing responds gently to debt pressure, extreme low needs, and active festivals
  const festivalActive = nextWorldEvents.some((e) => e.type === 'festival');
  const totalDebt = nextFinance.loans.reduce((sum, l) => sum + l.remaining, 0);
  let mentalDrift = festivalActive ? deltaHours * 0.8 : 0;
  if (nextNeeds.hunger < 18 || nextNeeds.hygiene < 18) mentalDrift -= deltaHours * 1.6;
  if (totalDebt > 5000 && nextFinance.bank + nextFinance.momo < 200) mentalDrift -= deltaHours * 0.9;
  if (isSleeping) mentalDrift += deltaHours * 2.5;
  nextNeeds.mentalWellbeing = clamp(nextNeeds.mentalWellbeing + mentalDrift);

  // Health degrades if starving or exhausted for extended time
  if (nextNeeds.hunger < 8 || nextNeeds.energy < 5) {
    nextNeeds.health = clamp(nextNeeds.health - deltaHours * 1.5);
  } else if (nextNeeds.hunger > 60 && nextNeeds.energy > 60 && nextNeeds.health < 85) {
    nextNeeds.health = clamp(nextNeeds.health + deltaHours * 0.35);
  }

  // Health & Hunger threshold warnings
  if (nextNeeds.health < 30 && !lowHealthWarned) {
    lowHealthWarned = true;
    nextNotifications.unshift(
      createNotification(
        {
          type: 'warning',
          title: 'Low Health Warning',
          body: `Health dropped to ${Math.round(nextNeeds.health)}%. Open Food & Health in your Phone to visit a clinic or pharmacy.`,
          targetSection: 'food',
        },
        nowMs,
        currentClock.dayTimeLabel
      )
    );
  } else if (nextNeeds.health >= 45) {
    lowHealthWarned = false;
  }

  if (nextNeeds.hunger < 25 && !lowHungerWarned) {
    lowHungerWarned = true;
    nextNotifications.unshift(
      createNotification(
        {
          type: 'warning',
          title: 'Hunger Alert',
          body: `Hunger is at ${Math.round(nextNeeds.hunger)}%. Grab waakye, kenkey, or jollof before losing health.`,
          targetSection: 'food',
        },
        nowMs,
        currentClock.dayTimeLabel
      )
    );
  } else if (nextNeeds.hunger >= 45) {
    lowHungerWarned = false;
  }

  // 2. Complete Active Travel if arrived
  if (nextActiveTravel && nowMs >= nextActiveTravel.arrivalAtMs) {
    const dest = getNeighborhood(nextActiveTravel.toId);
    nextNeighborhoodId = nextActiveTravel.toId;
    nextNeeds.energy = clamp(nextNeeds.energy + nextActiveTravel.energyDelta);
    nextNeeds.hygiene = clamp(nextNeeds.hygiene + nextActiveTravel.hygieneDelta);
    nextNeeds.mentalWellbeing = clamp(nextNeeds.mentalWellbeing + nextActiveTravel.mentalDelta);

    // Deduct fuel if private vehicle
    if (nextActiveTravel.mode === 'private_vehicle' && prev.activeVehicleId) {
      nextVehicles = nextVehicles.map((v) => {
        if (v.id === prev.activeVehicleId && v.category !== 'bicycle') {
          return {
            ...v,
            fuelPercent: clamp(v.fuelPercent - 8, 0, 100),
            conditionPercent: clamp(v.conditionPercent - 0.5, 5, 100),
          };
        }
        return v;
      });

      // Occasional Ghana Police checkpoint if driving without license or uninsured
      const activeVeh = nextVehicles.find((v) => v.id === prev.activeVehicleId);
      if ((!nextGov.driversLicense || (activeVeh && activeVeh.category !== 'bicycle' && !activeVeh.insured)) && Math.random() < 0.25) {
        const fineReason = !nextGov.driversLicense
          ? 'Driving without valid DVLA Driver’s License'
          : 'Driving uninsured vehicle on Accra highway';
        const fineAmount = !nextGov.driversLicense ? 240 : 180;
        nextPolice.fines.unshift({
          id: uid('fine'),
          reason: fineReason,
          amountGhs: fineAmount,
          neighborhoodName: dest.name,
          issuedGameTime: currentClock.dayTimeLabel,
          paid: false,
        });
        nextPolice.cleanRecord = false;
        nextLogs.unshift({
          id: uid('log'),
          text: `Police checkpoint in ${dest.name}: Issued GH₵ ${fineAmount} fine (${fineReason}).`,
          gameTimeLabel: currentClock.dayTimeLabel,
          category: 'city',
        });
        nextNotifications.unshift(
          createNotification(
            {
              type: 'warning',
              title: `Police Checkpoint Fine (GH₵ ${fineAmount})`,
              body: `${dest.name}: ${fineReason}. Settle it in Police.`,
              targetSection: 'police',
            },
            nowMs,
            currentClock.dayTimeLabel
          )
        );
      }
    }

    nextLogs.unshift({
      id: uid('log'),
      text: `Arrived in ${dest.name} via ${nextActiveTravel.mode.replace('_', ' ')}.`,
      gameTimeLabel: currentClock.dayTimeLabel,
      category: 'travel',
    });
    nextNotifications.unshift(
      createNotification(
        {
          type: 'travel',
          title: `Arrived in ${dest.name}`,
          body: `Your trip via ${nextActiveTravel.mode.replace('_', ' ')} is complete.`,
          targetSection: 'map',
        },
        nowMs,
        currentClock.dayTimeLabel
      )
    );
    nextActiveTravel = null;
  }

  // 3. Complete Active Activity (Shift, Sleep, Eat, Gym, Hospital, Lecture, Exam, Campaign)
  if (nextActiveActivity && nowMs >= nextActiveActivity.endsAtMs) {
    if (nextActiveActivity.type === 'work_shift' && nextActiveActivity.rewardGhs) {
      const pay = nextActiveActivity.rewardGhs;
      nextFinance.momo = Math.round((nextFinance.momo + pay) * 100) / 100;
      nextFinance.transactions.unshift({
        id: uid('tx'),
        type: 'salary',
        direction: 'in',
        amount: pay,
        fee: 0,
        counterParty: 'Employer Payroll',
        note: `Completed shift: ${nextActiveActivity.label}`,
        timestamp: nowMs,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'momo',
      });

      if (nextActiveActivity.careerTrackId && nextCareer && nextCareer.trackId === nextActiveActivity.careerTrackId) {
        const track = CAREER_TRACKS.find((t) => t.id === nextCareer!.trackId);
        nextCareer.shiftsCompleted += 1;
        nextCareer.performance = clamp(nextCareer.performance + 8, 10, 100);
        if (track && Math.random() < 0.55) {
          nextProfile.skills[track.primarySkill] = Math.min(10, nextProfile.skills[track.primarySkill] + 1);
        }
      }

      nextLogs.unshift({
        id: uid('log'),
        text: `Shift complete (${nextActiveActivity.label}): Earned ${formatGhs(pay)} to MoMo.`,
        gameTimeLabel: currentClock.dayTimeLabel,
        category: 'work',
      });
      nextNotifications.unshift(
        createNotification(
          {
            type: 'action',
            title: `Shift Complete (+${formatGhs(pay)})`,
            body: `Finished ${nextActiveActivity.label}. Wages deposited into MoMo.`,
            targetSection: 'jobs',
          },
          nowMs,
          currentClock.dayTimeLabel
        )
      );
    } else if (nextActiveActivity.type === 'eat' && nextActiveActivity.payloadId) {
      const foodId = nextActiveActivity.payloadId;
      const food = FOOD_CATALOG.find((f) => f.id === foodId);
      if (food) {
        nextNeeds.hunger = clamp(nextNeeds.hunger + food.hungerGain);
        nextNeeds.energy = clamp(nextNeeds.energy + food.energyGain);
        nextNeeds.health = clamp(nextNeeds.health + food.healthDelta);
        nextNeeds.fitness = clamp(nextNeeds.fitness + food.fitnessDelta);
        nextNeeds.mentalWellbeing = clamp(nextNeeds.mentalWellbeing + food.mentalDelta);
        nextLogs.unshift({
          id: uid('log'),
          text: `Finished eating ${food.name}.`,
          gameTimeLabel: currentClock.dayTimeLabel,
          category: 'health',
        });
        nextNotifications.unshift(
          createNotification(
            {
              type: 'action',
              title: 'Meal Finished',
              body: `Enjoyed ${food.name} (+${food.hungerGain} Hunger).`,
              targetSection: 'home',
            },
            nowMs,
            currentClock.dayTimeLabel
          )
        );
      }
    } else if (nextActiveActivity.type === 'gym' && nextActiveActivity.payloadId) {
      const gymId = nextActiveActivity.payloadId;
      const gym = GYM_CATALOG.find((g) => g.id === gymId);
      if (gym) {
        nextNeeds.fitness = clamp(nextNeeds.fitness + gym.fitnessGain);
        nextNeeds.mentalWellbeing = clamp(nextNeeds.mentalWellbeing + gym.mentalGain);
        nextNeeds.health = clamp(nextNeeds.health + gym.healthGain);
        nextNeeds.hygiene = clamp(nextNeeds.hygiene - gym.hygieneCost);
        if (Math.random() < 0.35) {
          nextProfile.skills.stamina = Math.min(10, nextProfile.skills.stamina + 1);
        }
        nextLogs.unshift({
          id: uid('log'),
          text: `Completed ${gym.name} (+${gym.fitnessGain} Fitness).`,
          gameTimeLabel: currentClock.dayTimeLabel,
          category: 'health',
        });
        nextNotifications.unshift(
          createNotification(
            {
              type: 'action',
              title: 'Workout Complete',
              body: `${gym.name}: +${gym.fitnessGain} Fitness, +${gym.mentalGain} Mental Wellbeing.`,
              targetSection: 'home',
            },
            nowMs,
            currentClock.dayTimeLabel
          )
        );
      }
    } else if (nextActiveActivity.type === 'hospital' && nextActiveActivity.payloadId) {
      const svcId = nextActiveActivity.payloadId;
      const svc = HOSPITAL_CATALOG.find((h) => h.id === svcId);
      if (svc) {
        nextNeeds.health = clamp(nextNeeds.health + svc.healthGain);
        nextNeeds.mentalWellbeing = clamp(nextNeeds.mentalWellbeing + svc.mentalGain);
        nextNeeds.energy = clamp(nextNeeds.energy + svc.energyGain);
        nextLogs.unshift({
          id: uid('log'),
          text: `Completed hospital care: ${svc.name}.`,
          gameTimeLabel: currentClock.dayTimeLabel,
          category: 'health',
        });
        nextNotifications.unshift(
          createNotification(
            {
              type: 'action',
              title: 'Hospital Care Finished',
              body: `${svc.name}: +${svc.healthGain} Health restored.`,
              targetSection: 'home',
            },
            nowMs,
            currentClock.dayTimeLabel
          )
        );
      }
    } else if (nextActiveActivity.type === 'lecture' && nextActiveActivity.educationProgramId) {
      const eduProgId = nextActiveActivity.educationProgramId;
      const prog = EDUCATION_PROGRAMS.find((p) => p.id === eduProgId);
      if (prog && nextEducation.enrolledProgramId === prog.id) {
        nextEducation.lecturesCompleted = Math.min(
          prog.lecturesRequired,
          nextEducation.lecturesCompleted + 1
        );
        nextProfile.skills[prog.skillGainKey] = Math.min(10, nextProfile.skills[prog.skillGainKey] + 1);
        nextLogs.unshift({
          id: uid('log'),
          text: `Attended lecture at ${prog.institution} (${nextEducation.lecturesCompleted}/${prog.lecturesRequired}).`,
          gameTimeLabel: currentClock.dayTimeLabel,
          category: 'work',
        });
        nextNotifications.unshift(
          createNotification(
            {
              type: 'action',
              title: 'Lecture Attended',
              body: `${prog.institution}: ${nextEducation.lecturesCompleted}/${prog.lecturesRequired} lectures done.`,
              targetSection: 'education',
            },
            nowMs,
            currentClock.dayTimeLabel
          )
        );
      }
    } else if (nextActiveActivity.type === 'exam' && nextActiveActivity.educationProgramId) {
      const eduProgId = nextActiveActivity.educationProgramId;
      const prog = EDUCATION_PROGRAMS.find((p) => p.id === eduProgId);
      if (prog) {
        if (!nextEducation.completedDegrees.includes(prog.level)) {
          nextEducation.completedDegrees = [...nextEducation.completedDegrees, prog.level];
        }
        if (!nextEducation.graduatedPrograms.includes(prog.id)) {
          nextEducation.graduatedPrograms = [...nextEducation.graduatedPrograms, prog.id];
        }
        nextEducation.enrolledProgramId = null;
        nextEducation.hostelActive = false;
        nextEducation.hostelNextDueGameMinutes = null;
        nextEducation.lecturesCompleted = 0;
        nextProfile.reputation = Math.min(100, nextProfile.reputation + 6);
        nextProfile.followers = (nextProfile.followers || 0) + 28;
        nextProfile.skills[prog.skillGainKey] = Math.min(10, nextProfile.skills[prog.skillGainKey] + 1);

        nextLogs.unshift({
          id: uid('log'),
          text: `Graduated from ${prog.institution} with ${prog.title}!`,
          gameTimeLabel: currentClock.dayTimeLabel,
          category: 'work',
        });
        nextNotifications.unshift(
          createNotification(
            {
              type: 'action',
              title: `Graduated: ${prog.title}`,
              body: `Awarded certificate from ${prog.institution}.`,
              targetSection: 'profile',
            },
            nowMs,
            currentClock.dayTimeLabel
          )
        );

        if (prog.level === 'university' || prog.level === 'technical') {
          nextGistPosts.unshift({
            id: uid('gist'),
            headline: `${nextProfile.firstName} ${nextProfile.surname} Graduates from ${prog.institution}!`,
            body: `Friends and family celebrated as ${nextProfile.firstName} completed the ${prog.title}, opening executive career doors in Accra.`,
            category: 'Society',
            neighborhoodName: getNeighborhood(prog.neighborhoodId).name,
            gameTimeLabel: currentClock.dayTimeLabel,
            likes: 47,
            likedByPlayer: false,
          });
        }
      }
    } else if (nextActiveActivity.type === 'campaign') {
      nextGov.electionCampaignProgress = Math.min(100, (nextGov.electionCampaignProgress || 0) + 34);
      nextProfile.followers = (nextProfile.followers || 0) + 22;
      nextLogs.unshift({
        id: uid('log'),
        text: `Completed Accra constituency rally (Campaign ${nextGov.electionCampaignProgress}%).`,
        gameTimeLabel: currentClock.dayTimeLabel,
        category: 'city',
      });
      nextNotifications.unshift(
        createNotification(
          {
            type: 'action',
            title: 'Campaign Rally Complete',
            body: `Campaign momentum is now ${nextGov.electionCampaignProgress}%.`,
            targetSection: 'government',
          },
          nowMs,
          currentClock.dayTimeLabel
        )
      );
    } else if (nextActiveActivity.type === 'sleep') {
      nextLogs.unshift({
        id: uid('log'),
        text: 'Woke up rested at your residence.',
        gameTimeLabel: currentClock.dayTimeLabel,
        category: 'health',
      });
      nextNotifications.unshift(
        createNotification(
          {
            type: 'action',
            title: 'Well Rested',
            body: `Woke up with ${Math.round(nextNeeds.energy)}% Energy.`,
            targetSection: 'home',
          },
          nowMs,
          currentClock.dayTimeLabel
        )
      );
    }
    nextActiveActivity = null;
  }

  // 4. Cycle-Based Business Empire Revenue (2–5 min cycles, Role-Specialized Staff & Managers, Workplace Events)
  const worldBusinessMult = nextWorldEvents.reduce(
    (acc, ev) => acc * (ev.type === 'power_outage' ? 1.0 : ev.businessModifier),
    1
  );
  if (nextBusinesses.length > 0 && deltaGameMinutes > 0) {
    nextBusinesses = nextBusinesses.map((biz) => {
      const tpl = BUSINESS_CATALOG.find((t) => t.id === biz.templateId);
      const cycleDuration = biz.cycleDurationGameMinutes || tpl?.cycleDurationGameMinutes || 180;
      const managers = biz.employees.filter((e) => e.role === 'Manager');
      const cashiers = biz.employees.filter((e) => e.role === 'Cashier');
      const drivers = biz.employees.filter((e) => e.role === 'Driver');
      const security = biz.employees.filter((e) => e.role === 'Security');

      const hasManager = managers.length > 0;
      const avgEmpSkill =
        biz.employees.length > 0
          ? biz.employees.reduce((s, e) => s + (e.skillLevel || 5), 0) / biz.employees.length
          : 0;
      const avgEthic =
        biz.employees.length > 0
          ? biz.employees.reduce((s, e) => s + (e.workEthic ?? 70), 0) / biz.employees.length
          : 60;

      const roleBoost =
        1 +
        managers.length * 0.25 +
        cashiers.length * 0.16 +
        drivers.length * 0.12 +
        security.length * 0.08 +
        avgEmpSkill * 0.035 +
        ((avgEthic - 60) / 100) * 0.2;

      const upkeepDiscount = Math.max(0.7, 1 - drivers.length * 0.1);
      const branchFactor = Math.max(1, biz.branches.length);
      const pricingMult = biz.pricingTier === 'premium' ? 1.2 : biz.pricingTier === 'budget' ? 0.88 : 1.0;
      const stockDecayMult = (hasManager ? 0.45 : 1.0) * (biz.pricingTier === 'budget' ? 1.25 : 1.0);

      // Manager automatically handles restocking when stock dips below 45%
      let updatedStock = clamp(biz.stockHealth - deltaHours * 2.0 * stockDecayMult, 5, 100);
      if (hasManager && updatedStock < 45 && nextFinance.momo >= 180) {
        updatedStock = 95;
        nextFinance.momo = Math.round((nextFinance.momo - 180) * 100) / 100;
        nextLogs.unshift({
          id: uid('log'),
          text: `Manager ${managers[0].name} restocked ${biz.name} to 95% (GH₵ 180).`,
          gameTimeLabel: currentClock.dayTimeLabel,
          category: 'work',
        });
      }

      const efficiency =
        updatedStock > 10
          ? 0.58 + (updatedStock / 100) * 0.42
          : hasManager
            ? 0.55
            : 0.22;

      const grossPerHr =
        biz.hourlyGrossGhs *
        branchFactor *
        roleBoost *
        pricingMult *
        efficiency *
        worldBusinessMult *
        powerOutputMultiplier *
        (1 + (biz.level - 1) * 0.25);
      const wagesPerHr = biz.employees.reduce((s, e) => s + e.hourlyWageGhs, 0);
      const premisesRentPerHr = biz.ownsPremises ? 0 : (biz.hourlyPremisesRentGhs || 0) * branchFactor;
      const upkeepPerHr = biz.hourlyUpkeepGhs * branchFactor * upkeepDiscount + wagesPerHr + premisesRentPerHr;

      const netHourly = grossPerHr - upkeepPerHr;

      // Cycle-based accumulation: only credits MoMo once cycle reaches 100% (payouts never slow below 1x)
      let cycleProgress = (biz.cycleProgressGameMinutes || 0) + payoutDeltaGameMinutes * powerOutputMultiplier;
      let cycleEarned = 0;
      let lastCyclePayoutGhs = biz.lastCyclePayoutGhs || 0;
      let updatedLastPayoutMin = biz.lastPayoutGameMinutes;

      if (cycleProgress >= cycleDuration) {
        const completedCycles = Math.floor(cycleProgress / cycleDuration);
        cycleProgress = cycleProgress % cycleDuration;
        const netPerCycle = netHourly * (cycleDuration / 60);
        cycleEarned = Math.round(netPerCycle * completedCycles * 100) / 100;
        if (cycleEarned > 0) {
          nextFinance.momo = Math.round((nextFinance.momo + cycleEarned) * 100) / 100;
          offlineBusinessEarned += cycleEarned;
          lastCyclePayoutGhs = cycleEarned;
          updatedLastPayoutMin = newGameMinutes;

          nextFinance.transactions.unshift({
            id: uid('tx'),
            type: 'business',
            direction: 'in',
            amount: cycleEarned,
            fee: 0,
            counterParty: biz.name,
            note: `Cycle payout (${completedCycles}x ${Math.round(cycleDuration / 60)}m cycle)`,
            timestamp: nowMs,
            gameTimeLabel: currentClock.dayTimeLabel,
            method: 'momo',
          });
          nextNotifications.unshift(
            createNotification(
              {
                type: 'business',
                title: `${biz.name} Payout Ready`,
                body: `Collected ${formatGhs(cycleEarned)} from ${completedCycles} payout cycle(s) into MoMo.`,
                targetSection: 'business',
              },
              nowMs,
              currentClock.dayTimeLabel
            )
          );
        } else if (cycleEarned < 0) {
          nextFinance.momo = Math.max(0, Math.round((nextFinance.momo + cycleEarned) * 100) / 100);
        }
      }

      // Update employee loyalty softly based on wage fairness
      const updatedEmployees = biz.employees.map((emp) => {
        const ratio = emp.hourlyWageGhs / Math.max(1, emp.requestedWageGhs || emp.hourlyWageGhs);
        const loyaltyDrift = ratio >= 1.0 ? deltaHours * 0.3 : -deltaHours * 0.6;
        return {
          ...emp,
          loyalty: clamp((emp.loyalty ?? 70) + loyaltyDrift, 10, 100),
        };
      });

      // Interactive workplace events (raise request, dishonest worker, manager profit surge - reduced frequency)
      const existingEvents = [...(biz.pendingEvents || [])];
      if (updatedEmployees.length > 0 && existingEvents.length < 2 && Math.random() < deltaHours * 0.035) {
        const subject = updatedEmployees[Math.floor(Math.random() * updatedEmployees.length)];
        let newEv: BusinessWorkplaceEvent | null = null;

        if (subject.role === 'Manager' && Math.random() < 0.5) {
          const surge = Math.round((140 + subject.skillLevel * 28) * branchFactor);
          newEv = {
            id: uid('wev'),
            businessId: biz.id,
            businessName: biz.name,
            type: 'manager_boost',
            employeeId: subject.id,
            employeeName: subject.name,
            title: `Manager ${subject.name} Boosted Profits!`,
            description: `${subject.name} negotiated wholesale Makola deals and streamlined staff shifts for an extra ${formatGhs(surge)} profit bonus.`,
            amountGhs: surge,
            createdGameTimeLabel: currentClock.dayTimeLabel,
          };
        } else if ((subject.honesty ?? 75) < 55 || (security.length > 0 && Math.random() < 0.25)) {
          const stolen = Math.round(85 + Math.random() * 140);
          newEv = {
            id: uid('wev'),
            businessId: biz.id,
            businessName: biz.name,
            type: 'dishonest_worker',
            employeeId: subject.id,
            employeeName: subject.name,
            title:
              security.length > 0
                ? `Security Caught Dishonest Staff (${subject.name})`
                : `Cash Discrepancy Flagged (${subject.name})`,
            description: `Audit shows ${subject.name} skimming ${formatGhs(stolen)} from daily sales. Fire & recover cash, or dock pay and warn?`,
            amountGhs: stolen,
            createdGameTimeLabel: currentClock.dayTimeLabel,
          };
        } else {
          const raiseAmt = Math.max(3, Math.round(subject.hourlyWageGhs * 0.2));
          newEv = {
            id: uid('wev'),
            businessId: biz.id,
            businessName: biz.name,
            type: 'raise_request',
            employeeId: subject.id,
            employeeName: subject.name,
            title: `${subject.name} Requests a Pay Raise`,
            description: `Working hard as ${subject.role} (Ethic ${Math.round(subject.workEthic ?? 75)}%). Requests +GH₵ ${raiseAmt}/hr to stay motivated.`,
            amountGhs: raiseAmt,
            createdGameTimeLabel: currentClock.dayTimeLabel,
          };
        }

        if (newEv && !existingEvents.some((e) => e.employeeId === newEv!.employeeId && e.type === newEv!.type)) {
          existingEvents.unshift(newEv);
          nextLogs.unshift({
            id: uid('log'),
            text: `${biz.name}: ${newEv.title}`,
            gameTimeLabel: currentClock.dayTimeLabel,
            category: 'work',
          });
          const staffReplies =
            newEv.type === 'raise_request'
              ? [
                  { label: `Approve +GH₵ ${newEv.amountGhs}/hr`, effect: 'workplace_primary' as const },
                  { label: 'Decline Raise', effect: 'workplace_secondary' as const },
                ]
              : newEv.type === 'dishonest_worker'
                ? [
                    { label: `Fire & Recover ${formatGhs(newEv.amountGhs)}`, effect: 'workplace_primary' as const },
                    { label: 'Dock Pay (-₵3/hr) & Warn', effect: 'workplace_secondary' as const },
                  ]
                : [{ label: `Collect +${formatGhs(newEv.amountGhs)} Bonus`, effect: 'workplace_primary' as const }];

          nextMessages.unshift({
            id: uid('msg'),
            senderId: subject.npcId,
            senderName: subject.name,
            senderRole: `${subject.role} · ${biz.name}`,
            category: 'staff',
            workplaceEventPayload: {
              businessId: biz.id,
              eventId: newEv.id,
              eventType: newEv.type,
            },
            text: `${newEv.title}: ${newEv.description}`,
            timestamp: nowMs,
            gameTimeLabel: currentClock.dayTimeLabel,
            read: false,
            replies: staffReplies,
          });
          nextNotifications.unshift(
            createNotification(
              {
                type: 'staff',
                title: `${biz.name} Staff Alert`,
                body: newEv.title,
                targetSection: 'business',
              },
              nowMs,
              currentClock.dayTimeLabel
            )
          );
        }
      }

      // Ensure applicant pool exists
      const applicants =
        biz.applicants && biz.applicants.length > 0
          ? biz.applicants
          : generateBusinessApplicants(
              prev.livingNpcs,
              updatedEmployees.map((e) => e.npcId),
              5
            );

      return {
        ...biz,
        employees: updatedEmployees,
        applicants,
        pendingEvents: existingEvents.slice(0, 4),
        stockHealth: updatedStock,
        cycleDurationGameMinutes: cycleDuration,
        cycleProgressGameMinutes: Math.round(cycleProgress * 100) / 100,
        lastCyclePayoutGhs,
        totalEarnedGhs: Math.round((biz.totalEarnedGhs + Math.max(0, cycleEarned)) * 100) / 100,
        lastPayoutGameMinutes: updatedLastPayoutMin,
      };
    });
  }

  // 4B. Vehicle Fleet Commercial Income (2-min Cycle-Based Payouts for vehicles with assigned NPC drivers)
  if (nextVehicles.length > 0 && deltaGameMinutes > 0) {
    const FLEET_CYCLE_MINUTES = 120;
    const highestBizLevel = nextBusinesses.reduce((m, b) => Math.max(m, b.level || 1), 0);
    const bizFleetMultiplier = 1 + highestBizLevel * 0.12;

    nextVehicles = nextVehicles.map((v) => {
      if (!v.assignedDriverNpcId || v.category === 'bicycle') return v;
      if (v.fuelPercent < 5 || v.conditionPercent < 10) return v;

      let cycleProg = (v.cycleProgressGameMinutes || 0) + payoutDeltaGameMinutes;
      let lastPayout = v.lastCyclePayoutGhs || 0;
      let earnedThisTick = 0;

      if (cycleProg >= FLEET_CYCLE_MINUTES) {
        const cycles = Math.floor(cycleProg / FLEET_CYCLE_MINUTES);
        cycleProg = cycleProg % FLEET_CYCLE_MINUTES;
        const netPerHr = Math.max(
          8,
          v.commercialHourlyGrossGhs * bizFleetMultiplier - v.driverHourlyWageGhs
        );
        earnedThisTick = Math.round(netPerHr * (FLEET_CYCLE_MINUTES / 60) * cycles * 100) / 100;
        lastPayout = earnedThisTick;
        nextFinance.momo = Math.round((nextFinance.momo + earnedThisTick) * 100) / 100;
        offlineFleetAndRentEarned += earnedThisTick;

        nextFinance.transactions.unshift({
          id: uid('tx'),
          type: 'business',
          direction: 'in',
          amount: earnedThisTick,
          fee: 0,
          counterParty: `${v.name} Fleet`,
          note: `Driver ${v.assignedDriverName} remitted ${cycles}x fleet cycle`,
          timestamp: nowMs,
          gameTimeLabel: currentClock.dayTimeLabel,
          method: 'momo',
        });
        nextNotifications.unshift(
          createNotification(
            {
              type: 'business',
              title: `Fleet Payout: ${v.name}`,
              body: `Driver ${v.assignedDriverName} sent ${formatGhs(earnedThisTick)} to MoMo.`,
              targetSection: 'vehicles',
            },
            nowMs,
            currentClock.dayTimeLabel
          )
        );
      }

      return {
        ...v,
        fuelPercent: clamp(v.fuelPercent - deltaHours * 4.2, 0, 100),
        conditionPercent: clamp(v.conditionPercent - deltaHours * 1.4, 5, 100),
        cycleProgressGameMinutes: Math.round(cycleProg * 100) / 100,
        lastCyclePayoutGhs: lastPayout,
        totalFleetEarnedGhs: Math.round((v.totalFleetEarnedGhs + earnedThisTick) * 100) / 100,
      };
    });
  }

  // 4C. Property Tenant Leases Collection
  if (nextLeases.length > 0) {
    nextLeases = nextLeases.map((lease) => {
      if (newGameMinutes >= lease.nextDueGameMinutes) {
        const cycles = Math.max(1, Math.floor((newGameMinutes - lease.nextDueGameMinutes) / 720) + 1);
        const collected = Math.round(lease.rentPerCycleGhs * cycles * 100) / 100;
        nextFinance.bank = Math.round((nextFinance.bank + collected) * 100) / 100;
        offlineFleetAndRentEarned += collected;
        nextFinance.transactions.unshift({
          id: uid('tx'),
          type: 'receive',
          direction: 'in',
          amount: collected,
          fee: 0,
          counterParty: lease.tenantName,
          note: `Tenant rent collected (${cycles} cycle)`,
          timestamp: nowMs,
          gameTimeLabel: currentClock.dayTimeLabel,
          method: 'bank',
        });
        return {
          ...lease,
          nextDueGameMinutes: lease.nextDueGameMinutes + cycles * 720,
          totalCollectedGhs: Math.round((lease.totalCollectedGhs + collected) * 100) / 100,
        };
      }
      return lease;
    });
  }

  // 4D. Large-Scale Industries Production Cycles (Strictly gated until all assets/consumables/permits are ready)
  if (nextIndustries.length > 0 && deltaGameMinutes > 0) {
    nextIndustries = nextIndustries.map((ind) => {
      const tpl = INDUSTRY_CATALOG.find((t) => t.id === ind.templateId);
      if (!tpl) return ind;
      const operational = isIndustryOperational(ind, tpl);
      if (!operational) {
        return ind;
      }

      let cycleProg = ind.cycleProgressGameMinutes + payoutDeltaGameMinutes * powerOutputMultiplier;
      let totalEarned = ind.totalEarnedGhs;
      let cyclesCompleted = ind.cyclesCompleted;
      let lastCyclePayoutGhs = ind.lastCyclePayoutGhs;
      const nextConsumables = { ...ind.consumableCyclesLeft };

      if (cycleProg >= tpl.cycleDurationGameMinutes) {
        const possibleCycles = Math.floor(cycleProg / tpl.cycleDurationGameMinutes);
        const consumableReqs = tpl.requirements.filter((r) => r.kind === 'consumable');
        const minSupplyLeft =
          consumableReqs.length > 0
            ? Math.min(...consumableReqs.map((r) => nextConsumables[r.id] || 0))
            : possibleCycles;

        const cyclesRan = Math.min(possibleCycles, Math.max(0, minSupplyLeft));
        if (cyclesRan > 0) {
          for (const req of consumableReqs) {
            nextConsumables[req.id] = Math.max(0, (nextConsumables[req.id] || 0) - cyclesRan);
          }
          cycleProg = possibleCycles > cyclesRan ? 0 : cycleProg % tpl.cycleDurationGameMinutes;
          const netPayout = Math.round((tpl.cyclePayoutGhs - tpl.cycleUpkeepGhs) * cyclesRan * 100) / 100;
          nextFinance.bank = Math.round((nextFinance.bank + netPayout) * 100) / 100;
          offlineFleetAndRentEarned += netPayout;
          totalEarned = Math.round((totalEarned + netPayout) * 100) / 100;
          cyclesCompleted += cyclesRan;
          lastCyclePayoutGhs = netPayout;

          nextFinance.transactions.unshift({
            id: uid('tx'),
            type: 'business',
            direction: 'in',
            amount: netPayout,
            fee: 0,
            counterParty: ind.name,
            note: `Industry production (${cyclesRan} cycle)`,
            timestamp: nowMs,
            gameTimeLabel: currentClock.dayTimeLabel,
            method: 'bank',
          });
          nextNotifications.unshift(
            createNotification(
              {
                type: 'industry',
                title: `${ind.name} Production Complete`,
                body: `Deposited ${formatGhs(netPayout)} into Bank from ${cyclesRan} production cycle(s).`,
                targetSection: 'industries',
              },
              nowMs,
              currentClock.dayTimeLabel
            )
          );

          const depletedNames = consumableReqs
            .filter((r) => (nextConsumables[r.id] || 0) <= 0)
            .map((r) => r.label);
          if (depletedNames.length > 0) {
            nextNotifications.unshift(
              createNotification(
                {
                  type: 'warning',
                  title: `${ind.name} Needs Restock`,
                  body: `Out of ${depletedNames[0]}. Restock in Industries to resume production.`,
                  targetSection: 'industries',
                },
                nowMs,
                currentClock.dayTimeLabel
              )
            );
          }
        } else {
          cycleProg = 0;
        }
      }

      return {
        ...ind,
        consumableCyclesLeft: nextConsumables,
        cycleProgressGameMinutes: Math.round(cycleProg * 100) / 100,
        cyclesCompleted,
        totalEarnedGhs: totalEarned,
        lastCyclePayoutGhs,
      };
    });
  }

  // 4E. Corporate Acquisitions Dividends
  if (nextCorporateStakes.length > 0 && deltaGameMinutes > 0) {
    nextCorporateStakes = nextCorporateStakes.map((stake) => {
      const tpl = CORPORATE_ACQUISITION_CATALOG.find((c) => c.id === stake.corporationId);
      if (!tpl || stake.ownershipPercent <= 0) return stake;

      let cycleProg = stake.cycleProgressGameMinutes + payoutDeltaGameMinutes;
      let totalDividends = stake.totalDividendsGhs;
      if (cycleProg >= tpl.cycleDurationGameMinutes) {
        const cycles = Math.floor(cycleProg / tpl.cycleDurationGameMinutes);
        cycleProg = cycleProg % tpl.cycleDurationGameMinutes;
        const dividend =
          Math.round(tpl.baseDividendCycleGhs * (stake.ownershipPercent / 100) * cycles * 100) / 100;
        if (dividend > 0) {
          nextFinance.bank = Math.round((nextFinance.bank + dividend) * 100) / 100;
          offlineInterestEarned += dividend;
          totalDividends = Math.round((totalDividends + dividend) * 100) / 100;
          nextFinance.transactions.unshift({
            id: uid('tx'),
            type: 'investment',
            direction: 'in',
            amount: dividend,
            fee: 0,
            counterParty: tpl.name,
            note: `${stake.ownershipPercent}% corporate dividend`,
            timestamp: nowMs,
            gameTimeLabel: currentClock.dayTimeLabel,
            method: 'bank',
          });
          nextNotifications.unshift(
            createNotification(
              {
                type: 'industry',
                title: `Corporate Dividend Paid`,
                body: `${tpl.name} (${stake.ownershipPercent}% stake) paid ${formatGhs(dividend)} to Bank.`,
                targetSection: 'industries',
              },
              nowMs,
              currentClock.dayTimeLabel
            )
          );
        }
      }
      return {
        ...stake,
        cycleProgressGameMinutes: Math.round(cycleProg * 100) / 100,
        totalDividendsGhs: totalDividends,
      };
    });
  }

  // 4F. Bodyguard Pay Cycle & Street Robbery Protection
  if (nextBodyguard) {
    if (newGameMinutes >= nextBodyguard.nextDueGameMinutes) {
      const fee = nextBodyguard.feePerCycleGhs;
      nextBodyguard.nextDueGameMinutes = newGameMinutes + 360;
      if (nextFinance.momo >= fee) {
        nextFinance.momo = Math.round((nextFinance.momo - fee) * 100) / 100;
        nextFinance.transactions.unshift({
          id: uid('tx'),
          type: 'utility',
          direction: 'out',
          amount: fee,
          fee: 0,
          counterParty: nextBodyguard.name,
          note: 'Bodyguard security pay',
          timestamp: nowMs,
          gameTimeLabel: currentClock.dayTimeLabel,
          method: 'momo',
        });
      } else if (nextFinance.bank >= fee) {
        nextFinance.bank = Math.round((nextFinance.bank - fee) * 100) / 100;
        nextFinance.transactions.unshift({
          id: uid('tx'),
          type: 'utility',
          direction: 'out',
          amount: fee,
          fee: 0,
          counterParty: nextBodyguard.name,
          note: 'Bodyguard security pay',
          timestamp: nowMs,
          gameTimeLabel: currentClock.dayTimeLabel,
          method: 'bank',
        });
      } else {
        nextNotifications.unshift(
          createNotification(
            {
              type: 'warning',
              title: 'Bodyguard Left',
              body: `Could not pay ${nextBodyguard.name} (${formatGhs(fee)}). Hire again in Chop, Fun & Safety.`,
              targetSection: 'food',
            },
            nowMs,
            currentClock.dayTimeLabel
          )
        );
        nextBodyguard = null;
      }
    }
  }

  const currentHood = getNeighborhood(nextNeighborhoodId);
  if (
    !nextActiveTravel &&
    !isSleeping &&
    nextFinance.cash >= 500 &&
    currentHood.safetyIndex < 68 &&
    Math.random() < deltaHours * 0.08
  ) {
    if (nextBodyguard && Math.random() * 100 < nextBodyguard.protectionPercent) {
      nextLogs.unshift({
        id: uid('log'),
        text: `${nextBodyguard.name} blocked a pickpocket in ${currentHood.name}!`,
        gameTimeLabel: currentClock.dayTimeLabel,
        category: 'city',
      });
      nextNotifications.unshift(
        createNotification(
          {
            type: 'action',
            title: 'Bodyguard Protected You',
            body: `${nextBodyguard.name} stopped a thief on ${currentHood.name} street.`,
            targetSection: 'home',
          },
          nowMs,
          currentClock.dayTimeLabel
        )
      );
    } else {
      const stolen = Math.min(180, Math.max(40, Math.round(nextFinance.cash * 0.08)));
      nextFinance.cash = Math.max(0, Math.round((nextFinance.cash - stolen) * 100) / 100);
      nextLogs.unshift({
        id: uid('log'),
        text: `Lost ${formatGhs(stolen)} to a pickpocket in ${currentHood.name}. Keep cash in MoMo or hire a Bodyguard.`,
        gameTimeLabel: currentClock.dayTimeLabel,
        category: 'city',
      });
      nextNotifications.unshift(
        createNotification(
          {
            type: 'warning',
            title: `Pickpocket! Lost ${formatGhs(stolen)}`,
            body: `Keep big cash in MoMo or hire a Bodyguard in Chop, Fun & Safety.`,
            targetSection: 'food',
          },
          nowMs,
          currentClock.dayTimeLabel
        )
      );
    }
  }

  // 4G. Resolve Ghana Premier League Football Bets
  if (nextFootballBets.length > 0) {
    const stillPending = [];
    for (const bet of nextFootballBets) {
      if (newGameMinutes >= bet.resolvesAtGameMinutes) {
        const winChance = Math.min(0.75, Math.max(0.18, 0.94 / bet.odds));
        const won = Math.random() < winChance;
        if (won) {
          nextFinance.momo = Math.round((nextFinance.momo + bet.potentialWinGhs) * 100) / 100;
          nextFinance.transactions.unshift({
            id: uid('tx'),
            type: 'receive',
            direction: 'in',
            amount: bet.potentialWinGhs,
            fee: 0,
            counterParty: 'Ghana Premier League Bet',
            note: `Won ${bet.pick} (${bet.matchLabel})`,
            timestamp: nowMs,
            gameTimeLabel: currentClock.dayTimeLabel,
            method: 'momo',
          });
          nextLogs.unshift({
            id: uid('log'),
            text: `Football Bet Won! ${bet.matchLabel} (${bet.pick}) paid ${formatGhs(bet.potentialWinGhs)} to MoMo.`,
            gameTimeLabel: currentClock.dayTimeLabel,
            category: 'finance',
          });
          nextNotifications.unshift(
            createNotification(
              {
                type: 'action',
                title: `Bet Won! +${formatGhs(bet.potentialWinGhs)}`,
                body: `${bet.matchLabel} (${bet.pick}) hit! Paid to MoMo.`,
                targetSection: 'food',
              },
              nowMs,
              currentClock.dayTimeLabel
            )
          );
        } else {
          nextLogs.unshift({
            id: uid('log'),
            text: `Football Bet Lost: ${bet.matchLabel} (${bet.pick}).`,
            gameTimeLabel: currentClock.dayTimeLabel,
            category: 'finance',
          });
          nextNotifications.unshift(
            createNotification(
              {
                type: 'city',
                title: 'Football Bet Result',
                body: `${bet.matchLabel}: "${bet.pick}" did not land this time.`,
                targetSection: 'food',
              },
              nowMs,
              currentClock.dayTimeLabel
            )
          );
        }
      } else {
        stillPending.push(bet);
      }
    }
    nextFootballBets = stillPending;
  }

  // 5. Bank Savings & Investment Real-Time Compounding (payouts keep moving at >= 1x speed)
  const gameDays = deltaGameMinutes / 1440;
  const payoutGameDays = payoutDeltaGameMinutes / 1440;
  if (payoutGameDays > 0) {
    if (nextFinance.savings > 0) {
      const savingsGain =
        Math.round(nextFinance.savings * (nextFinance.savingsAprPercent / 100 / 30) * payoutGameDays * 100) / 100;
      if (savingsGain >= 0.01) {
        nextFinance.savings = Math.round((nextFinance.savings + savingsGain) * 100) / 100;
        offlineInterestEarned += savingsGain;
      }
    }
    if (nextFinance.investments.length > 0) {
      nextFinance.investments = nextFinance.investments.map((inv) => {
        const gain =
          Math.round(inv.amountInvested * (inv.annualRatePercent / 100 / 30) * payoutGameDays * 100) / 100;
        offlineInterestEarned += gain;
        return {
          ...inv,
          accruedReturn: Math.round((inv.accruedReturn + gain) * 100) / 100,
        };
      });
    }
  }

  // 6. Dada Ba Allowance Schedule
  if (
    nextFinance.nextAllowanceGameMinutes !== null &&
    newGameMinutes >= nextFinance.nextAllowanceGameMinutes
  ) {
    const allowanceAmount = 1500;
    nextFinance.momo = Math.round((nextFinance.momo + allowanceAmount) * 100) / 100;
    nextFinance.nextAllowanceGameMinutes = newGameMinutes + 720; // Next allowance in 12 game hours
    nextFinance.transactions.unshift({
      id: uid('tx'),
      type: 'allowance',
      direction: 'in',
      amount: allowanceAmount,
      fee: 0,
      counterParty: 'Mensah Family Trust',
      note: 'Scheduled Dada Ba MoMo allowance',
      timestamp: nowMs,
      gameTimeLabel: currentClock.dayTimeLabel,
      method: 'momo',
    });
    nextMessages.unshift({
      id: uid('msg'),
      senderId: 'npc_dad',
      senderName: 'Mr. Kwabena Mensah',
      senderRole: 'Father',
      category: 'family',
      text: `Just sent GH₵ ${allowanceAmount} to your MoMo. Invest some in T-Bills or a business.`,
      timestamp: nowMs,
      gameTimeLabel: currentClock.dayTimeLabel,
      read: false,
    });
  }

  // 7. Rent & Utility Pressure
  if (
    !nextResidence.owned &&
    !nextResidence.isFamilyHome &&
    nextResidence.rentNextDueGameMinutes !== null &&
    newGameMinutes >= nextResidence.rentNextDueGameMinutes
  ) {
    const rent = nextResidence.weeklyRentGhs;
    nextResidence.rentNextDueGameMinutes = newGameMinutes + 720; // Next rent cycle every 12 game hours
    if (nextFinance.momo >= rent) {
      nextFinance.momo = Math.round((nextFinance.momo - rent) * 100) / 100;
      offlineRentOrLoanPaid += rent;
      nextFinance.transactions.unshift({
        id: uid('tx'),
        type: 'utility',
        direction: 'out',
        amount: rent,
        fee: 0,
        counterParty: 'Landlord MoMo',
        note: 'Auto-paid periodic rent',
        timestamp: nowMs,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'momo',
      });
    } else if (nextFinance.bank >= rent) {
      nextFinance.bank = Math.round((nextFinance.bank - rent) * 100) / 100;
      offlineRentOrLoanPaid += rent;
      nextFinance.transactions.unshift({
        id: uid('tx'),
        type: 'utility',
        direction: 'out',
        amount: rent,
        fee: 0,
        counterParty: 'Landlord Standing Order',
        note: 'Auto-paid periodic rent from Bank',
        timestamp: nowMs,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'bank',
      });
    } else {
      // Rent overdue -> credit drop & landlord message
      nextFinance.waterBillDueGhs = Math.round(nextFinance.waterBillDueGhs + rent);
      nextFinance.creditScore = clamp(nextFinance.creditScore - 15, 300, 850);
      nextMessages.unshift({
        id: uid('msg'),
        senderId: 'landlord',
        senderName: 'Landlord',
        senderRole: 'Property Owner',
        category: 'alert',
        text: `Your rent of GH₵ ${rent} was due and your MoMo/Bank balance couldn't cover it. Added to pending bills!`,
        timestamp: nowMs,
        gameTimeLabel: currentClock.dayTimeLabel,
        read: false,
        replies: [{ label: 'Got it, will clear soon', effect: 'dismiss' }],
      });
    }
  }

  // 8. Loan Real-Time Repayment Schedule
  nextFinance.loans = nextFinance.loans.map((loan) => {
    if (loan.status === 'paid' || loan.remaining <= 0) return { ...loan, status: 'paid', remaining: 0 };
    if (newGameMinutes >= loan.nextDueGameMinutes) {
      const due = Math.min(loan.remaining, loan.installmentAmount);
      const nextDue = newGameMinutes + loan.intervalGameMinutes;
      if (nextFinance.bank >= due) {
        nextFinance.bank = Math.round((nextFinance.bank - due) * 100) / 100;
        offlineRentOrLoanPaid += due;
        nextFinance.creditScore = clamp(nextFinance.creditScore + 8, 300, 850);
        const rem = Math.round((loan.remaining - due) * 100) / 100;
        nextFinance.transactions.unshift({
          id: uid('tx'),
          type: 'bank',
          direction: 'out',
          amount: due,
          fee: 0,
          counterParty: loan.lenderName,
          note: `Scheduled loan installment`,
          timestamp: nowMs,
          gameTimeLabel: currentClock.dayTimeLabel,
          method: 'bank',
        });
        return {
          ...loan,
          remaining: rem,
          nextDueGameMinutes: nextDue,
          status: rem <= 0 ? 'paid' : 'active',
        };
      } else if (nextFinance.momo >= due) {
        nextFinance.momo = Math.round((nextFinance.momo - due) * 100) / 100;
        offlineRentOrLoanPaid += due;
        nextFinance.creditScore = clamp(nextFinance.creditScore + 6, 300, 850);
        const rem = Math.round((loan.remaining - due) * 100) / 100;
        nextFinance.transactions.unshift({
          id: uid('tx'),
          type: 'bank',
          direction: 'out',
          amount: due,
          fee: 0,
          counterParty: loan.lenderName,
          note: `Auto-debited loan installment via MoMo`,
          timestamp: nowMs,
          gameTimeLabel: currentClock.dayTimeLabel,
          method: 'momo',
        });
        return {
          ...loan,
          remaining: rem,
          nextDueGameMinutes: nextDue,
          status: rem <= 0 ? 'paid' : 'active',
        };
      } else {
        // Missed installment -> late fee + credit hit
        const penalty = Math.round(due * 0.08 * 100) / 100;
        nextFinance.creditScore = clamp(nextFinance.creditScore - 22, 300, 850);
        nextMessages.unshift({
          id: uid('msg'),
          senderId: 'bank_alert',
          senderName: loan.lenderName,
          senderRole: 'Credit Alert',
          category: 'alert',
          text: `Missed loan installment of ${formatGhs(due)}. Late fee ${formatGhs(penalty)} applied.`,
          timestamp: nowMs,
          gameTimeLabel: currentClock.dayTimeLabel,
          read: false,
          replies: [{ label: 'Acknowledge notice', effect: 'dismiss' }],
        });
        return {
          ...loan,
          remaining: Math.round((loan.remaining + penalty) * 100) / 100,
          nextDueGameMinutes: nextDue,
          overdueCount: loan.overdueCount + 1,
          status: 'overdue',
        };
      }
    }
    return loan;
  });

  // 9. Age Player Children Continuously Over Time (1 game day = +0.25 yrs so growth is visible)
  if (nextChildren.length > 0 && gameDays > 0) {
    nextChildren = nextChildren.map((ch) => {
      const nextAge = Math.round((ch.ageYears + gameDays * 0.25) * 100) / 100;
      const newSchoolFee =
        Math.floor(nextAge) > Math.floor(ch.ageYears) && nextAge >= 4
          ? ch.schoolFeeDueGhs + 250
          : ch.schoolFeeDueGhs;
      return {
        ...ch,
        ageYears: nextAge,
        schoolFeeDueGhs: newSchoolFee,
        happiness: clamp(ch.happiness - deltaHours * 0.4, 20, 100),
      };
    });
  }

  // 10. Tiered Living NPC Autonomy, Schedules, Social Posts & Reactive Ghana Gist
  const npcTick = simulateTieredNpcs({
    npcs: prev.livingNpcs || [],
    currentHoodId: nextNeighborhoodId,
    playerName: prev.profile.firstName,
    playerReputation: prev.profile.reputation,
    gameTimeMinutes: newGameMinutes,
    lastBatchMinutes: prev.lastNpcBatchGameMinutes ?? prev.gameTimeMinutes,
    lastOutreachMinutes: prev.lastNpcOutreachGameMinutes ?? prev.gameTimeMinutes,
    lastWorldGistMinutes: prev.lastWorldGistGameMinutes ?? prev.gameTimeMinutes,
    gameTimeLabel: currentClock.dayTimeLabel,
    nowMs,
  });

  if (npcTick.newMessages.length > 0) {
    nextMessages = [...npcTick.newMessages, ...nextMessages];
    const firstMsg = npcTick.newMessages[0];
    nextNotifications.unshift(
      createNotification(
        {
          type: 'message',
          title: `Message from ${firstMsg.senderName}`,
          body: firstMsg.text.length > 85 ? `${firstMsg.text.slice(0, 82)}...` : firstMsg.text,
          targetSection: 'messages',
        },
        nowMs,
        currentClock.dayTimeLabel
      )
    );
  }
  if (npcTick.newGist.length > 0) {
    nextGistPosts = [...npcTick.newGist, ...nextGistPosts];
  }
  if (npcTick.newSocialPosts.length > 0) {
    nextSocialPosts = [...npcTick.newSocialPosts, ...nextSocialPosts];
  }

  // 10B. Campus Hostel Billing & GRA Tax Assessment
  if (
    nextEducation.hostelActive &&
    nextEducation.enrolledProgramId &&
    nextEducation.hostelNextDueGameMinutes &&
    newGameMinutes >= nextEducation.hostelNextDueGameMinutes
  ) {
    const prog = EDUCATION_PROGRAMS.find((p) => p.id === nextEducation.enrolledProgramId);
    const fee = prog?.hostelFeePerCycleGhs || 120;
    nextEducation.hostelNextDueGameMinutes = newGameMinutes + 720;
    if (nextFinance.momo >= fee) {
      nextFinance.momo = Math.round((nextFinance.momo - fee) * 100) / 100;
      offlineRentOrLoanPaid += fee;
    } else {
      nextEducation.hostelActive = false;
      nextMessages.unshift({
        id: uid('msg'),
        senderId: 'campus_hostel',
        senderName: 'Campus Hostel Bursar',
        senderRole: 'Accommodation',
        category: 'alert',
        text: `Hostel fee (${formatGhs(fee)}) could not auto-debit from MoMo. Hostel access paused.`,
        timestamp: nowMs,
        gameTimeLabel: currentClock.dayTimeLabel,
        read: false,
        replies: [{ label: 'Understood', effect: 'dismiss' }],
      });
    }
  }

  if (newGameMinutes - (nextGov.lastTaxAssessedGameMinutes || 0) >= 720) {
    nextGov.lastTaxAssessedGameMinutes = newGameMinutes;
    const taxAccrual = Math.round(
      nextBusinesses.length * 45 + (nextCareer ? nextCareer.level * 25 : 0) + (prev.ownedProperties?.length || 0) * 35
    );
    if (taxAccrual > 0) {
      nextGov.taxBalanceDueGhs = Math.round((nextGov.taxBalanceDueGhs + taxAccrual) * 100) / 100;
    }
  }

  // 10C. Random City-Wide World Events (Road Construction, Fuel Price Shifts, Festivals, Power Outages)
  const lastEventMin = prev.lastWorldEventGameMinutes ?? prev.gameTimeMinutes;
  let updatedEventTime = lastEventMin;
  if (newGameMinutes - lastEventMin >= 180) {
    updatedEventTime = newGameMinutes;
    if (nextWorldEvents.length < 2) {
      const targetHood = NEIGHBORHOODS[Math.floor(Math.random() * NEIGHBORHOODS.length)];
      const roll = Math.random();
      let newEvent: WorldCityEvent;
      if (roll < 0.25) {
        newEvent = {
          id: uid('ev'),
          type: 'road_construction',
          title: `${targetHood.name} Road & Drain Construction`,
          description: `Major resurfacing along ${targetHood.name} roads increases Accra transit delays.`,
          neighborhoodId: targetHood.id,
          fuelPriceMultiplier: 1.0,
          trafficModifier: 0.22,
          businessModifier: 0.95,
          hustleModifier: 1.0,
          expiresAtGameMinutes: newGameMinutes + 240,
          startedGameTimeLabel: currentClock.dayTimeLabel,
        };
      } else if (roll < 0.5) {
        const up = Math.random() < 0.6;
        newEvent = {
          id: uid('ev'),
          type: 'fuel_shift',
          title: up ? 'NPA Petrol & Diesel Price Surge' : 'Pump Fuel Price Relief Across Accra',
          description: up
            ? 'Global crude pressures push Accra fuel pumps and transport fares up 20%.'
            : 'Lower pump tariffs drop trotro/taxi fares and refueling costs by 15%.',
          fuelPriceMultiplier: up ? 1.2 : 0.85,
          trafficModifier: 0,
          businessModifier: 1.0,
          hustleModifier: 1.0,
          expiresAtGameMinutes: newGameMinutes + 300,
          startedGameTimeLabel: currentClock.dayTimeLabel,
        };
      } else if (roll < 0.75) {
        newEvent = {
          id: uid('ev'),
          type: 'festival',
          title: `${targetHood.name} Street Festival & Chale Wote Buzz`,
          description: 'Booming crowds boost street hustles (+25%), hospitality businesses (+22%), and city mood!',
          neighborhoodId: targetHood.id,
          fuelPriceMultiplier: 1.0,
          trafficModifier: 0.1,
          businessModifier: 1.22,
          hustleModifier: 1.25,
          expiresAtGameMinutes: newGameMinutes + 240,
          startedGameTimeLabel: currentClock.dayTimeLabel,
        };
      } else {
        newEvent = {
          id: uid('ev'),
          type: 'power_outage',
          title: 'ECG Planned Maintenance (Dumsor)',
          description: 'Intermittent power cuts trim business output by 18% unless offset by generator capacity.',
          neighborhoodId: targetHood.id,
          fuelPriceMultiplier: 1.05,
          trafficModifier: 0.05,
          businessModifier: 0.82,
          hustleModifier: 1.0,
          expiresAtGameMinutes: newGameMinutes + 180,
          startedGameTimeLabel: currentClock.dayTimeLabel,
        };
      }
      nextWorldEvents.unshift(newEvent);
      nextGistPosts.unshift({
        id: uid('gist'),
        headline: newEvent.title,
        body: newEvent.description,
        category: newEvent.type === 'road_construction' ? 'Traffic' : newEvent.type === 'festival' ? 'Lifestyle' : 'City Alert',
        neighborhoodName: newEvent.neighborhoodId ? getNeighborhood(newEvent.neighborhoodId).name : 'Greater Accra',
        gameTimeLabel: currentClock.dayTimeLabel,
        likes: 24,
        likedByPlayer: false,
      });
    }
  }

  // 10D. Government Office, Projects, Stipends & Autonomous Political NPCs
  const govTick = simulateGovernmentTick({
    gov: nextGov,
    playerFirstName: nextProfile.firstName,
    playerSurname: nextProfile.surname,
    deltaGameMinutes,
    newGameMinutes,
    gameTimeLabel: currentClock.dayTimeLabel,
    nowMs,
  });
  nextGov = govTick.gov;
  if (govTick.salaryEarnedGhs > 0) {
    nextFinance.momo = Math.round((nextFinance.momo + govTick.salaryEarnedGhs) * 100) / 100;
  }
  if (govTick.newTransactions.length > 0) {
    nextFinance.transactions = [...govTick.newTransactions, ...nextFinance.transactions];
  }
  if (govTick.newNotifications.length > 0) {
    nextNotifications = [...govTick.newNotifications, ...nextNotifications];
  }
  if (govTick.newGistPosts.length > 0) {
    nextGistPosts = [...govTick.newGistPosts, ...nextGistPosts];
  }
  if (govTick.newLogs.length > 0) {
    nextLogs = [...govTick.newLogs, ...nextLogs];
  }

  // Trim logs, messages, notifications, gist, & social feeds to clean localStorage caps
  nextFinance.transactions = nextFinance.transactions.slice(0, 80);
  nextMessages = nextMessages.slice(0, 60);
  nextLogs = nextLogs.slice(0, 60);
  nextNotifications = nextNotifications.slice(0, 45);
  nextGistPosts = nextGistPosts.slice(0, 35);
  nextSocialPosts = nextSocialPosts.slice(0, 40);

  // If user was away for > 90 real seconds (offline catchup), surface summary banner
  const offlineSummary =
    rawDeltaMs > 90000
      ? {
          elapsedGameMinutes: Math.round(deltaGameMinutes),
          businessEarnedGhs: Math.round(offlineBusinessEarned * 100) / 100,
          fleetAndRentEarnedGhs: Math.round(offlineFleetAndRentEarned * 100) / 100,
          interestEarnedGhs: Math.round(offlineInterestEarned * 100) / 100,
          rentOrLoanPaidGhs: Math.round(offlineRentOrLoanPaid * 100) / 100,
          npcEventsCount: npcTick.eventsSummaryCount,
        }
      : prev.offlineSummary;

  const updatedBatchTime =
    newGameMinutes - (prev.lastNpcBatchGameMinutes ?? prev.gameTimeMinutes) >= 15
      ? newGameMinutes
      : prev.lastNpcBatchGameMinutes ?? newGameMinutes;
  const updatedOutreachTime =
    newGameMinutes - (prev.lastNpcOutreachGameMinutes ?? prev.gameTimeMinutes) >= 240
      ? newGameMinutes
      : prev.lastNpcOutreachGameMinutes ?? newGameMinutes;
  const updatedWorldGistTime =
    newGameMinutes - (prev.lastWorldGistGameMinutes ?? prev.gameTimeMinutes) >= 120
      ? newGameMinutes
      : prev.lastWorldGistGameMinutes ?? newGameMinutes;

  return {
    ...prev,
    profile: nextProfile,
    needs: nextNeeds,
    finance: nextFinance,
    residence: nextResidence,
    propertyLeases: nextLeases,
    currentNeighborhoodId: nextNeighborhoodId,
    activeTravel: nextActiveTravel,
    activeActivity: nextActiveActivity,
    education: nextEducation,
    career: nextCareer,
    businesses: nextBusinesses,
    industries: nextIndustries,
    corporateStakes: nextCorporateStakes,
    vehicles: nextVehicles,
    livingNpcs: npcTick.npcs,
    children: nextChildren,
    socialPosts: nextSocialPosts,
    gistPosts: nextGistPosts,
    activeWorldEvents: nextWorldEvents,
    lastNpcBatchGameMinutes: updatedBatchTime,
    lastNpcOutreachGameMinutes: updatedOutreachTime,
    lastWorldGistGameMinutes: updatedWorldGistTime,
    lastWorldEventGameMinutes: updatedEventTime,
    generatorOwned: nextGeneratorOwned,
    generatorFuelPercent: nextGeneratorFuel,
    bodyguard: nextBodyguard,
    footballBets: nextFootballBets,
    messages: nextMessages,
    notifications: nextNotifications,
    lowHealthWarned,
    lowHungerWarned,
    lifeLogs: nextLogs,
    government: nextGov,
    police: nextPolice,
    lastTickAtMs: nowMs,
    gameTimeMinutes: newGameMinutes,
    offlineSummary,
  };
}

export function migrateSavedGameState(rawState: GameState): GameState {
  const parsed: GameState = { ...rawState };

  // Seamless offline save migration for older saves
  if (!parsed.livingNpcs || parsed.livingNpcs.length === 0) {
    const migratedNpcs = generateAccraPopulation(parsed.contacts || [], parsed.gameTimeMinutes || 480);
    parsed.livingNpcs = migratedNpcs;
    parsed.socialPosts = generateStarterSocialPosts(
      migratedNpcs,
      formatGameTime(parsed.gameTimeMinutes || 480).dayTimeLabel
    );
    parsed.children = parsed.children || [];
    parsed.spouseNpcId = parsed.spouseNpcId ?? null;
    parsed.lastNpcBatchGameMinutes = parsed.gameTimeMinutes || 480;
    parsed.lastNpcOutreachGameMinutes = parsed.gameTimeMinutes || 480;
    parsed.lastWorldGistGameMinutes = parsed.gameTimeMinutes || 480;
    parsed.profile = {
      ...parsed.profile,
      followers: parsed.profile.followers ?? 85,
    };
  }

  if (!parsed.education) {
    parsed.education = {
      enrolledProgramId: null,
      hostelActive: false,
      hostelNextDueGameMinutes: null,
      lecturesCompleted: 0,
      completedDegrees: parsed.profile.background === 'dada_ba' ? ['basic', 'shs'] : ['basic'],
      graduatedPrograms: [],
    };
  }
  parsed.ownedFurnitureIds = parsed.ownedFurnitureIds || [];
  parsed.propertyLeases = parsed.propertyLeases || [];
  parsed.activeWorldEvents = parsed.activeWorldEvents || [];
  parsed.lastWorldEventGameMinutes = parsed.lastWorldEventGameMinutes ?? (parsed.gameTimeMinutes || 480);
  parsed.police = {
    ...parsed.police,
    reports: parsed.police?.reports || [],
  };
  parsed.government = ensureGovernmentInitialized(
    {
      ...parsed.government,
      passportIssued: parsed.government?.passportIssued ?? false,
      passportNumber: parsed.government?.passportNumber ?? null,
      businessRegIssued: parsed.government?.businessRegIssued ?? false,
      businessRegNumber: parsed.government?.businessRegNumber ?? null,
      lastTaxAssessedGameMinutes:
        parsed.government?.lastTaxAssessedGameMinutes ?? (parsed.gameTimeMinutes || 480),
      electedOffice: parsed.government?.electedOffice ?? null,
      electionCampaignProgress: parsed.government?.electionCampaignProgress ?? 0,
    },
    parsed.gameTimeMinutes || 480,
    formatGameTime(parsed.gameTimeMinutes || 480).dayTimeLabel
  );
  parsed.businesses = (parsed.businesses || []).map((b) => {
    const migratedEmployees: BusinessEmployee[] = (b.employees || []).map((emp) => {
      const rawRole = emp.role as string;
      const role: BusinessStaffRole =
        rawRole === 'Staff'
          ? 'Cashier'
          : rawRole === 'Supervisor'
            ? 'Security'
            : (rawRole as BusinessStaffRole) || 'Cashier';
      const skillLevel = emp.skillLevel ?? 5;
      return {
        ...emp,
        role,
        skillLevel,
        starRating: emp.starRating ?? Math.min(5, Math.max(1, Math.ceil(skillLevel / 2))),
        workEthic: emp.workEthic ?? 75,
        loyalty: emp.loyalty ?? 72,
        honesty: emp.honesty ?? 80,
        requestedWageGhs: emp.requestedWageGhs ?? emp.hourlyWageGhs,
        bonusTotalGhs: emp.bonusTotalGhs ?? 0,
      };
    });
    const bizTpl = BUSINESS_CATALOG.find((t) => t.id === b.templateId);
    return {
      ...b,
      branches: b.branches || [b.neighborhoodId],
      ownsPremises: b.ownsPremises ?? false,
      pricingTier: b.pricingTier || 'fair',
      employees: migratedEmployees,
      applicants:
        b.applicants && b.applicants.length > 0
          ? b.applicants
          : generateBusinessApplicants(
              parsed.livingNpcs || [],
              migratedEmployees.map((e) => e.npcId),
              5
            ),
      pendingEvents: b.pendingEvents || [],
      hourlyPremisesRentGhs: b.hourlyPremisesRentGhs ?? 10,
      cycleDurationGameMinutes: b.cycleDurationGameMinutes ?? bizTpl?.cycleDurationGameMinutes ?? 180,
      cycleProgressGameMinutes: b.cycleProgressGameMinutes ?? 0,
      lastCyclePayoutGhs: b.lastCyclePayoutGhs ?? 0,
    };
  });
  parsed.industries = parsed.industries || [];
  parsed.corporateStakes = parsed.corporateStakes || [];
  parsed.notifications = parsed.notifications || [];
  parsed.lowHealthWarned = parsed.lowHealthWarned ?? false;
  parsed.lowHungerWarned = parsed.lowHungerWarned ?? false;
  parsed.generatorOwned = parsed.generatorOwned ?? false;
  parsed.generatorFuelPercent = parsed.generatorFuelPercent ?? 0;
  parsed.bodyguard = parsed.bodyguard ?? null;
  parsed.hangoutCooldowns = parsed.hangoutCooldowns ?? {};
  parsed.footballBets = parsed.footballBets ?? [];
  parsed.lastPlayerRankTitle = parsed.lastPlayerRankTitle ?? 'Street Hustler';
  parsed.vehicles = (parsed.vehicles || []).map((v) => {
    const vehTpl = VEHICLE_CATALOG.find((t) => t.id === v.optionId);
    return {
      ...v,
      vehicleGroup:
        v.vehicleGroup ||
        vehTpl?.vehicleGroup ||
        (v.category === 'luxury'
          ? 'luxury'
          : v.category === 'trotro' || v.category === 'commercial' || v.category === 'okada'
            ? 'commercial'
            : 'everyday'),
      conditionLabel: v.conditionLabel || 'New Showroom',
      assignedDriverNpcId: v.assignedDriverNpcId ?? null,
      assignedDriverName: v.assignedDriverName ?? null,
      driverHourlyWageGhs: v.driverHourlyWageGhs ?? 0,
      commercialHourlyGrossGhs: v.commercialHourlyGrossGhs ?? vehTpl?.commercialHourlyGrossGhs ?? 90,
      cycleProgressGameMinutes: v.cycleProgressGameMinutes ?? 0,
      lastCyclePayoutGhs: v.lastCyclePayoutGhs ?? 0,
      totalFleetEarnedGhs: v.totalFleetEarnedGhs ?? 0,
    };
  });
  parsed.callLogs = parsed.callLogs || [];
  parsed.phoneWallpaper = parsed.phoneWallpaper || 'accra_skyline';
  parsed.uiTheme = parsed.uiTheme || 'light';
  if (![0.5, 1, 2, 5].includes(parsed.speedMultiplier)) {
    parsed.speedMultiplier = 1;
  }

  return parsed;
}

export function loadSavedGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !parsed.initialized) return null;

    return advanceWorldState(migrateSavedGameState(parsed), Date.now());
  } catch {
    return null;
  }
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors safely
  }
}
