import {
  BodyguardTier,
  BoutiqueItem,
  BusinessTemplate,
  HangoutOption,
  HustleOption,
  JobOption,
  Neighborhood,
  PropertyOption,
  RarityTier,
  TransportMode,
  TravelQuote,
  VehicleOption,
} from '../types/game';

export const SKIN_TONES = [
  { id: 'ebony', label: 'Deep Ebony', hex: '#3B2219' },
  { id: 'espresso', label: 'Rich Espresso', hex: '#4E2E20' },
  { id: 'cocoa', label: 'Warm Cocoa', hex: '#683F2B' },
  { id: 'chestnut', label: 'Chestnut', hex: '#835237' },
  { id: 'caramel', label: 'Golden Caramel', hex: '#A16B47' },
  { id: 'amber', label: 'Honey Bronze', hex: '#B9825A' },
];

export const NEIGHBORHOODS: Neighborhood[] = [
  // WEALTHY TIER (8)
  {
    id: 'airport_residential',
    name: 'Airport Residential',
    tier: 'wealthy',
    tagline: 'Diplomatic avenues & corporate hubs',
    description: 'Tree-lined streets near Kotoka International Airport with luxury apartments, clinics, and executive offices.',
    rentMultiplier: 2.3,
    foodMultiplier: 1.9,
    hustleMultiplier: 1.4,
    trafficBase: 0.65,
    safetyIndex: 92,
    hasBankBranch: true,
    hospitalName: 'Nyaho Medical Centre',
    gymName: 'Airport Executive Fitness',
    coords: { x: 64, y: 48 },
  },
  {
    id: 'cantonments',
    name: 'Cantonments',
    tier: 'wealthy',
    tagline: 'Embassy row & serene villas',
    description: 'Quiet, heavily patrolled diplomatic district with high-end cafes and boutique offices.',
    rentMultiplier: 2.5,
    foodMultiplier: 2.0,
    hustleMultiplier: 1.3,
    trafficBase: 0.5,
    safetyIndex: 95,
    hasBankBranch: true,
    hospitalName: '37 Military Specialist Wing',
    gymName: 'Cantonments Wellness Studio',
    coords: { x: 66, y: 63 },
  },
  {
    id: 'east_legon',
    name: 'East Legon',
    tier: 'wealthy',
    tagline: 'Mansions, nightlife & lounges',
    description: 'Accra’s premier upscale residential and lifestyle hub around Lagos Avenue and A&C Mall.',
    rentMultiplier: 2.2,
    foodMultiplier: 1.8,
    hustleMultiplier: 1.6,
    trafficBase: 0.72,
    safetyIndex: 88,
    hasBankBranch: true,
    hospitalName: 'East Legon Premier Clinic',
    gymName: 'A&C Athletic Club',
    coords: { x: 74, y: 31 },
  },
  {
    id: 'labone',
    name: 'Labone',
    tier: 'wealthy',
    tagline: 'Bistros, creative studios & townhouses',
    description: 'Walkable upscale enclave packed with artisan restaurants, design agencies, and fitness studios.',
    rentMultiplier: 2.1,
    foodMultiplier: 1.85,
    hustleMultiplier: 1.5,
    trafficBase: 0.6,
    safetyIndex: 90,
    hasBankBranch: true,
    hospitalName: 'Labone Family Medical',
    gymName: 'Pippa’s Health & Fitness',
    coords: { x: 64, y: 74 },
  },
  {
    id: 'ridge',
    name: 'Ridge',
    tier: 'wealthy',
    tagline: 'Financial towers & government ministries',
    description: 'Home to major bank headquarters, Ridge Hospital, and historic colonial-era estates.',
    rentMultiplier: 2.0,
    foodMultiplier: 1.7,
    hustleMultiplier: 1.45,
    trafficBase: 0.75,
    safetyIndex: 89,
    hasBankBranch: true,
    hospitalName: 'Greater Accra Regional Hospital (Ridge)',
    gymName: 'Ridge Tower Gym',
    coords: { x: 52, y: 69 },
  },
  {
    id: 'trasacco_valley',
    name: 'Trasacco Valley',
    tier: 'wealthy',
    tagline: 'Gated estates & ultra-luxury living',
    description: 'Exclusive gated enclave off the Tema Motorway known for sprawling estates and private security.',
    rentMultiplier: 2.8,
    foodMultiplier: 2.1,
    hustleMultiplier: 1.25,
    trafficBase: 0.45,
    safetyIndex: 97,
    hasBankBranch: false,
    hospitalName: 'Trasacco Concierge Clinic',
    gymName: 'Valley Private Club',
    coords: { x: 86, y: 27 },
  },
  {
    id: 'roman_ridge',
    name: 'Roman Ridge',
    tier: 'wealthy',
    tagline: 'Quiet central estates & private schools',
    description: 'Low-density central neighborhood connecting Airport, Dzorwulu, and Circle.',
    rentMultiplier: 2.1,
    foodMultiplier: 1.75,
    hustleMultiplier: 1.3,
    trafficBase: 0.55,
    safetyIndex: 91,
    hasBankBranch: true,
    hospitalName: 'Roman Ridge Medical',
    gymName: 'Ridge Courtyard Gym',
    coords: { x: 56, y: 52 },
  },
  {
    id: 'dzorwulu',
    name: 'Dzorwulu',
    tier: 'wealthy',
    tagline: 'Business parks & accessible comfort',
    description: 'Upscale commercial-residential blend right off the N1 highway.',
    rentMultiplier: 1.9,
    foodMultiplier: 1.6,
    hustleMultiplier: 1.4,
    trafficBase: 0.78,
    safetyIndex: 86,
    hasBankBranch: true,
    hospitalName: 'Dzorwulu Specialist Clinic',
    gymName: 'N1 Fit Lounge',
    coords: { x: 51, y: 42 },
  },

  // MIDDLE-CLASS TIER (7)
  {
    id: 'spintex',
    name: 'Spintex',
    tier: 'middle',
    tagline: 'Commerce corridor, malls & estates',
    description: 'Bustling commercial stretch packed with supermarkets, car dealerships, and gated middle-class courts.',
    rentMultiplier: 1.25,
    foodMultiplier: 1.15,
    hustleMultiplier: 1.25,
    trafficBase: 0.85,
    safetyIndex: 76,
    hasBankBranch: true,
    hospitalName: 'Spintex Community Hospital',
    gymName: 'Pulse Spintex Gym',
    coords: { x: 82, y: 52 },
  },
  {
    id: 'adenta',
    name: 'Adenta',
    tier: 'middle',
    tagline: 'Suburban family homes & steady commutes',
    description: 'Growing residential suburb northeast of Madina with modern self-contained houses and local markets.',
    rentMultiplier: 1.05,
    foodMultiplier: 1.0,
    hustleMultiplier: 1.1,
    trafficBase: 0.82,
    safetyIndex: 78,
    hasBankBranch: true,
    hospitalName: 'Adenta Municipal Polyclinic',
    gymName: 'Adenta Power House Gym',
    coords: { x: 76, y: 12 },
  },
  {
    id: 'dansoman',
    name: 'Dansoman',
    tier: 'middle',
    tagline: 'DC streets, schools & lively chop bars',
    description: 'Well-established western residential town famous for community spirit and bustling evening food joints.',
    rentMultiplier: 1.0,
    foodMultiplier: 0.95,
    hustleMultiplier: 1.15,
    trafficBase: 0.7,
    safetyIndex: 74,
    hasBankBranch: true,
    hospitalName: 'Dansoman Polyclinic',
    gymName: 'DC Iron & Fitness',
    coords: { x: 24, y: 72 },
  },
  {
    id: 'achimota',
    name: 'Achimota',
    tier: 'middle',
    tagline: 'Transport junction, forest & retail',
    description: 'Key northern transit hub anchored by Achimota Mall, schools, and brisk roadside trade.',
    rentMultiplier: 1.1,
    foodMultiplier: 1.05,
    hustleMultiplier: 1.2,
    trafficBase: 0.88,
    safetyIndex: 73,
    hasBankBranch: true,
    hospitalName: 'Achimota Hospital',
    gymName: 'Mile 7 Fitness Hub',
    coords: { x: 38, y: 31 },
  },
  {
    id: 'taifa',
    name: 'Taifa',
    tier: 'middle',
    tagline: 'Quiet hillside residences & workshops',
    description: 'Practical suburban neighborhood popular with young professionals, mechanics, and families.',
    rentMultiplier: 0.95,
    foodMultiplier: 0.9,
    hustleMultiplier: 1.05,
    trafficBase: 0.72,
    safetyIndex: 75,
    hasBankBranch: false,
    hospitalName: 'Taifa Community Clinic',
    gymName: 'Taifa Active Yard',
    coords: { x: 34, y: 16 },
  },
  {
    id: 'teshie',
    name: 'Teshie',
    tier: 'middle',
    tagline: 'Coastal breeze, beach roads & heritage',
    description: 'Vibrant Ga coastal town blending historic quarters with new seaside apartments along the Beach Road.',
    rentMultiplier: 1.0,
    foodMultiplier: 0.95,
    hustleMultiplier: 1.1,
    trafficBase: 0.76,
    safetyIndex: 72,
    hasBankBranch: true,
    hospitalName: 'LEKMA Hospital Teshie',
    gymName: 'Teshie Beachfront Fitness',
    coords: { x: 78, y: 74 },
  },
  {
    id: 'nungua',
    name: 'Nungua',
    tier: 'middle',
    tagline: 'Junction Mall, coast & commuters',
    description: 'Eastern coastal suburb connecting Teshie and Tema with lively street markets and Junction Mall.',
    rentMultiplier: 1.05,
    foodMultiplier: 0.95,
    hustleMultiplier: 1.12,
    trafficBase: 0.8,
    safetyIndex: 73,
    hasBankBranch: true,
    hospitalName: 'Nungua Polyclinic',
    gymName: 'Nungua Fit Club',
    coords: { x: 89, y: 69 },
  },

  // HIGH-DENSITY / LOWER-INCOME TIER (8)
  {
    id: 'madina',
    name: 'Madina',
    tier: 'high_density',
    tagline: 'Zongo Junction, market & university hustle',
    description: 'Non-stop market energy, student foot traffic near Legon, and fast-moving street commerce.',
    rentMultiplier: 0.65,
    foodMultiplier: 0.65,
    hustleMultiplier: 1.05,
    trafficBase: 0.92,
    safetyIndex: 62,
    hasBankBranch: true,
    hospitalName: 'Madina Kekele Polyclinic',
    gymName: 'Madina Market Iron Gym',
    coords: { x: 67, y: 21 },
  },
  {
    id: 'chorkor',
    name: 'Chorkor',
    tier: 'high_density',
    tagline: 'Fishing shore, kenkey & gritty resilience',
    description: 'Historic coastal fishing community with unbeatable street kenkey, tight alleys, and fierce hustle.',
    rentMultiplier: 0.45,
    foodMultiplier: 0.55,
    hustleMultiplier: 0.85,
    trafficBase: 0.6,
    safetyIndex: 55,
    hasBankBranch: false,
    hospitalName: 'Mamprobi / Korle Bu Clinic',
    gymName: 'Chorkor Boxing & Iron Yard',
    coords: { x: 30, y: 86 },
  },
  {
    id: 'ashaiman',
    name: 'Ashaiman',
    tier: 'high_density',
    tagline: 'Timber market, transport & raw enterprise',
    description: 'Dense industrial-residential powerhouse east of Accra where spare parts, logistics, and trade never sleep.',
    rentMultiplier: 0.5,
    foodMultiplier: 0.6,
    hustleMultiplier: 0.95,
    trafficBase: 0.9,
    safetyIndex: 54,
    hasBankBranch: true,
    hospitalName: 'Ashaiman Polyclinic',
    gymName: 'Ashaiman Heavy Metal Gym',
    coords: { x: 94, y: 38 },
  },
  {
    id: 'kasoa',
    name: 'Kasoa',
    tier: 'high_density',
    tagline: 'Western gateway, sprawling trade & gridlock',
    description: 'Fast-growing western satellite hub famous for huge open-air markets and legendary morning traffic.',
    rentMultiplier: 0.48,
    foodMultiplier: 0.6,
    hustleMultiplier: 0.92,
    trafficBase: 0.96,
    safetyIndex: 57,
    hasBankBranch: true,
    hospitalName: 'Kasoa Polyclinic',
    gymName: 'Kasoa New Market Gym',
    coords: { x: 8, y: 74 },
  },
  {
    id: 'lapaz',
    name: 'Lapaz',
    tier: 'high_density',
    tagline: 'N1 highway energy, food & nightlife',
    description: 'High-octane commercial crossroad on the N1 packed with trotros, phone shops, and late-night grills.',
    rentMultiplier: 0.68,
    foodMultiplier: 0.7,
    hustleMultiplier: 1.08,
    trafficBase: 0.9,
    safetyIndex: 60,
    hasBankBranch: true,
    hospitalName: 'Lapaz Community Hospital',
    gymName: 'Las Palmas Street Gym',
    coords: { x: 32, y: 45 },
  },
  {
    id: 'nima',
    name: 'Nima',
    tier: 'high_density',
    tagline: 'Tight-knit streets, waakye & vibrant culture',
    description: 'Central high-density enclave minutes from Ridge and Airport, renowned for legendary food and brotherhood.',
    rentMultiplier: 0.55,
    foodMultiplier: 0.6,
    hustleMultiplier: 0.98,
    trafficBase: 0.78,
    safetyIndex: 58,
    hasBankBranch: false,
    hospitalName: 'Maamobi General Hospital',
    gymName: 'Nima Youth Fitness',
    coords: { x: 54, y: 59 },
  },
  {
    id: 'circle',
    name: 'Circle',
    tier: 'high_density',
    tagline: 'Kwame Nkrumah Interchange & phone city',
    description: 'The beating transit heart of Accra — electronics markets, bus terminals, and nonstop opportunity.',
    rentMultiplier: 0.72,
    foodMultiplier: 0.7,
    hustleMultiplier: 1.22,
    trafficBase: 0.95,
    safetyIndex: 56,
    hasBankBranch: true,
    hospitalName: 'Adabraka Polyclinic',
    gymName: 'Circle Arena Gym',
    coords: { x: 45, y: 66 },
  },
  {
    id: 'kaneshie',
    name: 'Kaneshie',
    tier: 'high_density',
    tagline: 'Mega market, trotro station & wholesale trade',
    description: 'Major western market and transport terminal connecting central Accra to Dansoman, Lapaz, and Kasoa.',
    rentMultiplier: 0.65,
    foodMultiplier: 0.68,
    hustleMultiplier: 1.1,
    trafficBase: 0.89,
    safetyIndex: 59,
    hasBankBranch: true,
    hospitalName: 'Korle Bu Teaching Hospital (Nearby)',
    gymName: 'Kaneshie Sports Complex Gym',
    coords: { x: 34, y: 63 },
  },
];

