export type ZoneId = 'northern' | 'central' | 'southern';

export type MethodCategory = 'all' | 'tanks' | 'urban' | 'farm';

export type SurfaceId = 'metal' | 'concrete' | 'tiled' | 'paved' | 'unpaved';

export interface AgroZone {
  id: ZoneId;
  name: string;
  avgRainfallMm: number;
  soilType: string;
  aquiferCharacter: string;
  droughtProfile: string;
  priorityStrategy: string;
}

export interface DistrictProfile {
  id: string;
  name: string;
  zone: ZoneId;
  annualRainfallMm: number;
  monsoonSharePct: number;
  groundwaterStatus: 'Safe' | 'Semi-Critical' | 'Critical' | 'Over-Exploited';
  avgWaterTableDepthM: number;
  primaryIntervention: string;
  soilNote: string;
  monthlyWeights: number[]; // 12 weights summing to 1.0 (Jan..Dec)
}

export interface RoofSurface {
  id: SurfaceId;
  label: string;
  coefficient: number;
  description: string;
  suitability: string;
}

export interface ConservationMethod {
  id: string;
  title: string;
  category: Exclude<MethodCategory, 'all'>;
  categoryLabel: string;
  scaleLabel: string;
  image?: string;
  imageAlt?: string;
  schematicId?: 'chain-tanks' | 'percolation-pit' | 'contour-trench';
  summary: string;
  idealFor: string;
  geologyNote: string;
  impactRange: string;
  costEstimateInr: string;
  maintenanceCadence: string;
  steps: string[];
  telanganaContext: string;
}

export const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

// Representative Telangana seasonal rainfall weights (Jan–Dec)
const NORTH_WEIGHTS = [0.01, 0.01, 0.01, 0.015, 0.025, 0.16, 0.28, 0.25, 0.15, 0.06, 0.02, 0.01];
const CENTRAL_WEIGHTS = [0.01, 0.01, 0.015, 0.02, 0.035, 0.14, 0.23, 0.22, 0.18, 0.10, 0.03, 0.01];
const SOUTH_WEIGHTS = [0.01, 0.01, 0.015, 0.025, 0.045, 0.12, 0.19, 0.19, 0.20, 0.13, 0.05, 0.015];

export const AGRO_ZONES: AgroZone[] = [
  {
    id: 'northern',
    name: 'Northern Telangana',
    avgRainfallMm: 1045,
    soilType: 'Deep black cotton & alluvial pockets',
    aquiferCharacter: 'Fractured granite, sandstone, and Gondwana belts',
    droughtProfile: 'Moderate — high peak monsoon intensity with sharp dry-season drop-off',
    priorityStrategy: 'Check dams, chain-tank desilting, and canal-fed recharge ponds',
  },
  {
    id: 'central',
    name: 'Central Telangana',
    avgRainfallMm: 915,
    soilType: 'Red chalka sandy loams & shallow black soils',
    aquiferCharacter: 'Weathered & fractured Archaean granite gneiss',
    droughtProfile: 'Variable — intense urban extraction around Hyderabad and erratic mid-season breaks',
    priorityStrategy: 'Mandatory rooftop rainwater harvesting, recharge shafts, and urban lake buffers',
  },
  {
    id: 'southern',
    name: 'Southern Telangana',
    avgRainfallMm: 695,
    soilType: 'Shallow red gravelly & skeletal chalka soils',
    aquiferCharacter: 'Tight hard-rock granite with thin weathered mantle',
    droughtProfile: 'High vulnerability — frequent rainfall deficits and rapid surface runoff',
    priorityStrategy: 'Contour trenches, farm ponds, micro-irrigation, and community borewell recharge',
  },
];

