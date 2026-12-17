export type BackgroundType = 'dada_ba' | 'middle_class' | 'ohiani_ba';

export type Gender = 'Male' | 'Female' | 'Non-Binary';

export type Hairstyle = 'Braids' | 'Dreadlocks' | 'Cornrows' | 'Fades' | 'Natural';

export type FacialHair = 'Clean Shaven' | 'Stubble' | 'Goatee' | 'Full Beard';

export type BodyType = 'Slim' | 'Athletic' | 'Average' | 'Stocky';

export type HeightType = 'Short' | 'Average' | 'Tall';

export type OutfitType = 'Kaftan' | 'Streetwear' | 'Corporate' | 'Kente Formal' | 'Casual Polo';

export type PersonalityTrait =
  | 'Hustler'
  | 'Book Smart'
  | 'Streetwise'
  | 'Charismatic'
  | 'Frugal'
  | 'Ambitious'
  | 'Resilient'
  | 'Flashy';

export type FacialFeaturePreset = 'Sharp Jaw' | 'Warm Smile' | 'Classic Glasses' | 'Bold Brow';

export interface CharacterAppearance {
  skinTone: string;
  facialFeature: FacialFeaturePreset;
  hairstyle: Hairstyle;
  facialHair: FacialHair;
  bodyType: BodyType;
  height: HeightType;
  outfit: OutfitType;
}

export interface CharacterProfile {
  firstName: string;
  surname: string;
  gender: Gender;
  age: number;
  background: BackgroundType;
  startingNeighborhoodId: string;
  traits: PersonalityTrait[];
  appearance: CharacterAppearance;
  phoneNumber: string;
  reputation: number;
  followers: number;
  skills: {
    streetSmarts: number;
    businessAcumen: number;
    techLiteracy: number;
    charisma: number;
    stamina: number;
    driving: number;
  };
}

export interface NeedsState {
  health: number; // 0-100
  energy: number; // 0-100
  hunger: number; // 0-100 (100 = full)
  hygiene: number; // 0-100
  mentalWellbeing: number; // 0-100
  fitness: number; // 0-100
}

export type PaymentMethod = 'cash' | 'momo' | 'bank';

export interface MoMoTransaction {
  id: string;
  type:
    | 'send'
    | 'receive'
    | 'merchant'
    | 'airtime'
    | 'data'
    | 'utility'
    | 'allowance'
    | 'transport'
    | 'salary'
    | 'business'
    | 'investment'
    | 'bank';
  direction: 'in' | 'out';
  amount: number;
  fee: number;
  counterParty: string;
  note: string;
  timestamp: number;
  gameTimeLabel: string;
  method: PaymentMethod;
}

export interface BankLoan {
  id: string;
  lenderName: string;
  principal: number;
  remaining: number;
  interestRatePercent: number;
  installmentAmount: number;
  nextDueGameMinutes: number;
  intervalGameMinutes: number;
  overdueCount: number;
  status: 'active' | 'paid' | 'overdue';
}

export interface InvestmentHolding {
  id: string;
  productId: string;
  name: string;
  amountInvested: number;
  accruedReturn: number;
  annualRatePercent: number;
  startedAtGameMinutes: number;
}

export interface FinanceState {
  cash: number;
  momo: number;
  bank: number;
  savings: number;
  savingsAprPercent: number;
  investments: InvestmentHolding[];
  loans: BankLoan[];
  airtimeGhs: number;
  dataMb: number;
  creditScore: number; // 300-850
  nextAllowanceGameMinutes: number | null;
  ecgPrepaidUnits: number; // kWh
  waterBillDueGhs: number;
  transactions: MoMoTransaction[];
}

export type NeighborhoodTier = 'wealthy' | 'middle' | 'high_density';

export interface Neighborhood {
  id: string;
  name: string;
  tier: NeighborhoodTier;
  tagline: string;
  description: string;
  rentMultiplier: number;
  foodMultiplier: number;
  hustleMultiplier: number;
  trafficBase: number; // 0.1 to 1.0
  safetyIndex: number; // 0-100
  hasBankBranch: boolean;
  hospitalName: string;
  gymName: string;
  coords: { x: number; y: number }; // 0-100 map grid
}

export type TransportMode =
  | 'walking'
  | 'trotro'
  | 'taxi'
  | 'ride_hailing'
  | 'okada'
  | 'private_vehicle';