export function getNeighborhood(id: string): Neighborhood {
  return NEIGHBORHOODS.find((n) => n.id === id) || NEIGHBORHOODS[0];
}

export function isRushHour(gameHour: number): boolean {
  return (gameHour >= 7 && gameHour <= 9) || (gameHour >= 16 && gameHour <= 19);
}

export function calculateTravelOptions(
  fromId: string,
  toId: string,
  gameHour: number,
  ownedVehicleCategory: string | null,
  vehicleFuelPercent: number,
  dataMb: number,
  extraTraffic = 0,
  fuelPriceMult = 1
): TravelQuote[] {
  const from = getNeighborhood(fromId);
  const to = getNeighborhood(toId);

  const dx = to.coords.x - from.coords.x;
  const dy = to.coords.y - from.coords.y;
  // Approximate km across greater Accra
  const distKm = Math.max(1.8, Math.round((Math.sqrt(dx * dx + dy * dy) * 0.42) * 10) / 10);

  const rushMultiplier = isRushHour(gameHour) ? 1.55 : 1.0;
  const routeCongestion = Math.min(
    1,
    ((from.trafficBase + to.trafficBase) / 2) * (isRushHour(gameHour) ? 1.25 : 0.85) + extraTraffic
  );

  const trafficLabel: TravelQuote['trafficLabel'] =
    routeCongestion > 0.78 ? 'Heavy Gridlock' : routeCongestion > 0.52 ? 'Moderate' : 'Free Flowing';

  const surgeMultiplier = isRushHour(gameHour) ? 1.35 : 1.0;

  const modes: {
    mode: TransportMode;
    label: string;
    speedKmh: number;
    baseFare: number;
    perKm: number;
    congestionImpact: number;
    energyPerKm: number;
    hygienePerKm: number;
    mentalDelta: number;
    safetyNote: string;
  }[] = [
    {
      mode: 'walking',
      label: 'Walking',
      speedKmh: 5,
      baseFare: 0,
      perKm: 0,
      congestionImpact: 0,
      energyPerKm: -3.2,
      hygienePerKm: -2.8,
      mentalDelta: -1,
      safetyNote: 'Free · Heavy stamina & sweat in Accra sun',
    },
    {
      mode: 'trotro',
      label: 'Trotro',
      speedKmh: 24,
      baseFare: 4,
      perKm: 0.75,
      congestionImpact: 0.55,
      energyPerKm: -0.7,
      hygienePerKm: -1.1,
      mentalDelta: -2,
      safetyNote: 'Cheapest motorized transit · Stops frequently',
    },
    {
      mode: 'okada',
      label: 'Okada (Motorbike)',
      speedKmh: 42,
      baseFare: 8,
      perKm: 2.1,
      congestionImpact: 0.12,
      energyPerKm: -0.5,
      hygienePerKm: -1.0,
      mentalDelta: -1,
      safetyNote: 'Cuts through Accra traffic · Higher road risk',
    },
    {
      mode: 'taxi',
      label: 'Dropping Taxi',
      speedKmh: 30,
      baseFare: 15,
      perKm: 3.4,
      congestionImpact: 0.5,
      energyPerKm: -0.2,
      hygienePerKm: -0.3,
      mentalDelta: 1,
      safetyNote: 'Private metered/negotiated cab · Cash or MoMo',
    },
    {
      mode: 'ride_hailing',
      label: 'Ride-Hailing (App)',
      speedKmh: 33,
      baseFare: 14,
      perKm: 3.2,
      congestionImpact: 0.45,
      energyPerKm: -0.1,
      hygienePerKm: 0,
      mentalDelta: 3,
      safetyNote: 'AC comfort · Requires 5 MB mobile data',
    },
    {
      mode: 'private_vehicle',
      label: 'Private Vehicle',
      speedKmh: ownedVehicleCategory === 'bicycle' ? 14 : ownedVehicleCategory === 'okada' ? 44 : 36,
      baseFare: 0,
      perKm: ownedVehicleCategory === 'bicycle' ? 0 : 1.1,
      congestionImpact: ownedVehicleCategory === 'okada' || ownedVehicleCategory === 'bicycle' ? 0.12 : 0.45,
      energyPerKm: ownedVehicleCategory === 'bicycle' ? -1.8 : -0.1,
      hygienePerKm: ownedVehicleCategory === 'bicycle' ? -1.5 : 0,
      mentalDelta: 4,
      safetyNote: 'Drive your own ride · Uses fuel & carries police check chance',
    },
  ];

  return modes.map((m) => {
    let available = true;
    let unavailableReason: string | undefined;

    if (m.mode === 'walking' && distKm > 14) {
      available = false;
      unavailableReason = 'Too far to walk (>14 km)';
    }
    if (m.mode === 'ride_hailing' && dataMb < 5) {
      available = false;
      unavailableReason = 'Need at least 5 MB data';
    }
    if (m.mode === 'private_vehicle') {
      if (!ownedVehicleCategory) {
        available = false;
        unavailableReason = 'No vehicle owned';
      } else if (ownedVehicleCategory !== 'bicycle' && vehicleFuelPercent < 5) {
        available = false;
        unavailableReason = 'Tank empty — refuel first';
      }
    }

    const effectiveSpeed = Math.max(4, m.speedKmh * (1 - routeCongestion * m.congestionImpact));
    // Travel completes in 30-60 real seconds (1s = 1 game min): private vehicle/okada fastest, trotro/walking slower
    const rawSeconds =
      m.mode === 'private_vehicle'
        ? 30 + (distKm / Math.max(12, effectiveSpeed)) * 22
        : m.mode === 'okada'
        ? 31 + (distKm / Math.max(12, effectiveSpeed)) * 24
        : m.mode === 'ride_hailing' || m.mode === 'taxi'
        ? 36 + (distKm / Math.max(10, effectiveSpeed)) * 24
        : 44 + (distKm / Math.max(4, effectiveSpeed)) * 22;
    const durationGameMinutes = Math.max(30, Math.min(60, Math.round(rawSeconds)));

    const rawFare =
      m.mode === 'private_vehicle' || m.mode === 'walking'
        ? 0
        : (m.baseFare + distKm * m.perKm) *
          (m.mode === 'ride_hailing' ? surgeMultiplier : 1) *
          (m.mode === 'taxi' && rushMultiplier > 1 ? 1.2 : 1) *
          fuelPriceMult;

    const fareGhs =
      m.mode === 'trotro'
        ? Math.min(20, Math.max(5, Math.round(rawFare)))
        : Math.round(rawFare);

    return {
      mode: m.mode,
      label: m.label,
      available,
      unavailableReason,
      fareGhs,
      durationGameMinutes,
      realSeconds: durationGameMinutes,
      trafficLabel,
      energyDelta: Math.round(m.energyPerKm * distKm),
      hygieneDelta: Math.round(m.hygienePerKm * distKm),
      mentalDelta: m.mentalDelta,
      safetyNote: `${distKm} km · ${m.safetyNote}`,
    };
  });
}