export const DISTRICTS: DistrictProfile[] = [
  {
    id: 'adilabad',
    name: 'Adilabad',
    zone: 'northern',
    annualRainfallMm: 1120,
    monsoonSharePct: 84,
    groundwaterStatus: 'Safe',
    avgWaterTableDepthM: 7.4,
    primaryIntervention: 'Nala bunds & rock-fill check dams',
    soilNote: 'Deep black soils require slow-infiltration storage',
    monthlyWeights: NORTH_WEIGHTS,
  },
  {
    id: 'khammam',
    name: 'Khammam',
    zone: 'northern',
    annualRainfallMm: 1060,
    monsoonSharePct: 80,
    groundwaterStatus: 'Safe',
    avgWaterTableDepthM: 6.8,
    primaryIntervention: 'Chain-tank interconnection & farm ponds',
    soilNote: 'Alluvial and loamy plains hold high storage',
    monthlyWeights: NORTH_WEIGHTS,
  },
  {
    id: 'nizamabad',
    name: 'Nizamabad',
    zone: 'northern',
    annualRainfallMm: 1015,
    monsoonSharePct: 83,
    groundwaterStatus: 'Semi-Critical',
    avgWaterTableDepthM: 12.1,
    primaryIntervention: 'Sub-surface dykes & irrigation tank desilting',
    soilNote: 'Medium red and black soils over fractured granite',
    monthlyWeights: NORTH_WEIGHTS,
  },
  {
    id: 'karimnagar',
    name: 'Karimnagar',
    zone: 'northern',
    annualRainfallMm: 985,
    monsoonSharePct: 82,
    groundwaterStatus: 'Semi-Critical',
    avgWaterTableDepthM: 11.4,
    primaryIntervention: 'Percolation tanks & drip-irrigated orchards',
    soilNote: 'Red chalka soils favor rapid percolation pits',
    monthlyWeights: NORTH_WEIGHTS,
  },
  {
    id: 'warangal',
    name: 'Warangal',
    zone: 'central',
    annualRainfallMm: 965,
    monsoonSharePct: 79,
    groundwaterStatus: 'Semi-Critical',
    avgWaterTableDepthM: 10.6,
    primaryIntervention: 'Kakatiya tank cascades & urban rooftop RWH',
    soilNote: 'Red loams ideal for community recharge structures',
    monthlyWeights: CENTRAL_WEIGHTS,
  },
  {
    id: 'medak',
    name: 'Medak',
    zone: 'central',
    annualRainfallMm: 890,
    monsoonSharePct: 78,
    groundwaterStatus: 'Critical',
    avgWaterTableDepthM: 14.8,
    primaryIntervention: 'Recharge bore shafts & contour bunding',
    soilNote: 'Thin soil cover accelerates dry-season decline',
    monthlyWeights: CENTRAL_WEIGHTS,
  },
  {
    id: 'hyderabad',
    name: 'Hyderabad',
    zone: 'central',
    annualRainfallMm: 815,
    monsoonSharePct: 75,
    groundwaterStatus: 'Over-Exploited',
    avgWaterTableDepthM: 17.5,
    primaryIntervention: 'Rooftop RWH with first-flush & injection pits',
    soilNote: 'High paved runoff requires engineered recharge shafts',
    monthlyWeights: CENTRAL_WEIGHTS,
  },
  {
    id: 'rangareddy',
    name: 'Rangareddy',
    zone: 'central',
    annualRainfallMm: 795,
    monsoonSharePct: 74,
    groundwaterStatus: 'Critical',
    avgWaterTableDepthM: 16.9,
    primaryIntervention: 'Apartment RWH grids & peri-urban lake revival',
    soilNote: 'Fractured granite zones respond well to deep shafts',
    monthlyWeights: CENTRAL_WEIGHTS,
  },
  {
    id: 'nalgonda',
    name: 'Nalgonda',
    zone: 'southern',
    annualRainfallMm: 730,
    monsoonSharePct: 71,
    groundwaterStatus: 'Critical',
    avgWaterTableDepthM: 15.6,
    primaryIntervention: 'Percolation pits, check dams & dilution recharge',
    soilNote: 'Diluting hard-rock groundwater helps curb mineral concentration',
    monthlyWeights: SOUTH_WEIGHTS,
  },
  {
    id: 'mahabubnagar',
    name: 'Mahabubnagar',
    zone: 'southern',
    annualRainfallMm: 650,
    monsoonSharePct: 68,
    groundwaterStatus: 'Over-Exploited',
    avgWaterTableDepthM: 19.2,
    primaryIntervention: 'Contour trenches, farm ponds & drip irrigation',
    soilNote: 'Shallow skeletal red soils need multi-tier runoff arrest',
    monthlyWeights: SOUTH_WEIGHTS,
  },
];

export const ROOF_SURFACES: RoofSurface[] = [
  {
    id: 'metal',
    label: 'Metal / GI Sheet Roof',
    coefficient: 0.90,
    description: 'Minimal absorption; sheds water rapidly even during light showers.',
    suitability: 'Best for maximum annual capture and industrial sheds',
  },
  {
    id: 'concrete',
    label: 'RCC Concrete Roof',
    coefficient: 0.85,
    description: 'Standard flat terrace common in Hyderabad and district towns.',
    suitability: 'Ideal for direct storage cisterns and recharge pits',
  },
  {
    id: 'tiled',
    label: 'Clay / Mangalore Tile Roof',
    coefficient: 0.75,
    description: 'Slight evaporation and crevice loss; good water quality with leaf screen.',
    suitability: 'Well suited for rural homes and courtyard collection',
  },
  {
    id: 'paved',
    label: 'Paved Stone / Concrete Courtyard',
    coefficient: 0.70,
    description: 'Moderate runoff suitable for ground-level silt traps and recharge.',
    suitability: 'Best directed to groundwater recharge rather than drinking storage',
  },
  {
    id: 'unpaved',
    label: 'Unpaved Soil / Garden Plot',
    coefficient: 0.30,
    description: 'Absorbs most light rain naturally; generates runoff in heavy cloudbursts.',
    suitability: 'Best retained on-site via swales, mulch, and bunds',
  },
];