export interface TravelQuote {
  mode: TransportMode;
  label: string;
  available: boolean;
  unavailableReason?: string;
  fareGhs: number;
  durationGameMinutes: number;
  realSeconds: number;
  trafficLabel: 'Free Flowing' | 'Moderate' | 'Heavy Gridlock';
  energyDelta: number;
  hygieneDelta: number;
  mentalDelta: number;
  safetyNote: string;
}

export interface ActiveTravel {
  fromId: string;
  toId: string;
  mode: TransportMode;
  startedAtMs: number;
  arrivalAtMs: number;
  fareGhs: number;
  paymentMethod: 'cash' | 'momo';
  energyDelta: number;
  hygieneDelta: number;
  mentalDelta: number;
}

export interface ActiveActivity {
  type: 'sleep' | 'work_shift' | 'gym' | 'hospital' | 'eat' | 'lecture' | 'exam' | 'campaign';
  label: string;
  startedAtMs: number;
  endsAtMs: number;
  rewardGhs?: number;
  careerTrackId?: string;
  educationProgramId?: string;
  payloadId?: string;
}

// --- EDUCATION & CAREERS ---

export type EducationLevel = 'basic' | 'shs' | 'technical' | 'university';

export interface EducationProgram {
  id: string;
  level: EducationLevel;
  title: string;
  institution: string;
  neighborhoodId: string;
  tuitionGhs: number;
  hostelFeePerCycleGhs: number;
  lecturesRequired: number;
  examFeeGhs: number;
  prerequisite?: EducationLevel;
  skillGainKey: keyof CharacterProfile['skills'];
  description: string;
}

export interface EducationState {
  enrolledProgramId: string | null;
  hostelActive: boolean;
  hostelNextDueGameMinutes: number | null;
  lecturesCompleted: number;
  completedDegrees: EducationLevel[];
  graduatedPrograms: string[];
}

export type CareerTrackId =
  | 'teacher'
  | 'doctor'
  | 'lawyer'
  | 'police'
  | 'business'
  | 'banking'
  | 'tech'
  | 'politics'
  | 'media'
  | 'entertainment';

export interface CareerLevel {
  level: number;
  title: string;
  shiftPayGhs: number;
  shiftsRequiredForPromo: number;
  minSkillLevel: number;
  requiresDegree?: EducationLevel;
}

export interface CareerTrack {
  id: CareerTrackId;
  name: string;
  employer: string;
  neighborhoodId: string;
  scheduleLabel: string;
  shiftDurationGameMinutes: number;
  energyCost: number;
  requiresTin: boolean;
  requiresCleanRecord: boolean;
  primarySkill: keyof CharacterProfile['skills'];
  entryDegree?: EducationLevel;
  description: string;
  levels: CareerLevel[];
}

export interface PlayerCareerState {
  trackId: CareerTrackId;
  level: number;
  shiftsCompleted: number;
  performance: number; // 0-100
}

export interface JobOption {
  id: string;
  title: string;
  employer: string;
  neighborhoodId: string;
  tierRequired: NeighborhoodTier | 'any';
  shiftPayGhs: number;
  shiftDurationGameMinutes: number;
  energyCost: number;
  requiresTin: boolean;
  minSkill?: { key: keyof CharacterProfile['skills']; level: number };
  description: string;
}

export interface HustleOption {
  id: string;
  title: string;
  category: 'Street' | 'Digital' | 'Transport' | 'Commerce' | 'Service';
  payoutMin: number;
  payoutMax: number;
  capitalRequiredGhs?: number;
  energyCost: number;
  hygieneCost: number;
  requiresDataMb?: number;
  requiresVehicleType?: 'okada' | 'car';
  cooldownGameMinutes: number;
  description: string;
}

export type BusinessGroup = 'retail' | 'food_nightlife' | 'services' | 'transport_energy';

export type RarityTier = 'bronze' | 'silver' | 'gold' | 'diamond';

export interface BodyguardTier {
  id: string;
  name: string;
  feePerCycleGhs: number;
  protectionPercent: number;
  respectBonus: number;
  description: string;
}

export interface HangoutOption {
  id: string;
  title: string;
  locationLabel: string;
  costGhs: number;
  mentalGain: number;
  reputationGain: number;
  followersGain: number;
  energyCost: number;
  cooldownGameMinutes: number;
  description: string;
}