export interface FoodItem {
  id: string;
  name: string;
  vendorType: string;
  basePriceGhs: number;
  hungerGain: number;
  energyGain: number;
  healthDelta: number;
  fitnessDelta: number;
  mentalDelta: number;
  description: string;
}

export const FOOD_CATALOG: FoodItem[] = [
  {
    id: 'koko_bofrot',
    name: 'Hausa Koko & 4 Bofrot',
    vendorType: 'Morning Roadside Stand',
    basePriceGhs: 15,
    hungerGain: 28,
    energyGain: 14,
    healthDelta: 1,
    fitnessDelta: 0,
    mentalDelta: 3,
    description: 'Warm millet porridge with sweet fried bofrot.',
  },
  {
    id: 'waakye_special',
    name: 'Waakye, Egg, Wele & Gari',
    vendorType: 'Neighborhood Waakye Joint',
    basePriceGhs: 38,
    hungerGain: 60,
    energyGain: 24,
    healthDelta: 3,
    fitnessDelta: 0,
    mentalDelta: 6,
    description: 'Hot rice and beans in leaves with shito, egg, talia, and beef skin.',
  },
  {
    id: 'kenkey_fish',
    name: 'Ga Kenkey & Fried Fish',
    vendorType: 'Coastal Chop Spot',
    basePriceGhs: 30,
    hungerGain: 54,
    energyGain: 20,
    healthDelta: 4,
    fitnessDelta: 1,
    mentalDelta: 4,
    description: 'Two hot balls of kenkey with crispy fried fish and fresh pepper.',
  },
  {
    id: 'kelewele_peanuts',
    name: 'Spicy Kelewele & Peanuts',
    vendorType: 'Evening Street Grill',
    basePriceGhs: 22,
    hungerGain: 28,
    energyGain: 12,
    healthDelta: 0,
    fitnessDelta: -1,
    mentalDelta: 7,
    description: 'Ginger-spiced fried ripe plantain served hot with roasted groundnuts.',
  },
  {
    id: 'jollof_chicken',
    name: 'Smoky Party Jollof & Chicken',
    vendorType: 'Local Diner',
    basePriceGhs: 55,
    hungerGain: 68,
    energyGain: 25,
    healthDelta: 2,
    fitnessDelta: -1,
    mentalDelta: 9,
    description: 'Firewood party jollof rice with spiced chicken, salad, and shito.',
  },
  {
    id: 'banku_tilapia',
    name: 'Banku & Grilled Tilapia',
    vendorType: 'Grill Lounge',
    basePriceGhs: 85,
    hungerGain: 78,
    energyGain: 26,
    healthDelta: 7,
    fitnessDelta: 2,
    mentalDelta: 11,
    description: 'Fresh Volta tilapia grilled on charcoal with hot banku and pepper.',
  },
  {
    id: 'fruit_coconut',
    name: 'Fresh Coconut & Pineapple Bowl',
    vendorType: 'Roadside Fruit Cart',
    basePriceGhs: 18,
    hungerGain: 20,
    energyGain: 16,
    healthDelta: 6,
    fitnessDelta: 2,
    mentalDelta: 4,
    description: 'Cold coconut water and sweet Aburi pineapple slices.',
  },
];

export interface GymOption {
  id: string;
  name: string;
  tier: 'street' | 'standard' | 'luxury';
  basePriceGhs: number;
  fitnessGain: number;
  mentalGain: number;
  healthGain: number;
  energyCost: number;
  hygieneCost: number;
  description: string;
}

export const GYM_CATALOG: GymOption[] = [
  {
    id: 'road_run',
    name: 'Early Morning Street Jog',
    tier: 'street',
    basePriceGhs: 0,
    fitnessGain: 6,
    mentalGain: 5,
    healthGain: 3,
    energyCost: 18,
    hygieneCost: 16,
    description: 'Free cardio session around your neighborhood streets.',
  },
  {
    id: 'iron_yard',
    name: 'Concrete Iron Weights Session',
    tier: 'street',
    basePriceGhs: 15,
    fitnessGain: 11,
    mentalGain: 6,
    healthGain: 4,
    energyCost: 26,
    hygieneCost: 22,
    description: 'Old-school local gym with heavy barbells and high motivation.',
  },
  {
    id: 'ac_fitness',
    name: 'AC Fitness Studio Workout',
    tier: 'standard',
    basePriceGhs: 50,
    fitnessGain: 14,
    mentalGain: 9,
    healthGain: 5,
    energyCost: 22,
    hygieneCost: 12,
    description: 'Treadmills, cable machines, shower access, and chilled water.',
  },
  {
    id: 'executive_spa_gym',
    name: 'Executive Club & Sauna Recovery',
    tier: 'luxury',
    basePriceGhs: 130,
    fitnessGain: 16,
    mentalGain: 15,
    healthGain: 8,
    energyCost: 18,
    hygieneCost: 0,
    description: 'Personal trainer guidance plus eucalyptus steam room.',
  },
];

export interface PharmacyItem {
  id: string;
  name: string;
  basePriceGhs: number;
  healthGain: number;
  hygieneGain: number;
  energyGain: number;
  mentalGain: number;
  description: string;
}

