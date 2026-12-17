import { CorporateAcquisitionTemplate, IndustryTemplate } from '../types/game';

export const INDUSTRY_CATALOG: IndustryTemplate[] = [
  // --- FARMS ---
  {
    id: 'cocoa_palm_farm',
    name: 'Eastern Cocoa & Oil Palm Farm',
    category: 'farm',
    locationLabel: 'Suhum / Eastern Corridor',
    licenseCostGhs: 85000,
    cycleDurationGameMinutes: 240,
    cyclePayoutGhs: 26500,
    cycleUpkeepGhs: 4500,
    description:
      'Big farm producing export cocoa beans and fresh palm oil drums.',
    requirements: [
      {
        id: 'farm_land_plots',
        label: '15-Acre Cleared Farm Land',
        kind: 'asset',
        costGhs: 38000,
        description: 'Registered farm land with water pipes.',
      },
      {
        id: 'farm_cocoa_seedlings',
        label: 'Cocoa Seedlings & Palm Stock',
        kind: 'consumable',
        costGhs: 8500,
        supplyCycles: 4,
        description: 'Seeds and young trees good for 4 harvests.',
      },
      {
        id: 'farm_fertilizer',
        label: 'Farm Fertilizer & Crop Spray',
        kind: 'consumable',
        costGhs: 5500,
        supplyCycles: 3,
        description: 'Keeps cocoa pods healthy for 3 harvests.',
      },
      {
        id: 'farm_crew',
        label: 'Trained Farmhands & Supervisor',
        kind: 'staff',
        costGhs: 14000,
        description: 'Full crew for planting, cutting, and bagging.',
      },
    ],
  },
  {
    id: 'poultry_tilapia_agribusiness',
    name: 'Accra Plains Poultry & Tilapia Farm',
    category: 'farm',
    locationLabel: 'Shai Hills / Volta Basin',
    licenseCostGhs: 145000,
    cycleDurationGameMinutes: 240,
    cyclePayoutGhs: 46000,
    cycleUpkeepGhs: 8500,
    description:
      'Supplies fresh chicken and Volta tilapia to Accra supermarkets and chop bars.',
    requirements: [
      {
        id: 'agri_land_ponds',
        label: 'Chicken Houses & Fish Ponds',
        kind: 'asset',
        costGhs: 65000,
        description: 'Fenced farm land with clean fish cages.',
      },
      {
        id: 'agri_livestock_stock',
        label: 'Chicks & Young Tilapia Stock',
        kind: 'consumable',
        costGhs: 14000,
        supplyCycles: 4,
        description: 'New batch of birds and fish for 4 harvests.',
      },
      {
        id: 'agri_feed_supply',
        label: 'Bulk Maize Feed & Medicine',
        kind: 'consumable',
        costGhs: 9500,
        supplyCycles: 3,
        description: 'Feed bags lasting 3 full harvests.',
      },
      {
        id: 'agri_farmhands',
        label: 'Farm Workers & Vet Team',
        kind: 'staff',
        costGhs: 22000,
        description: 'Daily feeding, cleaning, and cold packing crew.',
      },
    ],
  },

  // --- MINING DEPOTS ---
  {
    id: 'tarkwa_gold_depot',
    name: 'Tarkwa Licensed Gold Mine',
    category: 'mining',
    locationLabel: 'Tarkwa / Western Region',
    licenseCostGhs: 320000,
    cycleDurationGameMinutes: 240,
    cyclePayoutGhs: 125000,
    cycleUpkeepGhs: 28000,
    description:
      'Legal gold mining site selling clean gold bars to licensed buyers.',
    requirements: [
      {
        id: 'mine_excavator',
        label: 'Heavy Excavator Machine',
        kind: 'asset',
        costGhs: 145000,
        description: 'Big yellow machine to dig gold earth.',
      },
      {
        id: 'mine_wash_plant',
        label: 'Gold Wash & Sorting Plant',
        kind: 'asset',
        costGhs: 95000,
        description: 'Clean water wash machine to separate gold.',
      },
      {
        id: 'mine_dump_truck',
        label: 'Heavy Rock Tipper Truck',
        kind: 'asset',
        costGhs: 85000,
        description: 'Carries gravel from the pit to the wash plant.',
      },
      {
        id: 'mine_safety_gear',
        label: 'Helmets, Boots & Site Safety Pack',
        kind: 'consumable',
        costGhs: 18000,
        supplyCycles: 4,
        description: 'Safety gear for workers lasting 4 rounds.',
      },
      {
        id: 'mine_permits',
        label: 'Minerals Commission Mining Permit',
        kind: 'permit',
        costGhs: 48000,
        description: 'Official government paper to mine legally.',
      },
    ],
  },
  {
    id: 'obuasi_mineral_yard',
    name: 'Ashanti Gold & Mineral Processing Yard',
    category: 'mining',
    locationLabel: 'Obuasi / Ashanti Corridor',
    licenseCostGhs: 540000,
    cycleDurationGameMinutes: 300,
    cyclePayoutGhs: 215000,
    cycleUpkeepGhs: 46000,
    description:
      'Heavy rock crushing and mineral yard producing export-grade gold.',
    requirements: [
      {
        id: 'obuasi_excavators',
        label: 'Two Heavy Quarry Excavators',
        kind: 'asset',
        costGhs: 240000,
        description: 'Twin machines digging deep gold seams.',
      },
      {
        id: 'obuasi_wash_crusher',
        label: 'Rock Crusher & Wash Line',
        kind: 'asset',
        costGhs: 175000,
        description: 'Breaks hard rock and pulls out pure gold.',
      },
      {
        id: 'obuasi_dump_trucks',
        label: 'Fleet of 30-Ton Dump Trucks',
        kind: 'asset',
        costGhs: 135000,
        description: 'Keeps rock moving to the crusher non-stop.',
      },
      {
        id: 'obuasi_safety_consumables',
        label: 'Diesel Fuel & Safety Supplies',
        kind: 'consumable',
        costGhs: 28000,
        supplyCycles: 3,
        description: 'Keeps trucks and safety gear stocked for 3 rounds.',
      },
      {
        id: 'obuasi_permits',
        label: 'Large-Scale Mining & Export Lease',
        kind: 'permit',
        costGhs: 85000,
        description: 'Full national mining and export approval.',
      },
    ],
  },

  // --- FACTORIES / MANUFACTURING ---
  {
    id: 'tema_cocoa_factory',
    name: 'Tema Cocoa & Drink Factory',
    category: 'factory',
    locationLabel: 'Tema Industrial Area',
    licenseCostGhs: 240000,
    cycleDurationGameMinutes: 240,
    cyclePayoutGhs: 92000,
    cycleUpkeepGhs: 19500,
    description:
      'Turns Ghanaian cocoa beans into chocolate bars, cocoa powder, and malt drinks.',
    requirements: [
      {
        id: 'fact_prod_line',
        label: 'Roasting & Bottling Machines',
        kind: 'asset',
        costGhs: 125000,
        description: 'Fast factory machines making drinks and chocolate.',
      },
      {
        id: 'fact_generator',
        label: 'Big Factory Standby Generator',
        kind: 'asset',
        costGhs: 65000,
        description: 'Keeps factory machines running even during Dumsor.',
      },
      {
        id: 'fact_raw_materials',
        label: 'Cocoa Beans, Sugar & Bottles',
        kind: 'consumable',
        costGhs: 22000,
        supplyCycles: 4,
        description: 'Factory raw materials lasting 4 production rounds.',
      },
    ],
  },
  {
    id: 'accra_cement_factory',
    name: 'Spintex Cement & Iron Rod Factory',
    category: 'factory',
    locationLabel: 'Tema–Spintex Road',
    licenseCostGhs: 440000,
    cycleDurationGameMinutes: 270,
    cyclePayoutGhs: 175000,
    cycleUpkeepGhs: 38000,
    description:
      'Makes bagged cement, iron rods, and roofing sheets for Accra builders.',
    requirements: [
      {
        id: 'cem_prod_line',
        label: 'Cement Kiln & Bagging Line',
        kind: 'asset',
        costGhs: 215000,
        description: 'Heavy factory line filling thousands of bags.',
      },
      {
        id: 'cem_power_substation',
        label: 'Factory Power Plant & Generators',
        kind: 'asset',
        costGhs: 98000,
        description: 'Strong private power so work never slows down.',
      },
      {
        id: 'cem_raw_clinker',
        label: 'Clinker, Limestone & Steel Stock',
        kind: 'consumable',
        costGhs: 32000,
        supplyCycles: 4,
        description: 'Raw factory supplies good for 4 full rounds.',
      },
    ],
  },

  // --- PORTS & LOGISTICS ---
  {
    id: 'tema_harbour_logistics',
    name: 'Tema Port Container Terminal',
    category: 'port',
    locationLabel: 'Tema Harbour Terminal 3',
    licenseCostGhs: 650000,
    cycleDurationGameMinutes: 300,
    cyclePayoutGhs: 275000,
    cycleUpkeepGhs: 58000,
    description:
      'Offloads shipping containers at Tema Port and clears goods into Accra.',
    requirements: [
      {
        id: 'port_cranes',
        label: 'Port Container Lifting Cranes',
        kind: 'asset',
        costGhs: 280000,
        description: 'Giant cranes lifting containers off cargo ships.',
      },
      {
        id: 'port_warehouses',
        label: 'Secured Port Warehouses',
        kind: 'asset',
        costGhs: 185000,
        description: 'Large locked sheds holding cleared goods.',
      },
      {
        id: 'port_container_trucks',
        label: '40ft Container Articulated Trucks',
        kind: 'asset',
        costGhs: 165000,
        description: 'Long trucks hauling goods along Tema Motorway.',
      },
      {
        id: 'port_customs_license',
        label: 'GRA Customs & Port Clearing License',
        kind: 'permit',
        costGhs: 75000,
        description: 'Official port permit to clear and store containers.',
      },
    ],
  },
  {
    id: 'takoradi_export_hub',
    name: 'Takoradi Deepwater Export Hub',
    category: 'port',
    locationLabel: 'Takoradi Harbour Quay',
    licenseCostGhs: 920000,
    cycleDurationGameMinutes: 300,
    cyclePayoutGhs: 410000,
    cycleUpkeepGhs: 86000,
    description:
      'Massive deepwater export base shipping cocoa, timber, and oil supplies.',
    requirements: [
      {
        id: 'tak_cranes',
        label: 'Heavy Marine Ship Cranes',
        kind: 'asset',
        costGhs: 380000,
        description: 'Big dock cranes loading ocean vessels.',
      },
      {
        id: 'tak_warehouses',
        label: 'Cool Dry Export Warehouses',
        kind: 'asset',
        costGhs: 260000,
        description: 'Dry sheds keeping cocoa and parts safe before shipping.',
      },
      {
        id: 'tak_trucks',
        label: 'Heavy Port Hauler Fleet',
        kind: 'asset',
        costGhs: 220000,
        description: 'Long haul trucks bringing goods from the west.',
      },
      {
        id: 'tak_customs',
        label: 'Maritime & Customs Export Permits',
        kind: 'permit',
        costGhs: 110000,
        description: 'Full international export clearance.',
      },
    ],
  },
];