export interface FootballBet {
  id: string;
  matchLabel: string;
  pick: string;
  odds: number;
  stakeGhs: number;
  potentialWinGhs: number;
  resolvesAtGameMinutes: number;
}

export interface BusinessTemplate {
  id: string;
  name: string;
  category: string;
  businessGroup?: BusinessGroup;
  tierLabel: 'Small-Scale' | 'Mid-Tier' | 'Major Enterprise';
  cycleDurationGameMinutes: number; // 120s (2m) to 300s (5m)
  startupCostGhs: number;
  premisesBuyExtraGhs: number;
  hourlyGrossGhs: number;
  hourlyUpkeepGhs: number;
  hourlyPremisesRentGhs: number;
  requiresTin: boolean;
  requiresBusinessReg?: boolean;
  description: string;
}

export type BusinessStaffRole = 'Cashier' | 'Driver' | 'Security' | 'Manager';

export interface BusinessEmployee {
  id: string;
  npcId: string;
  name: string;
  gender?: Gender;
  role: BusinessStaffRole;
  skillLevel: number; // 1-10
  starRating: number; // 1-5
  workEthic: number; // 0-100
  loyalty: number; // 0-100
  honesty: number; // 0-100
  hourlyWageGhs: number;
  requestedWageGhs: number;
  bonusTotalGhs: number;
}

export interface BusinessApplicant {
  id: string;
  npcId: string;
  name: string;
  gender: Gender;
  occupation: string;
  preferredRole: BusinessStaffRole;
  skillLevel: number; // 1-10
  starRating: number; // 1-5
  workEthic: number; // 0-100
  loyalty: number; // 0-100
  honesty: number; // 0-100
  requestedWageGhs: number;
  interviewed: boolean;
  interviewNote: string;
}

export interface BusinessWorkplaceEvent {
  id: string;
  businessId: string;
  businessName: string;
  type: 'raise_request' | 'dishonest_worker' | 'manager_boost';
  employeeId: string;
  employeeName: string;
  title: string;
  description: string;
  amountGhs: number; // raise delta, stolen/recovered amount, or profit surge
  createdGameTimeLabel: string;
}

export interface OwnedBusiness {
  id: string;
  templateId: string;
  name: string;
  neighborhoodId: string;
  branches: string[]; // neighborhoodIds of opened branches
  ownsPremises: boolean;
  pricingTier: 'budget' | 'fair' | 'premium';
  employees: BusinessEmployee[];
  applicants?: BusinessApplicant[];
  pendingEvents?: BusinessWorkplaceEvent[];
  level: number;
  stockHealth: number; // 0-100
  hourlyGrossGhs: number;
  hourlyUpkeepGhs: number;
  hourlyPremisesRentGhs: number;
  cycleDurationGameMinutes?: number; // defaults by tier: 120-300
  cycleProgressGameMinutes?: number; // 0 .. cycleDurationGameMinutes
  lastCyclePayoutGhs?: number;
  totalEarnedGhs: number;
  lastPayoutGameMinutes: number;
}

// --- REAL ESTATE & FURNISHING ---

export type PropertyType =
  | 'Single Room'
  | 'Compound House'
  | 'Apartment'
  | 'Self-Contained'
  | 'Townhouse'
  | 'Detached House'
  | 'Luxury Mansion'
  | 'Commercial Property';

export interface PropertyOption {
  id: string;
  name: string;
  neighborhoodId: string;
  type: PropertyType;
  weeklyRentGhs: number;
  buyPriceGhs: number;
  energyRegenBonus: number;
  hygieneRegenBonus: number;
  mentalBonus: number;
  description: string;
}

export interface FurnitureItem {
  id: string;
  name: string;
  category: 'Bedroom' | 'Living' | 'Appliance' | 'Decor';
  priceGhs: number;
  comfortBonus: number;
  statusBonus: number;
  description: string;
}

export interface PropertyTenantLease {
  propertyId: string;
  tenantNpcId: string;
  tenantName: string;
  rentPerCycleGhs: number;
  nextDueGameMinutes: number;
  totalCollectedGhs: number;
}

// --- VEHICLES & FLEET ---

export type VehicleGroup = 'everyday' | 'luxury' | 'commercial';