export const PHARMACY_CATALOG: PharmacyItem[] = [
  {
    id: 'painkillers',
    name: 'Paracetamol & Electrolytes',
    basePriceGhs: 18,
    healthGain: 12,
    hygieneGain: 0,
    energyGain: 6,
    mentalGain: 2,
    description: 'Quick relief for Accra heat headaches and fatigue.',
  },
  {
    id: 'malaria_pack',
    name: 'Coartem Anti-Malaria Course',
    basePriceGhs: 48,
    healthGain: 32,
    hygieneGain: 0,
    energyGain: 4,
    mentalGain: 4,
    description: 'Full pharmacy-grade treatment for fever and malaria symptoms.',
  },
  {
    id: 'toiletries_kit',
    name: 'Body Wash, Soap & Deodorant Pack',
    basePriceGhs: 42,
    healthGain: 2,
    hygieneGain: 38,
    energyGain: 0,
    mentalGain: 6,
    description: 'Stay fresh through humid commutes and long work shifts.',
  },
  {
    id: 'multivitamins',
    name: 'Immune & Stress Multivitamins',
    basePriceGhs: 65,
    healthGain: 16,
    hygieneGain: 0,
    energyGain: 14,
    mentalGain: 8,
    description: 'Daily micronutrients for sustained hustle stamina.',
  },
];

export interface HospitalService {
  id: string;
  name: string;
  basePriceGhs: number;
  healthGain: number;
  mentalGain: number;
  energyGain: number;
  description: string;
}

export const HOSPITAL_CATALOG: HospitalService[] = [
  {
    id: 'opd_checkup',
    name: 'OPD Consultation & Labs',
    basePriceGhs: 120,
    healthGain: 35,
    mentalGain: 5,
    energyGain: 8,
    description: 'Blood pressure, malaria test, and doctor consultation (50% off with NHIS).',
  },
  {
    id: 'emergency_drip',
    name: 'IV Hydration & Full Recovery',
    basePriceGhs: 280,
    healthGain: 65,
    mentalGain: 8,
    energyGain: 30,
    description: 'Rapid clinical stabilization for exhaustion or severe illness (50% off with NHIS).',
  },
  {
    id: 'mental_counseling',
    name: 'Clinical Therapy & Stress Care',
    basePriceGhs: 180,
    healthGain: 8,
    mentalGain: 42,
    energyGain: 10,
    description: 'Confidential wellness session to beat burnout and city pressure (50% off with NHIS).',
  },
];

export const JOBS_CATALOG: JobOption[] = [
  {
    id: 'shop_attendant',
    title: 'Provision Shop Attendant',
    employer: 'Accra Retail Mart',
    neighborhoodId: 'madina',
    tierRequired: 'any',
    shiftPayGhs: 85,
    shiftDurationGameMinutes: 40,
    energyCost: 22,
    requiresTin: false,
    description: 'Manage shelves, mobile money till, and customer service.',
  },
  {
    id: 'call_center',
    title: 'Telecom Support Specialist',
    employer: 'Circle Connect BPO',
    neighborhoodId: 'circle',
    tierRequired: 'any',
    shiftPayGhs: 145,
    shiftDurationGameMinutes: 45,
    energyCost: 24,
    requiresTin: true,
    minSkill: { key: 'charisma', level: 2 },
    description: 'Handle customer queries and MoMo support tickets in central Accra.',
  },
  {
    id: 'logistics_coord',
    title: 'Dispatch & Fleet Coordinator',
    employer: 'Spintex Freight Ltd',
    neighborhoodId: 'spintex',
    tierRequired: 'any',
    shiftPayGhs: 195,
    shiftDurationGameMinutes: 50,
    energyCost: 25,
    requiresTin: true,
    minSkill: { key: 'businessAcumen', level: 2 },
    description: 'Route delivery vans along the Tema Motorway and Accra depots.',
  },
  {
    id: 'junior_dev',
    title: 'Fintech Software Associate',
    employer: 'Osu / Labone Labs',
    neighborhoodId: 'labone',
    tierRequired: 'any',
    shiftPayGhs: 320,
    shiftDurationGameMinutes: 50,
    energyCost: 26,
    requiresTin: true,
    minSkill: { key: 'techLiteracy', level: 3 },
    description: 'Build payment APIs and merchant dashboards in Labone.',
  },
  {
    id: 'bank_analyst',
    title: 'Corporate Banking Analyst',
    employer: 'Ridge Meridian Bank',
    neighborhoodId: 'ridge',
    tierRequired: 'any',
    shiftPayGhs: 440,
    shiftDurationGameMinutes: 55,
    energyCost: 28,
    requiresTin: true,
    minSkill: { key: 'businessAcumen', level: 4 },
    description: 'Structure SME loans and treasury investments on Independence Avenue.',
  },
];

export const HUSTLES_CATALOG: HustleOption[] = [
  {
    id: 'table_top_selling',
    title: 'Table-Top Selling (Sobolo, Airtime & Snacks)',
    category: 'Street',
    payoutMin: 80,
    payoutMax: 145,
    energyCost: 15,
    hygieneCost: 10,
    cooldownGameMinutes: 20,
    description: 'Sell chilled drinks, recharge cards, and snacks on a busy street corner.',
  },
  {
    id: 'food_vending',
    title: 'Street Food Vending (Kelewele & Waakye)',
    category: 'Street',
    payoutMin: 95,
    payoutMax: 185,
    energyCost: 20,
    hygieneCost: 14,
    cooldownGameMinutes: 30,
    description: 'Serve hot evening food trays to workers and students.',
  },
  {
    id: 'parcel_delivery',
    title: 'Express Parcel & Errand Delivery',
    category: 'Transport',
    payoutMin: 110,
    payoutMax: 215,
    energyCost: 18,
    hygieneCost: 10,
    cooldownGameMinutes: 28,
    description: 'Drop urgent packages across Accra. Pays extra if you own an Okada or Car.',
  },
  {
    id: 'mobile_hairdressing',
    title: 'Mobile Hairdressing & Barber Calls',
    category: 'Service',
    payoutMin: 120,
    payoutMax: 225,
    energyCost: 20,
    hygieneCost: 8,
    cooldownGameMinutes: 35,
    description: 'Do home-service braids, fades, and retwists for clients.',
  },
  {
    id: 'street_photography',
    title: 'Event & Street Photography',
    category: 'Digital',
    payoutMin: 135,
    payoutMax: 245,
    energyCost: 18,
    hygieneCost: 5,
    cooldownGameMinutes: 40,
    description: 'Take crisp photos at birthdays, dinners, and weekend hangouts.',
  },
  {
    id: 'freelance_design',
    title: 'Phone Freelancing (Flyers & Social Pages)',
    category: 'Digital',
    payoutMin: 155,
    payoutMax: 250,
    energyCost: 20,
    hygieneCost: 2,
    requiresDataMb: 25,
    cooldownGameMinutes: 50,
    description: 'Make flyers, simple sites, and posts for Accra shops. Uses 25 MB data.',
  },
  {
    id: 'makola_trading',
    title: 'Makola & Circle Wholesale Trading',
    category: 'Commerce',
    payoutMin: 260,
    payoutMax: 480,
    capitalRequiredGhs: 150,
    energyCost: 22,
    hygieneCost: 10,
    cooldownGameMinutes: 45,
    description: 'Buy wholesale goods for GH₵ 150 and sell fast for tidy profit.',
  },
  {
    id: 'mini_importation',
    title: 'Mini-Importation Pre-Order Drops',
    category: 'Commerce',
    payoutMin: 340,
    payoutMax: 620,
    capitalRequiredGhs: 200,
    energyCost: 16,
    hygieneCost: 3,
    requiresDataMb: 20,
    cooldownGameMinutes: 60,
    description: 'Put in GH₵ 200 to bring in hot gadgets and sneakers via WhatsApp orders.',
  },
];