export const CONSERVATION_METHODS: ConservationMethod[] = [
  {
    id: 'rooftop-rwh',
    title: 'Rooftop Rainwater Harvesting',
    category: 'urban',
    categoryLabel: 'Urban Recharge',
    scaleLabel: 'Home & Apartment',
    image: '/src/assets/images/method_rooftop_rwh_1798603301827.jpg',
    imageAlt: 'Residential concrete rooftop downpipe feeding a first-flush filter and stone-bordered groundwater recharge pit in Hyderabad',
    summary: 'Captures terrace monsoon runoff via gutters and a first-flush diverter into underground sumps or deep recharge pits.',
    idealFor: 'Independent houses, apartment blocks, schools, and offices in Hyderabad, Warangal, and town centers',
    geologyNote: 'Effective across hard-rock granite zones when piped past the low-permeability clay layer into fractured rock.',
    impactRange: '60,000 – 180,000 L/year per 120 m² roof',
    costEstimateInr: '₹12k – ₹45k',
    maintenanceCadence: 'Clean mesh & flush chamber before June monsoon',
    steps: [
      'Slope roof gutters toward a single PVC downpipe (minimum 100 mm diameter) with a leaf-guard screen.',
      'Install a first-flush diverter to discard the initial 2 mm of dusty early-shower runoff before collection.',
      'Route filtered water through a dual-stage gravel, coarse sand, and charcoal chamber.',
      'Split flow between a domestic storage sump (for non-potable reuse) and a stone-filled recharge pit beside the borewell.',
    ],
    telanganaContext: 'Mandatory for plots above 300 sq. m in urban Telangana to reverse steep borewell drops in Greater Hyderabad.',
  },
  {
    id: 'check-dams',
    title: 'Check Dams & Nala Bunds',
    category: 'farm',
    categoryLabel: 'Farm Systems',
    scaleLabel: 'Stream & Watershed',
    image: '/src/assets/images/method_check_dam_1798603301941.jpg',
    imageAlt: 'Low stone-and-concrete check dam storing clear harvested monsoon water along a seasonal stream in the Deccan plateau',
    summary: 'Low masonry or earthen barriers built across seasonal streams (nalas) to slow floodwater, trap fertile silt, and recharge nearby wells.',
    idealFor: 'Watershed communities, gently sloping micro-basins, and dry streams in Nalgonda, Adilabad, and Medak',
    geologyNote: 'Best anchored on exposed bedrock or stable clay seams to prevent under-cutting during intense July–August storms.',
    impactRange: 'Raises nearby open-well levels by 1.5 – 4.0 m',
    costEstimateInr: '₹1.8L – ₹8.5L',
    maintenanceCadence: 'Desilt upstream basin annually after Rabi harvest',
    steps: [
      'Map seasonal stream slope and select a narrow rock-banked section with minimal submerged farmland.',
      'Excavate a foundation key trench anchored cleanly into firm strata to prevent seepage under the wall.',
      'Construct a stepped masonry or boulder core with a central spillway weir and downstream apron to prevent scouring.',
      'Plant vetiver grass and native neem or pongamia saplings along both embankments to stabilize banks.',
    ],
    telanganaContext: 'A series of small check dams spaced 500–800 m apart keeps seasonal Deccan rivulets alive well into winter.',
  },
  {
    id: 'micro-irrigation',
    title: 'Drip & Micro-Irrigation',
    category: 'farm',
    categoryLabel: 'Farm Systems',
    scaleLabel: 'Crop & Orchard',
    image: '/src/assets/images/method_micro_irrigation_1798603302676.jpg',
    imageAlt: 'Precision drip irrigation lines releasing water droplets at crop root zones in reddish Telangana soil',
    summary: 'Delivers measured water droplets directly to crop root zones under low pressure, cutting evaporation and pumping demand dramatically.',
    idealFor: 'Horticulture, cotton, chili, turmeric, and vegetable farms across Southern and Central Telangana',
    geologyNote: 'Crucial in red chalka soils where flood irrigation loses up to half its volume to evaporation and uneven seepage.',
    impactRange: '40% – 60% water savings vs. flood irrigation',
    costEstimateInr: '₹28k – ₹65k / acre',
    maintenanceCadence: 'Flush lateral lines bi-weekly; clean disc filters',
    steps: [
      'Test borewell or farm pond discharge rate and install a primary sand or disc filtration assembly.',
      'Lay buried PVC mainline pipes along the farm edge to reduce UV aging and field obstruction.',
      'Run lateral drip lines matched to crop row spacing with pressure-compensating emitters.',
      'Combine with organic mulching around stems to lock in root-zone moisture during dry spells.',
    ],
    telanganaContext: 'Pairing farm ponds with gravity- or solar-fed drip keeps high-value horticulture viable even in 650 mm rainfall districts.',
  },
  {
    id: 'chain-tanks',
    title: 'Kakatiya Chain Tanks',
    category: 'tanks',
    categoryLabel: 'Traditional Tanks',
    scaleLabel: 'Village Cascade',
    schematicId: 'chain-tanks',
    summary: 'Interconnected gravity-fed irrigation tanks (cheruvus) where overflow from an upper tank replenishes the next downstream basin.',
    idealFor: 'Village irrigation clusters, natural valley drainage lines, and silt-recovery programs',
    geologyNote: 'Leverages Telangana’s undulating granite topography so no monsoon surplus escapes out of the local sub-basin.',
    impactRange: 'Stores 100% of cascading storm runoff across basins',
    costEstimateInr: '₹5L – ₹35L',
    maintenanceCadence: 'Repair sluice gates, bund cracks, and clear feeder channels pre-monsoon',
    steps: [
      'Clear encroached or silted feeder channels (rajukaluva) linking upper ridge runoff to the head tank.',
      'Desilt the tank bed and return nutrient-rich silt to neighboring dryland farms as natural soil amendment.',
      'Reinforce earthen bunds with granite revetment pitching on the inner water-facing slope.',
      'Restore surplus weirs (alugu) and sluice controls (thoomu) to balance gravity cascade flow cleanly.',
    ],
    telanganaContext: 'Over 46,000 historic tanks built during the Kakatiya era form the backbone of Telangana’s drought resilience heritage.',
  },
  {
    id: 'percolation-pits',
    title: 'Percolation Pits & Recharge Shafts',
    category: 'urban',
    categoryLabel: 'Urban Recharge',
    scaleLabel: 'Plot & Borewell',
    schematicId: 'percolation-pit',
    summary: 'Layered stone, gravel, and coarse-sand filtration chambers built near defunct or declining borewells to guide rainwater underground.',
    idealFor: 'Urban residential plots, apartment driveways, public parks, and roadside storm drains',
    geologyNote: 'Essential in weathered granite where surface clay slows natural soaking; shafts bridge water into deeper fractures.',
    impactRange: 'Recharges 80% – 92% of captured storm volume',
    costEstimateInr: '₹8k – ₹32k',
    maintenanceCadence: 'Replace top sand layer and inspect silt trap annually',
    steps: [
      'Excavate a 1.5 m × 1.5 m × 2.0 m pit positioned at least 1.5 m away from building foundations.',
      'Construct perforated brick or precast concrete ring walls to prevent soil collapse.',
      'Layer the pit from bottom to top with 40 mm granite boulders, 20 mm gravel, and washed coarse river sand.',
      'Add a removable silt trap and steel grating cover at ground level for easy monsoon cleaning.',
    ],
    telanganaContext: 'Targeted recharge around declining community borewells consistently restores dry-season yield within two monsoons.',
  },
  {
    id: 'contour-trenching',
    title: 'Contour Bunds & Trenches',
    category: 'farm',
    categoryLabel: 'Farm Systems',
    scaleLabel: 'Sloping Dryland',
    schematicId: 'contour-trench',
    summary: 'Shallow earthen embankments and trenches dug along equal elevation contours to halt sheet erosion and soak rainwater evenly into hills and fields.',
    idealFor: 'Undulating rainfed farms, degraded hill slopes, and stony drylands in Mahabubnagar and Vikarabad',
    geologyNote: 'Slows high-velocity runoff on shallow red gravelly soil, giving water hours instead of minutes to infiltrate.',
    impactRange: 'Retains 35% – 55% more soil moisture after rain',
    costEstimateInr: '₹6k – ₹18k / hectare',
    maintenanceCadence: 'Patch breached bund sections after heavy August cloudbursts',
    steps: [
      'Survey equal-elevation contour lines across the slope using a simple A-frame level or laser marker.',
      'Dig staggered trenches (0.6 m deep × 0.6 m wide) spaced 5–10 m apart down the gradient.',
      'Stack excavated soil immediately on the downhill rim to form a compacted earthen bund.',
      'Seed native grasses, stylosanthes, or drought-hardy agroforestry trees along every bund crest.',
    ],
    telanganaContext: 'Combining contour trenches on upper ridges with a dugout farm pond below turns barren slopes into green micro-watersheds.',
  },
];