export type VehicleCategory =
  | 'bicycle'
  | 'okada'
  | 'car'
  | 'suv'
  | 'pickup'
  | 'trotro'
  | 'luxury'
  | 'commercial';

export interface VehicleOption {
  id: string;
  name: string;
  category: VehicleCategory;
  vehicleGroup: VehicleGroup;
  conditionLabel: 'New Showroom' | 'Home-Used (Second-Hand)';
  initialConditionPercent: number;
  priceGhs: number;
  speedMultiplier: number;
  fuelCapacity: number;
  fuelCostPerKm: number;
  prestige: number;
  commercialHourlyGrossGhs: number;
  description: string;
}

export interface OwnedVehicle {
  id: string;
  optionId: string;
  name: string;
  category: VehicleCategory;
  vehicleGroup?: VehicleGroup;
  conditionLabel: 'New Showroom' | 'Home-Used (Second-Hand)';
  fuelPercent: number; // 0-100
  conditionPercent: number; // 0-100
  insured: boolean;
  assignedDriverNpcId: string | null;
  assignedDriverName: string | null;
  driverHourlyWageGhs: number;
  commercialHourlyGrossGhs: number;
  cycleProgressGameMinutes?: number; // 120s cycle for commercial fleet drops
  lastCyclePayoutGhs?: number;
  totalFleetEarnedGhs: number;
}

// --- LARGE-SCALE INDUSTRIES & CORPORATE ACQUISITIONS ---

export type IndustryCategory = 'farm' | 'mining' | 'factory' | 'port';

export interface IndustryRequirementSpec {
  id: string;
  label: string;
  kind: 'asset' | 'consumable' | 'permit' | 'staff';
  costGhs: number;
  supplyCycles?: number;
  description: string;
}

export interface IndustryTemplate {
  id: string;
  name: string;
  category: IndustryCategory;
  locationLabel: string;
  licenseCostGhs: number;
  cycleDurationGameMinutes: number; // 180-300s real-time cycle
  cyclePayoutGhs: number;
  cycleUpkeepGhs: number;
  description: string;
  requirements: IndustryRequirementSpec[];
}

export interface OwnedIndustry {
  id: string;
  templateId: string;
  name: string;
  category: IndustryCategory;
  purchasedRequirementIds: string[]; // Permanent assets/permits owned
  consumableCyclesLeft: Record<string, number>; // Consumable supplies cycles left
  cycleProgressGameMinutes: number;
  cyclesCompleted: number;
  totalEarnedGhs: number;
  lastCyclePayoutGhs: number;
}

export interface CorporateAcquisitionTemplate {
  id: string;
  name: string;
  sector: string;
  valuationGhs: number;
  baseDividendCycleGhs: number; // At 100% ownership per cycle
  cycleDurationGameMinutes: number;
  description: string;
}

export interface OwnedCorporateStake {
  id: string;
  corporationId: string;
  name: string;
  ownershipPercent: 25 | 51 | 100;
  cycleProgressGameMinutes: number;
  totalDividendsGhs: number;
}

export interface GameNotification {
  id: string;
  type: 'warning' | 'business' | 'industry' | 'staff' | 'message' | 'travel' | 'action' | 'city';
  title: string;
  body: string;
  timestamp: number;
  gameTimeLabel: string;
  read: boolean;
  targetSection?: NavSection;
}

// --- LIVING NPC & SOCIAL ENGINE TYPES ---

export type NPCPersonality =
  | 'Ambitious'
  | 'Charismatic'
  | 'Streetwise'
  | 'Frugal'
  | 'Flashy'
  | 'Loyal'
  | 'Scheming'
  | 'Kind';

export type RomanticPreference = 'Male' | 'Female' | 'Anyone';

export type NPCRelationshipStatus = 'Single' | 'Dating' | 'Married' | 'Divorced';

export type PlayerRelationType =
  | 'Stranger'
  | 'Acquaintance'
  | 'Friend'
  | 'Best Friend'
  | 'Dating'
  | 'Spouse'
  | 'Rival'
  | 'Ex'
  | 'Mother'
  | 'Father'
  | 'Sibling'
  | 'Mentor'
  | 'Connection';

export type NPCScheduleActivity =
  | 'At Home'
  | 'Working Shift'
  | 'Shopping at Market'
  | 'Lounge & Nightlife'
  | 'Commuting in Traffic'
  | 'At Gym';