export const BUSINESS_CATALOG: BusinessTemplate[] = [
  {
    id: 'provision_stand',
    name: 'Table-Top Provision Shop',
    category: 'Retail',
    businessGroup: 'retail',
    tierLabel: 'Small-Scale',
    cycleDurationGameMinutes: 120,
    startupCostGhs: 3000,
    premisesBuyExtraGhs: 14000,
    hourlyGrossGhs: 290,
    hourlyUpkeepGhs: 55,
    hourlyPremisesRentGhs: 20,
    requiresTin: false,
    description: 'Neighborhood shop selling sachet water, milk, Milo, bread, and airtime.',
  },
  {
    id: 'restaurant_chopbar',
    name: 'Mama Ama Chop Bar & Waakye',
    category: 'Restaurant',
    businessGroup: 'food_nightlife',
    tierLabel: 'Small-Scale',
    cycleDurationGameMinutes: 120,
    startupCostGhs: 5200,
    premisesBuyExtraGhs: 22000,
    hourlyGrossGhs: 450,
    hourlyUpkeepGhs: 85,
    hourlyPremisesRentGhs: 30,
    requiresTin: false,
    description: 'Busy local food spot serving hot jollof, waakye, and tilapia all day.',
  },
  {
    id: 'barbershop',
    name: 'FreshCut Corner Barbershop',
    category: 'Barbershop',
    businessGroup: 'services',
    tierLabel: 'Small-Scale',
    cycleDurationGameMinutes: 120,
    startupCostGhs: 7800,
    premisesBuyExtraGhs: 26000,
    hourlyGrossGhs: 610,
    hourlyUpkeepGhs: 115,
    hourlyPremisesRentGhs: 35,
    requiresTin: true,
    description: 'Clean barber chairs with steady evening and weekend fades.',
  },
  {
    id: 'mini_mart',
    name: 'Accra Corner Mini-Mart',
    category: 'Mini-Mart',
    businessGroup: 'retail',
    tierLabel: 'Mid-Tier',
    cycleDurationGameMinutes: 180,
    startupCostGhs: 11500,
    premisesBuyExtraGhs: 38000,
    hourlyGrossGhs: 650,
    hourlyUpkeepGhs: 150,
    hourlyPremisesRentGhs: 45,
    requiresTin: true,
    description: 'Air-conditioned cold store and groceries for busy neighborhood estates.',
  },
  {
    id: 'beauty_salon',
    name: 'AfroGlow Spa & Hair Salon',
    category: 'Salon & Spa',
    businessGroup: 'services',
    tierLabel: 'Mid-Tier',
    cycleDurationGameMinutes: 180,
    startupCostGhs: 14500,
    premisesBuyExtraGhs: 42000,
    hourlyGrossGhs: 760,
    hourlyUpkeepGhs: 175,
    hourlyPremisesRentGhs: 45,
    requiresTin: true,
    description: 'Braiding, wigs, facials, and bridal hair styling in one clean studio.',
  },
  {
    id: 'clothing_store',
    name: 'Accra Drip Fashion Shop',
    category: 'Clothing Store',
    businessGroup: 'retail',
    tierLabel: 'Mid-Tier',
    cycleDurationGameMinutes: 180,
    startupCostGhs: 17500,
    premisesBuyExtraGhs: 48000,
    hourlyGrossGhs: 880,
    hourlyUpkeepGhs: 205,
    hourlyPremisesRentGhs: 50,
    requiresTin: true,
    description: 'Fresh streetwear, neat kaftans, and handwoven kente outfits.',
  },
  {
    id: 'delivery_company',
    name: 'SwiftAccra Delivery Riders',
    category: 'Delivery Company',
    businessGroup: 'transport_energy',
    tierLabel: 'Mid-Tier',
    cycleDurationGameMinutes: 180,
    startupCostGhs: 21500,
    premisesBuyExtraGhs: 52000,
    hourlyGrossGhs: 1020,
    hourlyUpkeepGhs: 240,
    hourlyPremisesRentGhs: 50,
    requiresTin: true,
    description: 'Fast dispatch riders dropping shop orders and food across town.',
  },
  {
    id: 'community_pharmacy',
    name: 'GoldCross Community Pharmacy',
    category: 'Pharmacy',
    businessGroup: 'services',
    tierLabel: 'Mid-Tier',
    cycleDurationGameMinutes: 180,
    startupCostGhs: 25000,
    premisesBuyExtraGhs: 65000,
    hourlyGrossGhs: 1160,
    hourlyUpkeepGhs: 265,
    hourlyPremisesRentGhs: 60,
    requiresTin: true,
    requiresBusinessReg: true,
    description: 'Licensed medicine shop with malaria tests and everyday health supplies.',
  },
  {
    id: 'supermarket',
    name: 'Accra Central Supermarket',
    category: 'Supermarket',
    businessGroup: 'retail',
    tierLabel: 'Major Enterprise',
    cycleDurationGameMinutes: 240,
    startupCostGhs: 45000,
    premisesBuyExtraGhs: 110000,
    hourlyGrossGhs: 1480,
    hourlyUpkeepGhs: 380,
    hourlyPremisesRentGhs: 80,
    requiresTin: true,
    requiresBusinessReg: true,
    description: 'Big multi-aisle store selling food, drinks, home items, and electronics.',
  },
  {
    id: 'transport_fleet',
    name: 'MetroLink Trotro & Bus Co.',
    category: 'Transport Fleet',
    businessGroup: 'transport_energy',
    tierLabel: 'Major Enterprise',
    cycleDurationGameMinutes: 240,
    startupCostGhs: 65000,
    premisesBuyExtraGhs: 145000,
    hourlyGrossGhs: 1950,
    hourlyUpkeepGhs: 520,
    hourlyPremisesRentGhs: 95,
    requiresTin: true,
    requiresBusinessReg: true,
    description: 'Busy trotro and coaster bus lines running Circle, Madina, and Tema.',
  },
  {
    id: 'fine_dining',
    name: 'Labone Signature Restaurant',
    category: 'Fine Dining',
    businessGroup: 'food_nightlife',
    tierLabel: 'Major Enterprise',
    cycleDurationGameMinutes: 240,
    startupCostGhs: 78000,
    premisesBuyExtraGhs: 175000,
    hourlyGrossGhs: 2250,
    hourlyUpkeepGhs: 610,
    hourlyPremisesRentGhs: 110,
    requiresTin: true,
    requiresBusinessReg: true,
    description: 'Top dining spot for business lunches, birthdays, and evening grills.',
  },
  {
    id: 'entertainment_house',
    name: 'Osu Rooftop Club & Lounge',
    category: 'Nightclub',
    businessGroup: 'food_nightlife',
    tierLabel: 'Major Enterprise',
    cycleDurationGameMinutes: 240,
    startupCostGhs: 115000,
    premisesBuyExtraGhs: 240000,
    hourlyGrossGhs: 2950,
    hourlyUpkeepGhs: 820,
    hourlyPremisesRentGhs: 145,
    requiresTin: true,
    requiresBusinessReg: true,
    description: 'Live DJs, VIP tables, and weekend shows bringing big spenders.',
  },
  {
    id: 'tech_company',
    name: 'GoldCoast Tech & Payment Hub',
    category: 'Tech & Telecom',
    businessGroup: 'services',
    tierLabel: 'Major Enterprise',
    cycleDurationGameMinutes: 300,
    startupCostGhs: 145000,
    premisesBuyExtraGhs: 260000,
    hourlyGrossGhs: 3250,
    hourlyUpkeepGhs: 840,
    hourlyPremisesRentGhs: 130,
    requiresTin: true,
    requiresBusinessReg: true,
    description: 'Builds mobile apps, shop tills, and internet tools in Accra.',
  },
  {
    id: 'fuel_station',
    name: 'BlackStar Fuel Station',
    category: 'Fuel Station',
    businessGroup: 'transport_energy',
    tierLabel: 'Major Enterprise',
    cycleDurationGameMinutes: 240,
    startupCostGhs: 175000,
    premisesBuyExtraGhs: 320000,
    hourlyGrossGhs: 4100,
    hourlyUpkeepGhs: 1150,
    hourlyPremisesRentGhs: 180,
    requiresTin: true,
    requiresBusinessReg: true,
    description: '24/7 roadside fuel pumps, oil change bay, and snack shop.',
  },
  {
    id: 'real_estate_firm',
    name: 'PrimeAccra Property Agency',
    category: 'Real Estate',
    businessGroup: 'services',
    tierLabel: 'Major Enterprise',
    cycleDurationGameMinutes: 240,
    startupCostGhs: 210000,
    premisesBuyExtraGhs: 350000,
    hourlyGrossGhs: 4650,
    hourlyUpkeepGhs: 1200,
    hourlyPremisesRentGhs: 190,
    requiresTin: true,
    requiresBusinessReg: true,
    description: 'Earns big agent fees renting and selling homes in East Legon and Airport.',
  },
  {
    id: 'boutique_hotel',
    name: 'Labone Palms Hotel & Resort',
    category: 'Hotel',
    businessGroup: 'food_nightlife',
    tierLabel: 'Major Enterprise',
    cycleDurationGameMinutes: 300,
    startupCostGhs: 260000,
    premisesBuyExtraGhs: 440000,
    hourlyGrossGhs: 5100,
    hourlyUpkeepGhs: 1450,
    hourlyPremisesRentGhs: 220,
    requiresTin: true,
    requiresBusinessReg: true,
    description: 'Luxury rooms, poolside bar, and meeting halls for travelers.',
  },
  {
    id: 'construction_firm',
    name: 'Atlas Building & Roadworks Ltd',
    category: 'Construction',
    businessGroup: 'transport_energy',
    tierLabel: 'Major Enterprise',
    cycleDurationGameMinutes: 300,
    startupCostGhs: 320000,
    premisesBuyExtraGhs: 520000,
    hourlyGrossGhs: 6200,
    hourlyUpkeepGhs: 1750,
    hourlyPremisesRentGhs: 260,
    requiresTin: true,
    requiresBusinessReg: true,
    description: 'Big building contracts, road paving, and gated estate projects.',
  },
];