export const CORPORATE_ACQUISITION_CATALOG: CorporateAcquisitionTemplate[] = [
  {
    id: 'corp_accra_beverages',
    name: 'Accra Heritage Breweries Plc',
    sector: 'Drinks & Bottled Water',
    valuationGhs: 650000,
    cycleDurationGameMinutes: 240,
    baseDividendCycleGhs: 42000,
    description:
      'Famous drinks company selling malt, lager, and bottled water across Ghana.',
  },
  {
    id: 'corp_meridian_bank',
    name: 'Meridian Commercial Bank Ghana',
    sector: 'Banking & Finance',
    valuationGhs: 1450000,
    cycleDurationGameMinutes: 240,
    baseDividendCycleGhs: 95000,
    description:
      'Major Ghanaian bank with busy branches in Ridge, Airport, and Kumasi.',
  },
  {
    id: 'corp_goldlink_telecom',
    name: 'GoldLink Mobile & Fiber Corp',
    sector: 'Telecom & MoMo Network',
    valuationGhs: 2600000,
    cycleDurationGameMinutes: 300,
    baseDividendCycleGhs: 175000,
    description:
      'Runs mobile towers, fast internet, and MoMo transfers across all regions.',
  },
  {
    id: 'corp_volta_energy',
    name: 'Volta Industrial Power & Fuel Ltd',
    sector: 'Power & Petroleum',
    valuationGhs: 4500000,
    cycleDurationGameMinutes: 300,
    baseDividendCycleGhs: 320000,
    description:
      'Huge power and fuel supply company powering homes and factories.',
  },
];