export interface LivingNPC {
  id: string;
  name: string;
  gender: Gender;
  age: number;
  homeNeighborhoodId: string;
  currentNeighborhoodId: string;
  occupation: string;
  monthlySalaryGhs: number;
  wealthGhs: number;
  wealthTier: NeighborhoodTier;
  personality: NPCPersonality;
  romanticPreference: RomanticPreference;
  relationshipStatus: NPCRelationshipStatus;
  partnerId: string | null; // 'player' or another NPC id
  childrenCount: number;
  ownedBusinessName: string | null;
  phoneNumber: string;
  scheduleActivity: NPCScheduleActivity;
  // Player-specific relationship & memory
  group: 'family' | 'friends' | 'city';
  playerRelation: PlayerRelationType;
  affection: number; // -100 to 100
  romance: number; // 0 to 100
  trust: number; // 0 to 100
  memories: string[];
  lastInteractionGameMinutes: number;
}

export interface PlayerChild {
  id: string;
  name: string;
  gender: 'Boy' | 'Girl';
  ageYears: number; // Advances continuously with game time
  happiness: number; // 0-100
  health: number; // 0-100
  schoolFeeDueGhs: number;
  otherParentName: string;
}

export interface NPCContact {
  id: string;
  name: string;
  relation: 'Mother' | 'Father' | 'Sibling' | 'Friend' | 'Mentor' | 'Connection';
  group: 'family' | 'friends';
  neighborhoodId: string;
  occupation: string;
  phoneNumber: string;
  affection: number; // 0-100
  wealthTier: NeighborhoodTier;
  lastContactGameMinutes: number;
}

export interface MessageThreadEntry {
  id: string;
  from: 'player' | 'npc';
  text: string;
  gameTimeLabel: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  category?: 'chat' | 'invite' | 'business_deal' | 'alert' | 'rival' | 'staff' | 'family';
  dealPayload?: {
    costGhs: number;
    potentialReturnGhs: number;
    accepted?: boolean;
  };
  invitePayload?: {
    eventType: 'Party' | 'Wedding' | 'Funeral';
    neighborhoodName: string;
    costGhs: number;
    responded?: boolean;
  };
  workplaceEventPayload?: {
    businessId: string;
    eventId: string;
    eventType: 'raise_request' | 'dishonest_worker' | 'manager_boost';
  };
  text: string;
  history?: MessageThreadEntry[];
  timestamp: number;
  gameTimeLabel: string;
  read: boolean;
  archived?: boolean;
  replies?: {
    label: string;
    effect:
      | 'positive'
      | 'ask_help'
      | 'dismiss'
      | 'accept_deal'
      | 'accept_invite'
      | 'workplace_primary'
      | 'workplace_secondary';
  }[];
}

export interface SocialComment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  gameTimeLabel: string;
}

export interface SocialPost {
  id: string;
  authorId: string; // 'player' or npcId
  authorName: string;
  authorHandle: string;
  authorHood: string;
  text: string;
  tag: 'Lifestyle' | 'Hustle' | 'Hot Take' | 'Drama' | 'Milestone';
  likes: number;
  likedByPlayer: boolean;
  isControversial: boolean;
  comments: SocialComment[];
  gameTimeLabel: string;
}

export interface GistPost {
  id: string;
  headline: string;
  body: string;
  category: 'Traffic' | 'Economy' | 'Lifestyle' | 'City Alert' | 'Society' | 'Scandal' | 'Politics';
  neighborhoodName: string;
  gameTimeLabel: string;
  likes: number;
  likedByPlayer: boolean;
}

export interface BoutiqueItem {
  id: string;
  name: string;
  category: 'Outfit' | 'Accessory' | 'Grooming';
  outfitValue?: OutfitType;
  priceGhs: number;
  charismaBoost: number;
  mentalBoost: number;
  description: string;
}

export type GovernmentOfficeTier =
  | 'assembly_mayor'
  | 'mp'
  | 'minister'
  | 'vice_president'
  | 'president';

export type MinistryId =
  | 'finance'
  | 'education'
  | 'health'
  | 'transport'
  | 'interior'
  | 'agriculture';

export type PoliticalNPCPersonality =
  | 'Reformist'
  | 'Populist'
  | 'Technocrat'
  | 'Opportunist'
  | 'Hardliner';