export const PROPERTY_CATALOG: PropertyOption[] = [
  {
    id: 'chorkor_single',
    name: 'Chorkor Single Room',
    neighborhoodId: 'chorkor',
    type: 'Single Room',
    weeklyRentGhs: 120,
    buyPriceGhs: 22000,
    energyRegenBonus: 1.0,
    hygieneRegenBonus: 0.85,
    mentalBonus: 0,
    description: 'Simple single room with shared compound tap and low rent.',
  },
  {
    id: 'nima_compound',
    name: 'Nima Compound House Room',
    neighborhoodId: 'nima',
    type: 'Compound House',
    weeklyRentGhs: 165,
    buyPriceGhs: 36000,
    energyRegenBonus: 1.04,
    hygieneRegenBonus: 0.95,
    mentalBonus: 1,
    description: 'Lively shared courtyard close to central Accra markets.',
  },
  {
    id: 'madina_single',
    name: 'Madina Self-Contained Studio',
    neighborhoodId: 'madina',
    type: 'Self-Contained',
    weeklyRentGhs: 210,
    buyPriceGhs: 48000,
    energyRegenBonus: 1.08,
    hygieneRegenBonus: 1.05,
    mentalBonus: 2,
    description: 'Private bath and small kitchen right near Madina station.',
  },
  {
    id: 'spintex_2bed',
    name: 'Spintex 2-Bedroom Court Flat',
    neighborhoodId: 'spintex',
    type: 'Apartment',
    weeklyRentGhs: 550,
    buyPriceGhs: 165000,
    energyRegenBonus: 1.25,
    hygieneRegenBonus: 1.2,
    mentalBonus: 5,
    description: 'Neat walled flat with steady water tank and AC ready.',
  },
  {
    id: 'labone_townhouse',
    name: 'Labone Boutique Townhouse',
    neighborhoodId: 'labone',
    type: 'Townhouse',
    weeklyRentGhs: 1600,
    buyPriceGhs: 540000,
    energyRegenBonus: 1.4,
    hygieneRegenBonus: 1.35,
    mentalBonus: 8,
    description: 'Modern townhouse steps from Labone cafes and restaurants.',
  },
  {
    id: 'cantonments_detached',
    name: 'Cantonments 4-Bed Detached House',
    neighborhoodId: 'cantonments',
    type: 'Detached House',
    weeklyRentGhs: 2500,
    buyPriceGhs: 980000,
    energyRegenBonus: 1.5,
    hygieneRegenBonus: 1.45,
    mentalBonus: 10,
    description: 'Spacious walled home with boys quarters on calm embassy streets.',
  },
  {
    id: 'airport_commercial',
    name: 'Airport Commercial Plaza Unit',
    neighborhoodId: 'airport_residential',
    type: 'Commercial Property',
    weeklyRentGhs: 3800,
    buyPriceGhs: 1450000,
    energyRegenBonus: 1.2,
    hygieneRegenBonus: 1.2,
    mentalBonus: 6,
    description: 'Prime office/shop space built to rent out to rich Accra companies.',
  },
  {
    id: 'east_legon_mansion',
    name: 'East Legon Luxury Mansion',
    neighborhoodId: 'east_legon',
    type: 'Luxury Mansion',
    weeklyRentGhs: 4500,
    buyPriceGhs: 1850000,
    energyRegenBonus: 1.65,
    hygieneRegenBonus: 1.55,
    mentalBonus: 13,
    description: 'Big 5-bedroom mansion with swimming pool, standby power, and gatehouse.',
  },
];

export const VEHICLE_CATALOG: VehicleOption[] = [
  // --- EVERYDAY LIVING ---
  {
    id: 'city_bicycle',
    name: 'Commuter Road Bicycle',
    category: 'bicycle',
    vehicleGroup: 'everyday',
    conditionLabel: 'New Showroom',
    initialConditionPercent: 100,
    priceGhs: 950,
    speedMultiplier: 1.0,
    fuelCapacity: 0,
    fuelCostPerKm: 0,
    prestige: 2,
    commercialHourlyGrossGhs: 0,
    description: 'Zero fuel needed. Great for short rides and staying fit.',
  },
  {
    id: 'used_hatchback',
    name: 'Kia Picanto / Hyundai i10 (Used)',
    category: 'car',
    vehicleGroup: 'everyday',
    conditionLabel: 'Home-Used (Second-Hand)',
    initialConditionPercent: 75,
    priceGhs: 24000,
    speedMultiplier: 1.22,
    fuelCapacity: 100,
    fuelCostPerKm: 0.95,
    prestige: 15,
    commercialHourlyGrossGhs: 220,
    description: 'Affordable home-used city car that sips fuel in Accra traffic.',
  },
  {
    id: 'toyota_corolla_used',
    name: 'Toyota Corolla 2016 (Used)',
    category: 'car',
    vehicleGroup: 'everyday',
    conditionLabel: 'Home-Used (Second-Hand)',
    initialConditionPercent: 78,
    priceGhs: 55000,
    speedMultiplier: 1.28,
    fuelCapacity: 100,
    fuelCostPerKm: 1.25,
    prestige: 24,
    commercialHourlyGrossGhs: 320,
    description: 'Reliable home-used car. Great for daily driving or Bolt/Uber work.',
  },
  {
    id: 'toyota_corolla_2019',
    name: 'Toyota Corolla 2022 (New)',
    category: 'car',
    vehicleGroup: 'everyday',
    conditionLabel: 'New Showroom',
    initialConditionPercent: 100,
    priceGhs: 165000,
    speedMultiplier: 1.35,
    fuelCapacity: 100,
    fuelCostPerKm: 1.15,
    prestige: 34,
    commercialHourlyGrossGhs: 480,
    description: 'Fresh showroom car with cold AC for smooth daily driving.',
  },
  {
    id: 'family_crossover',
    name: 'Honda CR-V Family SUV',
    category: 'suv',
    vehicleGroup: 'everyday',
    conditionLabel: 'New Showroom',
    initialConditionPercent: 100,
    priceGhs: 245000,
    speedMultiplier: 1.37,
    fuelCapacity: 100,
    fuelCostPerKm: 1.45,
    prestige: 44,
    commercialHourlyGrossGhs: 580,
    description: 'Roomy 5-seater family car built for Spintex roads and school runs.',
  },

  // --- LUXURY ---
  {
    id: 'toyota_hilux_pickup',
    name: 'Toyota Hilux 4x4 Pickup',
    category: 'pickup',
    vehicleGroup: 'luxury',
    conditionLabel: 'New Showroom',
    initialConditionPercent: 100,
    priceGhs: 340000,
    speedMultiplier: 1.36,
    fuelCapacity: 100,
    fuelCostPerKm: 1.7,
    prestige: 56,
    commercialHourlyGrossGhs: 720,
    description: 'Tough 4x4 pickup raising respect at sites and estates.',
  },
  {
    id: 'luxury_sports_coupe',
    name: 'BMW M440i Gran Coupe',
    category: 'luxury',
    vehicleGroup: 'luxury',
    conditionLabel: 'New Showroom',
    initialConditionPercent: 100,
    priceGhs: 520000,
    speedMultiplier: 1.46,
    fuelCapacity: 100,
    fuelCostPerKm: 2.0,
    prestige: 74,
    commercialHourlyGrossGhs: 860,
    description: 'Fast luxury car turning heads outside Osu and Airport lounges.',
  },
  {
    id: 'land_cruiser_suv',
    name: 'Toyota Land Cruiser V8 SUV',
    category: 'suv',
    vehicleGroup: 'luxury',
    conditionLabel: 'New Showroom',
    initialConditionPercent: 100,
    priceGhs: 680000,
    speedMultiplier: 1.42,
    fuelCapacity: 100,
    fuelCostPerKm: 2.1,
    prestige: 82,
    commercialHourlyGrossGhs: 1050,
    description: 'Classic Accra big-boss SUV loved by CEOs and chiefs.',
  },
  {
    id: 'mercedes_gwagon',
    name: 'Mercedes-Benz G63 AMG',
    category: 'luxury',
    vehicleGroup: 'luxury',
    conditionLabel: 'New Showroom',
    initialConditionPercent: 100,
    priceGhs: 1650000,
    speedMultiplier: 1.48,
    fuelCapacity: 100,
    fuelCostPerKm: 2.6,
    prestige: 98,
    commercialHourlyGrossGhs: 1600,
    description: 'Top East Legon dream car respected at every VIP gate.',
  },

  // --- COMMERCIAL / BUSINESS FLEET ---
  {
    id: 'bajaj_okada_used',
    name: 'Bajaj Boxer Okada (Used)',
    category: 'okada',
    vehicleGroup: 'commercial',
    conditionLabel: 'Home-Used (Second-Hand)',
    initialConditionPercent: 74,
    priceGhs: 9500,
    speedMultiplier: 1.35,
    fuelCapacity: 100,
    fuelCostPerKm: 0.55,
    prestige: 6,
    commercialHourlyGrossGhs: 160,
    description: 'Cheap work motorbike. Put a rider on it to earn steady cash.',
  },
  {
    id: 'bajaj_okada',
    name: 'Bajaj Boxer Okada Bike (New)',
    category: 'okada',
    vehicleGroup: 'commercial',
    conditionLabel: 'New Showroom',
    initialConditionPercent: 100,
    priceGhs: 14500,
    speedMultiplier: 1.4,
    fuelCapacity: 100,
    fuelCostPerKm: 0.5,
    prestige: 10,
    commercialHourlyGrossGhs: 220,
    description: 'Brand-new dispatch bike cutting fast through Accra traffic.',
  },
  {
    id: 'sprinter_trotro_used',
    name: 'Mercedes Sprinter Trotro Bus',
    category: 'trotro',
    vehicleGroup: 'commercial',
    conditionLabel: 'Home-Used (Second-Hand)',
    initialConditionPercent: 70,
    priceGhs: 120000,
    speedMultiplier: 1.15,
    fuelCapacity: 100,
    fuelCostPerKm: 1.8,
    prestige: 18,
    commercialHourlyGrossGhs: 540,
    description: 'Put a driver on it to run Circle–Madina–Tema passenger trips.',
  },
  {
    id: 'delivery_van_commercial',
    name: 'Ford Transit Delivery Van',
    category: 'commercial',
    vehicleGroup: 'commercial',
    conditionLabel: 'New Showroom',
    initialConditionPercent: 100,
    priceGhs: 145000,
    speedMultiplier: 1.24,
    fuelCapacity: 100,
    fuelCostPerKm: 1.5,
    prestige: 22,
    commercialHourlyGrossGhs: 640,
    description: 'Closed cargo van built for shop deliveries and bulk errands.',
  },
  {
    id: 'kia_bongo_commercial',
    name: 'Kia Bongo Cargo Truck',
    category: 'commercial',
    vehicleGroup: 'commercial',
    conditionLabel: 'Home-Used (Second-Hand)',
    initialConditionPercent: 76,
    priceGhs: 180000,
    speedMultiplier: 1.12,
    fuelCapacity: 100,
    fuelCostPerKm: 1.9,
    prestige: 24,
    commercialHourlyGrossGhs: 780,
    description: 'Carries heavy goods from Tema Harbour, Spintex, and Makola.',
  },
  {
    id: 'executive_shuttle_commercial',
    name: 'Toyota Hiace VIP Shuttle Bus',
    category: 'commercial',
    vehicleGroup: 'commercial',
    conditionLabel: 'New Showroom',
    initialConditionPercent: 100,
    priceGhs: 295000,
    speedMultiplier: 1.3,
    fuelCapacity: 100,
    fuelCostPerKm: 1.85,
    prestige: 48,
    commercialHourlyGrossGhs: 1080,
    description: 'Cold AC airport & corporate shuttle bus paying big fleet returns.',
  },
];

export const BOUTIQUE_CATALOG: BoutiqueItem[] = [
  {
    id: 'item_casual_polo',
    name: 'Accra Weekend Polo & Chinos',
    category: 'Outfit',
    outfitValue: 'Casual Polo',
    priceGhs: 180,
    charismaBoost: 1,
    mentalBoost: 5,
    description: 'Clean, breathable fit for everyday errands and casual hangouts.',
  },
  {
    id: 'item_streetwear',
    name: 'Osu Streetwear Bomber Set',
    category: 'Outfit',
    outfitValue: 'Streetwear',
    priceGhs: 340,
    charismaBoost: 2,
    mentalBoost: 8,
    description: 'Bold contemporary Accra street fashion.',
  },
  {
    id: 'item_corporate',
    name: 'Ridge Executive Tailored Suit',
    category: 'Outfit',
    outfitValue: 'Corporate',
    priceGhs: 780,
    charismaBoost: 3,
    mentalBoost: 10,
    description: 'Sharp boardroom tailoring that boosts interview & banking credibility.',
  },
  {
    id: 'item_kaftan',
    name: 'Embroidered Luxury Kaftan',
    category: 'Outfit',
    outfitValue: 'Kaftan',
    priceGhs: 620,
    charismaBoost: 3,
    mentalBoost: 12,
    description: 'Crisp Friday wear with gold-thread neckline embroidery.',
  },
  {
    id: 'item_kente_formal',
    name: 'Royal Handwoven Kente Ensemble',
    category: 'Outfit',
    outfitValue: 'Kente Formal',
    priceGhs: 1650,
    charismaBoost: 5,
    mentalBoost: 18,
    description: 'Heirloom Ghanaian Kente craftsmanship for top-tier prestige.',
  },
  {
    id: 'item_cologne',
    name: 'Signature Oud & Shea Grooming Kit',
    category: 'Grooming',
    priceGhs: 210,
    charismaBoost: 1,
    mentalBoost: 10,
    description: 'Instant confidence and hygiene refresh.',
  },
];

export const INVESTMENT_PRODUCTS = [
  {
    id: 'tbill_91',
    name: 'Bank of Ghana 91-Day T-Bill',
    annualRatePercent: 24,
    minDepositGhs: 200,
    risk: 'Low Risk · Sovereign',
    description: 'Steady cedi yield backed by government treasury bills.',
  },
  {
    id: 'accra_logistics_fund',
    name: 'Accra Urban Logistics Co-op',
    annualRatePercent: 36,
    minDepositGhs: 500,
    risk: 'Moderate · Mobility',
    description: 'Finances commercial delivery vans and cold-chain routes.',
  },
  {
    id: 'east_legon_reit',
    name: 'Greater Accra Prime Real Estate Trust',
    annualRatePercent: 42,
    minDepositGhs: 2000,
    risk: 'Growth · Property',
    description: 'Fractional stake in commercial developments across Airport & East Legon.',
  },
];

export const LOAN_PRODUCTS = [
  {
    id: 'quick_momo_loan',
    lenderName: 'Akanbi Micro-Credit',
    amountGhs: 1200,
    interestRatePercent: 12,
    installments: 4,
    minCreditScore: 450,
    description: 'Fast emergency cash paid back over 4 easy cycles.',
  },
  {
    id: 'sme_growth_loan',
    lenderName: 'Meridian Bank Shop Loan',
    amountGhs: 8500,
    interestRatePercent: 16,
    installments: 6,
    minCreditScore: 580,
    description: 'Money to open a shop or buy a delivery bike.',
  },
  {
    id: 'executive_asset_loan',
    lenderName: 'Gold Coast Prime Loan',
    amountGhs: 45000,
    interestRatePercent: 15,
    installments: 8,
    minCreditScore: 680,
    description: 'Big loan for houses, cars, and larger companies.',
  },
];

export const BODYGUARD_CATALOG: BodyguardTier[] = [
  {
    id: 'guard_street',
    name: 'Kofi "Iron" Street Watch',
    feePerCycleGhs: 180,
    protectionPercent: 75,
    respectBonus: 2,
    description: 'Keeps pickpockets away when you walk through busy markets with cash.',
  },
  {
    id: 'guard_bouncer',
    name: 'Osu VIP Club Bouncer',
    feePerCycleGhs: 450,
    protectionPercent: 90,
    respectBonus: 5,
    description: 'Tough private guard who walks with you day and night across Accra.',
  },
  {
    id: 'guard_escort',
    name: 'Executive Close-Protection Team',
    feePerCycleGhs: 1100,
    protectionPercent: 99,
    respectBonus: 10,
    description: 'Two trained guards keeping your cash and family completely safe.',
  },
];

export const HANGOUT_CATALOG: HangoutOption[] = [
  {
    id: 'labadi_beach',
    title: 'Labadi Beach Horse Ride & Grill',
    locationLabel: 'Labadi Beachfront',
    costGhs: 120,
    mentalGain: 18,
    reputationGain: 3,
    followersGain: 25,
    energyCost: 14,
    cooldownGameMinutes: 90,
    description: 'Catch fresh sea breeze, roasted tilapia, and beach drums with friends.',
  },
  {
    id: 'osu_vip_table',
    title: 'Osu Oxford Street VIP Table',
    locationLabel: 'Osu / Labone Nightlife',
    costGhs: 480,
    mentalGain: 26,
    reputationGain: 8,
    followersGain: 85,
    energyCost: 18,
    cooldownGameMinutes: 120,
    description: 'Book a chilled bottle table with Afrobeats DJs and big Accra faces.',
  },
  {
    id: 'east_legon_lounge',
    title: 'East Legon Sky Lounge Hangout',
    locationLabel: 'East Legon Lagos Ave',
    costGhs: 950,
    mentalGain: 34,
    reputationGain: 14,
    followersGain: 160,
    energyCost: 12,
    cooldownGameMinutes: 150,
    description: 'Top-floor cocktails and networking with wealthy business owners.',
  },
];

export const PREMIER_LEAGUE_MATCHES = [
  {
    id: 'hearts_kotoko',
    matchLabel: 'Hearts of Oak vs Asante Kotoko',
    homePick: 'Hearts Win',
    homeOdds: 2.3,
    drawPick: 'Draw',
    drawOdds: 2.9,
    awayPick: 'Kotoko Win',
    awayOdds: 2.2,
  },
  {
    id: 'medeama_aduana',
    matchLabel: 'Medeama SC vs Aduana Stars',
    homePick: 'Medeama Win',
    homeOdds: 1.95,
    drawPick: 'Draw',
    drawOdds: 3.1,
    awayPick: 'Aduana Win',
    awayOdds: 2.75,
  },
  {
    id: 'great_olympics_legon',
    matchLabel: 'Great Olympics vs Legon Cities',
    homePick: 'Olympics Win',
    homeOdds: 2.1,
    drawPick: 'Draw',
    drawOdds: 2.85,
    awayPick: 'Legon Win',
    awayOdds: 2.5,
  },
];