export interface PoliticalNPC {
  id: string;
  name: string;
  gender: Gender;
  party: 'Unity Democratic Congress' | 'Accra Reform Front' | 'Civic Progress Alliance' | 'Independent';
  officeTitle: string;
  tier: GovernmentOfficeTier | 'stakeholder';
  ministryId?: MinistryId;
  personality: PoliticalNPCPersonality;
  ambition: number; // 0-100
  loyalty: number; // 0-100
  influence: number; // 0-100
  standingWithPlayer: number; // -100 to 100
  allianceState: 'Ally' | 'Neutral' | 'Rival' | 'Resigned';
  bio: string;
  lastActionSummary: string;
}

export interface GovernmentProject {
  id: string;
  title: string;
  sector: 'Infrastructure' | 'Education' | 'Healthcare' | 'Security' | 'Finance' | 'Agriculture' | 'Local';
  tierRequired: GovernmentOfficeTier;
  ministryId?: MinistryId;
  budgetCostGhs: number;
  durationGameMinutes: number;
  approvalImpact: number;
  performanceImpact: number;
  description: string;
  startedAtGameMinutes?: number;
  progressPercent?: number;
  status: 'available' | 'active' | 'completed';
}

export interface GovernmentScheduleItem {
  id: string;
  title: string;
  category: 'Meeting' | 'Parliament' | 'Briefing' | 'Inspection' | 'Diplomatic' | 'Emergency';
  timeSlotLabel: string;
  description: string;
  status: 'pending' | 'completed';
}

export interface GovernmentDecisionOption {
  id: string;
  label: string;
  summary: string;
  budgetDeltaGhs: number;
  approvalDelta: number;
  politicalCapitalDelta: number;
  performanceDelta: number;
  personalWealthDeltaGhs?: number;
  reputationDelta?: number;
  npcLoyaltyDelta?: number;
  riskStrikeDelta?: number;
  outcomeText: string;
  gistHeadline?: string;
}

export interface GovernmentDecisionEvent {
  id: string;
  title: string;
  sourceNpcId?: string;
  sourceName: string;
  sourceRole: string;
  category: 'Policy' | 'Crisis' | 'Cabinet' | 'Budget' | 'Diplomatic' | 'Stakeholder';
  prompt: string;
  options: GovernmentDecisionOption[];
  createdGameTimeLabel: string;
}

export interface GovernmentDocs {
  ghanaCardIssued: boolean;
  ghanaCardNumber: string | null;
  passportIssued: boolean;
  passportNumber: string | null;
  nhisActive: boolean;
  nhisExpiresGameMinutes: number | null;
  graTinIssued: boolean;
  graTinNumber: string | null;
  businessRegIssued: boolean;
  businessRegNumber: string | null;
  driversLicense: boolean;
  taxBalanceDueGhs: number;
  lastTaxAssessedGameMinutes: number;
  electedOffice: string | null;
  electionCampaignProgress: number; // 0-100
  officeTier?: GovernmentOfficeTier | null;
  ministryId?: MinistryId | null;
  termCount?: number;
  publicApproval?: number; // 0-100
  politicalCapital?: number; // 0-100
  governmentBudgetGhs?: number;
  governancePerformance?: number; // 0-100
  riskStrikes?: number; // 0-3
  lastSalaryPaidGameMinutes?: number;
  lastPoliticalTickGameMinutes?: number;
  politicalNpcs?: PoliticalNPC[];
  activeProjects?: GovernmentProject[];
  scheduleItems?: GovernmentScheduleItem[];
  activeDecision?: GovernmentDecisionEvent | null;
  recentDecisions?: string[];
}

export interface PoliceReport {
  id: string;
  type: 'Police Report' | 'Court Dispute';
  title: string;
  targetName: string;
  details: string;
  status: 'Filed' | 'Resolved Won' | 'Settled';
  filedGameTime: string;
}

export interface PoliceRecord {
  fines: {
    id: string;
    reason: string;
    amountGhs: number;
    neighborhoodName: string;
    issuedGameTime: string;
    paid: boolean;
    contested?: boolean;
  }[];
  reports: PoliceReport[];
  cleanRecord: boolean;
}