export function getRarityTier(priceGhs: number): {
  tier: RarityTier;
  label: string;
  badgeClass: string;
  cardBorderClass: string;
} {
  if (priceGhs >= 450000) {
    return {
      tier: 'diamond',
      label: 'Diamond',
      badgeClass: 'bg-cyan-100 text-cyan-800 border-cyan-400',
      cardBorderClass: 'border-2 border-cyan-400 shadow-[0_6px_20px_-6px_rgba(34,211,238,0.45)]',
    };
  }
  if (priceGhs >= 85000) {
    return {
      tier: 'gold',
      label: 'Gold',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-400',
      cardBorderClass: 'border-2 border-amber-400 shadow-[0_6px_18px_-6px_rgba(245,158,11,0.4)]',
    };
  }
  if (priceGhs >= 14000) {
    return {
      tier: 'silver',
      label: 'Silver',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
      cardBorderClass: 'border-2 border-slate-300 shadow-[0_4px_14px_-6px_rgba(100,116,139,0.3)]',
    };
  }
  return {
    tier: 'bronze',
    label: 'Bronze',
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
    cardBorderClass: 'border-2 border-orange-300/80 shadow-[0_4px_12px_-6px_rgba(234,88,12,0.25)]',
  };
}

export function getPlayerRank(netWorthGhs: number, businessesCount: number, industriesCount: number): {
  level: number;
  title: string;
  nextGoalGhs: number;
  progressPercent: number;
  badgeColor: string;
} {
  const score = netWorthGhs + businessesCount * 15000 + industriesCount * 120000;
  if (score >= 5000000) {
    return {
      level: 5,
      title: 'Gold Coast Legend',
      nextGoalGhs: 5000000,
      progressPercent: 100,
      badgeColor: 'bg-gradient-to-r from-cyan-500 to-amber-500 text-white',
    };
  }
  if (score >= 1200000) {
    return {
      level: 4,
      title: 'Accra Mogul',
      nextGoalGhs: 5000000,
      progressPercent: Math.min(100, Math.round(((score - 1200000) / (5000000 - 1200000)) * 100)),
      badgeColor: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
    };
  }
  if (score >= 250000) {
    return {
      level: 3,
      title: 'Empire Builder',
      nextGoalGhs: 1200000,
      progressPercent: Math.min(100, Math.round(((score - 250000) / (1200000 - 250000)) * 100)),
      badgeColor: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white',
    };
  }
  if (score >= 30000) {
    return {
      level: 2,
      title: 'Neighborhood Boss',
      nextGoalGhs: 250000,
      progressPercent: Math.min(100, Math.round(((score - 30000) / (250000 - 30000)) * 100)),
      badgeColor: 'bg-gradient-to-r from-sky-500 to-blue-600 text-white',
    };
  }
  return {
    level: 1,
    title: 'Street Hustler',
    nextGoalGhs: 30000,
    progressPercent: Math.min(100, Math.max(4, Math.round((score / 30000) * 100))),
    badgeColor: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white',
  };
}

export interface NeighborhoodHighlights {
  landmarks: string[];
  vibeBadge: string;
  localSpecialty: string;
}

const NEIGHBORHOOD_HIGHLIGHTS_MAP: Record<string, NeighborhoodHighlights> = {
  airport_residential: {
    landmarks: ['Marina Mall', 'Kotoka Terminal 3 Road', 'Nyaho Clinic'],
    vibeBadge: 'Executive & Aviation',
    localSpecialty: 'Corporate deals, luxury clinics & hotel networking',
  },
  cantonments: {
    landmarks: ['Embassy Row', 'W.E.B. Du Bois Centre', '37 Specialist Wing'],
    vibeBadge: 'Diplomatic Enclave',
    localSpecialty: 'Artisan coffee chats & high-trust partnerships',
  },
  east_legon: {
    landmarks: ['Lagos Avenue', 'A&C Mall', 'East Legon Sky Lounges'],
    vibeBadge: 'Nightlife & Mansions',
    localSpecialty: 'Upscale hustles, VIP nightlife & luxury properties',
  },
  labone: {
    landmarks: ['Labone Coffee Shops', 'Bistro Mile', 'Pippa’s Fitness'],
    vibeBadge: 'Creative & Bistro Hub',
    localSpecialty: 'Creative studios, fine dining & boutique fashion',
  },
  ridge: {
    landmarks: ['Ministries', 'Bank Towers', 'Ridge Hospital'],
    vibeBadge: 'Power & Finance',
    localSpecialty: 'Banking careers, treasury yields & civic offices',
  },
  trasacco_valley: {
    landmarks: ['Trasacco Gates', 'Private Club', 'Motorway Link'],
    vibeBadge: 'Ultra-Gated Estates',
    localSpecialty: 'Peak safety, quiet recovery & flagship mansions',
  },
  roman_ridge: {
    landmarks: ['Roman Ridge Estates', 'Private Academies', 'Central Link'],
    vibeBadge: 'Serene Central',
    localSpecialty: 'Quiet residential living close to Airport & Circle',
  },
  dzorwulu: {
    landmarks: ['N1 Business Parks', 'Fiesta Royale Strip', 'Ablorh Junction'],
    vibeBadge: 'Business & Transit',
    localSpecialty: 'Logistics hubs, office commutes & fast access',
  },
  spintex: {
    landmarks: ['Palace Mall Corridor', 'Showroom Mile', 'Baatsona Junction'],
    vibeBadge: 'Retail & Showrooms',
    localSpecialty: 'Car dealerships, supermarkets & gated courts',
  },
  adenta: {
    landmarks: ['Adenta Barrier', 'Municipal Market', 'Frafraha Road'],
    vibeBadge: 'Family Suburb',
    localSpecialty: 'Affordable family houses & steady neighborhood trade',
  },
  dansoman: {
    landmarks: ['DC Control', 'Exhibition Roundabout', 'Sahara Chop Bars'],
    vibeBadge: 'Community & Chop',
    localSpecialty: 'Budget-friendly meals, schools & lively local banter',
  },
  achimota: {
    landmarks: ['Achimota Mall', 'Mile 7 Junction', 'Eco-Park Forest'],
    vibeBadge: 'Northern Crossroads',
    localSpecialty: 'Transport hustle, retail shops & mall errands',
  },
  taifa: {
    landmarks: ['Taifa Burkina', 'Hillside Workshops', 'Norway Junction'],
    vibeBadge: 'Workshop Suburb',
    localSpecialty: 'Low rent, auto workshops & quiet evenings',
  },
  teshie: {
    landmarks: ['Labadi-Teshie Beach Rd', 'LEKMA Hospital', 'Teshie Town'],
    vibeBadge: 'Coastal Heritage',
    localSpecialty: 'Seaside grilled tilapia & coastal apartment living',
  },
  nungua: {
    landmarks: ['Junction Mall', 'Barrier Coastline', 'Nungua Market'],
    vibeBadge: 'Eastern Coast',
    localSpecialty: 'Affordable coastal living & eastern trade access',
  },
  madina: {
    landmarks: ['Zongo Junction', 'Madina Market', 'Legon Campus Gate'],
    vibeBadge: 'Market & Campus',
    localSpecialty: 'Student traffic, cheap eats & brisk micro-commerce',
  },
  chorkor: {
    landmarks: ['Chorkor Fishing Shore', 'Boxing Gyms', 'Chemunaa Street'],
    vibeBadge: 'Coastal Hustle',
    localSpecialty: 'Lowest rent in Accra, fresh kenkey & street grit',
  },
  ashaiman: {
    landmarks: ['Timber Market', 'Main Lorry Park', 'Motorway Underpass'],
    vibeBadge: 'Industrial Trade',
    localSpecialty: 'Spare parts, commercial fleet trade & raw hustle',
  },
  kasoa: {
    landmarks: ['Kasoa New Market', 'Tollbooth Stretch', 'Ofaakor Road'],
    vibeBadge: 'Western Gateway',
    localSpecialty: 'Massive open markets & low living costs',
  },
  lapaz: {
    landmarks: ['Las Palmas Spot', 'N1 Overhead', 'Abrantie Junction'],
    vibeBadge: 'N1 Night & Trade',
    localSpecialty: 'Late-night grills, phone stalls & 24/7 energy',
  },
  nima: {
    landmarks: ['Nima Highway', 'Morning Waakye Lane', 'Kanda Link'],
    vibeBadge: 'Culture & Waakye',
    localSpecialty: 'Legendary street food & central city shortcuts',
  },
  circle: {
    landmarks: ['Kwame Nkrumah Interchange', 'Tip Toe Lane', 'Odawna Market'],
    vibeBadge: 'Tech & Trotro Heart',
    localSpecialty: 'Highest street-hustle payouts & phone markets',
  },
  kaneshie: {
    landmarks: ['Kaneshie Market Complex', 'First Light', 'Korle Bu Corridor'],
    vibeBadge: 'Wholesale Hub',
    localSpecialty: 'Wholesale goods, trotro hub & busy trade',
  },
};

export function getNeighborhoodHighlights(neighborhoodId: string): NeighborhoodHighlights {
  return (
    NEIGHBORHOOD_HIGHLIGHTS_MAP[neighborhoodId] || {
      landmarks: ['Central Market', 'Main Junction', 'Local Chop Spot'],
      vibeBadge: 'Accra District',
      localSpecialty: 'Everyday commerce, neighborhood hustle & local food',
    }
  );
}