export interface WorldCityEvent {
  id: string;
  type: 'road_construction' | 'fuel_shift' | 'festival' | 'power_outage';
  title: string;
  description: string;
  neighborhoodId?: string;
  fuelPriceMultiplier: number; // e.g. 1.25 or 0.85 or 1.0
  trafficModifier: number; // e.g. +0.25
  businessModifier: number; // e.g. +0.2 or -0.25
  hustleModifier: number; // e.g. +0.25
  expiresAtGameMinutes: number;
  startedGameTimeLabel: string;
}

export interface LifeEventLog {
  id: string;
  text: string;
  gameTimeLabel: string;
  category: 'finance' | 'travel' | 'health' | 'work' | 'social' | 'city';
}

export interface CallRecord {
  id: string;
  npcId: string;
  name: string;
  phoneNumber: string;
  direction: 'outgoing' | 'incoming' | 'missed';
  durationSec: number;
  summary: string;
  gameTimeLabel: string;
  timestamp: number;
}

export type NavSection =
  | 'home'
  | 'profile'
  | 'map'
  | 'education'
  | 'jobs'
  | 'hustle'
  | 'business'
  | 'industries'
  | 'momo'
  | 'bank'
  | 'houses'
  | 'vehicles'
  | 'friends'
  | 'family'
  | 'messages'
  | 'contacts'
  | 'calls'
  | 'browser'
  | 'shopping'
  | 'entertainment'
  | 'gist'
  | 'boutique'
  | 'government'
  | 'police'
  | 'food'
  | 'settings';

export interface GameState {
  initialized: boolean;
  profile: CharacterProfile;
  needs: NeedsState;
  finance: FinanceState;
  currentNeighborhoodId: string;
  residence: {
    propertyId: string;
    owned: boolean;
    weeklyRentGhs: number;
    rentNextDueGameMinutes: number | null;
    isFamilyHome: boolean;
  };
  ownedProperties: string[];
  ownedFurnitureIds: string[];
  propertyLeases: PropertyTenantLease[];
  vehicles: OwnedVehicle[];
  activeVehicleId: string | null;
  generatorOwned?: boolean;
  generatorFuelPercent?: number;
  bodyguard?: {
    tierId: string;
    name: string;
    feePerCycleGhs: number;
    protectionPercent: number;
    respectBonus: number;
    nextDueGameMinutes: number;
  } | null;
  hangoutCooldowns?: Record<string, number>;
  footballBets?: FootballBet[];
  lastPlayerRankTitle?: string;
  education: EducationState;
  career: PlayerCareerState | null;
  currentJobId: string | null;
  hustleCooldowns: Record<string, number>; // hustleId -> readyAtGameMinutes
  businesses: OwnedBusiness[];
  industries: OwnedIndustry[];
  corporateStakes: OwnedCorporateStake[];
  contacts: NPCContact[];
  livingNpcs: LivingNPC[];
  spouseNpcId: string | null;
  children: PlayerChild[];
  socialPosts: SocialPost[];
  lastNpcBatchGameMinutes: number;
  lastNpcOutreachGameMinutes: number;
  lastWorldGistGameMinutes: number;
  lastWorldEventGameMinutes: number;
  activeWorldEvents: WorldCityEvent[];
  messages: ChatMessage[];
  gistPosts: GistPost[];
  ownedBoutiqueIds: string[];
  government: GovernmentDocs;
  police: PoliceRecord;
  activeTravel: ActiveTravel | null;
  activeActivity: ActiveActivity | null;
  notifications: GameNotification[];
  lowHealthWarned?: boolean;
  lowHungerWarned?: boolean;
  lifeLogs: LifeEventLog[];
  createdAtMs: number;
  lastTickAtMs: number;
  gameTimeMinutes: number; // Continuous Accra minutes since Day 1 00:00
  speedMultiplier: 0.5 | 1 | 2 | 5;
  soundEnabled: boolean;
  uiTheme?: 'light' | 'dark';
  callLogs?: CallRecord[];
  phoneWallpaper?: 'accra_skyline' | 'gold_kente' | 'night_lagoon';
  offlineSummary: {
    elapsedGameMinutes: number;
    businessEarnedGhs: number;
    fleetAndRentEarnedGhs?: number;
    interestEarnedGhs: number;
    rentOrLoanPaidGhs: number;
    npcEventsCount?: number;
  } | null;
}
