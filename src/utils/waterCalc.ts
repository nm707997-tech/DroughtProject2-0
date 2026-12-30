import { ConservationMethod, DistrictProfile, MethodCategory, MONTHS } from '../data/telanganaData';

export type AreaUnit = 'sqm' | 'sqft';

export interface RainwaterInput {
  catchmentArea: number;
  areaUnit: AreaUnit;
  annualRainfallMm: number;
  runoffCoefficient: number;
  filterEfficiency?: number; // Default 0.90 (accounts for first-flush & filter losses)
  householdSize: number;
  dailyDemandLpcd: number; // Liters per capita per day
  monthlyWeights: number[];
  tankerCostPerKl?: number; // INR per 1,000 liters (default ₹120)
}

export interface MonthlyYield {
  month: string;
  rainfallMm: number;
  harvestedLiters: number;
  demandLiters: number;
  surplusLiters: number;
}

export interface RainwaterValidationErrors {
  catchmentArea?: string;
  annualRainfallMm?: string;
  runoffCoefficient?: string;
  householdSize?: string;
  dailyDemandLpcd?: string;
}

export interface RainwaterResult {
  areaSqm: number;
  effectiveRainfallMm: number;
  annualGrossLiters: number;
  annualHarvestedLiters: number;
  annualHarvestedCubicM: number;
  annualDemandLiters: number;
  demandCoveragePct: number;
  supplyDaysCovered: number;
  suggestedTankLiters: number;
  firstFlushLitersPerEvent: number;
  peakMonthLiters: number;
  peakMonthName: string;
  rechargePit: {
    lengthM: number;
    widthM: number;
    depthM: number;
    volumeCubicM: number;
    designStormLiters: number;
  };
  estimatedAnnualSavingsInr: number;
  monthly: MonthlyYield[];
}

export interface AquiferParams {
  rainfallIntensityMmPerHr: number; // 10 - 120
  permeabilityPct: number; // 10 - 90
  structureMode: 'none' | 'pits' | 'checkdam' | 'cascade';
  extractionDemandPct: number; // 10 - 100
}

export interface AquiferSimulationOutput {
  runoffPct: number;
  infiltrationPct: number;
  evaporationPct: number;
  waterTableLevelPct: number; // 15 - 92 visual percentage height
  annualDeltaM: number; // Estimated net annual water table change in meters
  rechargePerHectareKl: number;
  status: 'surplus' | 'balanced' | 'deficit';
  statusLabel: string;
  explanation: string;
}

export const SQFT_TO_SQM = 0.092903;

export function validateRainwaterInput(input: RainwaterInput): RainwaterValidationErrors {
  const errors: RainwaterValidationErrors = {};
  if (!Number.isFinite(input.catchmentArea) || input.catchmentArea <= 0) {
    errors.catchmentArea = 'Enter a catchment area greater than zero.';
  } else if (input.areaUnit === 'sqm' && input.catchmentArea > 50000) {
    errors.catchmentArea = 'Area exceeds 50,000 m². Enter a single plot or campus roof area.';
  } else if (input.areaUnit === 'sqft' && input.catchmentArea > 538000) {
    errors.catchmentArea = 'Area exceeds 538,000 sq. ft. Enter a single plot or campus roof area.';
  }

  if (!Number.isFinite(input.annualRainfallMm) || input.annualRainfallMm < 100 || input.annualRainfallMm > 3500) {
    errors.annualRainfallMm = 'Rainfall must be between 100 mm and 3,500 mm per year.';
  }

  if (!Number.isFinite(input.runoffCoefficient) || input.runoffCoefficient <= 0 || input.runoffCoefficient > 1) {
    errors.runoffCoefficient = 'Runoff coefficient must be between 0.05 and 1.00.';
  }

  if (!Number.isFinite(input.householdSize) || input.householdSize < 1 || input.householdSize > 1000) {
    errors.householdSize = 'Enter between 1 and 1,000 occupants.';
  }

  if (!Number.isFinite(input.dailyDemandLpcd) || input.dailyDemandLpcd < 20 || input.dailyDemandLpcd > 400) {
    errors.dailyDemandLpcd = 'Daily demand should be between 20 and 400 liters per person.';
  }

  return errors;
}

function normalizeWeights(weights: number[]): number[] {
  if (weights.length !== 12) {
    return Array(12).fill(1 / 12);
  }
  const sum = weights.reduce((acc, w) => acc + Math.max(0, w), 0);
  if (sum <= 0) {
    return Array(12).fill(1 / 12);
  }
  return weights.map((w) => Math.max(0, w) / sum);
}

export function calculateRainwaterHarvest(input: RainwaterInput): RainwaterResult {
  const areaSqm =
    input.areaUnit === 'sqft' ? input.catchmentArea * SQFT_TO_SQM : input.catchmentArea;
  const filterEfficiency = input.filterEfficiency ?? 0.9;
  const tankerCostPerKl = input.tankerCostPerKl ?? 120;
  const weights = normalizeWeights(input.monthlyWeights);

  const annualGrossLiters = areaSqm * input.annualRainfallMm * input.runoffCoefficient;
  const annualHarvestedLiters = Math.round(annualGrossLiters * filterEfficiency);
  const annualHarvestedCubicM = Number((annualHarvestedLiters / 1000).toFixed(1));

  const annualDemandLiters = Math.round(input.householdSize * input.dailyDemandLpcd * 365);
  const demandCoveragePct =
    annualDemandLiters > 0
      ? Number(Math.min(999, (annualHarvestedLiters / annualDemandLiters) * 100).toFixed(1))
      : 0;
  const supplyDaysCovered =
    input.householdSize * input.dailyDemandLpcd > 0
      ? Math.round(annualHarvestedLiters / (input.householdSize * input.dailyDemandLpcd))
      : 0;

  // First-flush diversion rule of thumb: 2 mm of initial rainfall discarded
  const firstFlushLitersPerEvent = Math.round(areaSqm * 2);

  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let peakMonthLiters = 0;
  let peakMonthName: string = MONTHS[0];

  const monthly: MonthlyYield[] = MONTHS.map((month, idx) => {
    const rainfallMm = Number((input.annualRainfallMm * weights[idx]).toFixed(1));
    const harvestedLiters = Math.round(annualHarvestedLiters * weights[idx]);
    const demandLiters = Math.round(
      input.householdSize * input.dailyDemandLpcd * daysInMonth[idx]
    );
    if (harvestedLiters > peakMonthLiters) {
      peakMonthLiters = harvestedLiters;
      peakMonthName = month;
    }
    return {
      month,
      rainfallMm,
      harvestedLiters,
      demandLiters,
      surplusLiters: harvestedLiters - demandLiters,
    };
  });

  // Practical storage tank: ~20 days of household demand or 35% of peak monsoon month, rounded to nearest 500 L
  const rawTank = Math.min(
    input.householdSize * input.dailyDemandLpcd * 20,
    Math.max(1000, peakMonthLiters * 0.45)
  );
  const suggestedTankLiters = Math.max(1000, Math.round(rawTank / 500) * 500);

  // Design recharge pit based on 25 mm peak hourly storm event captured over catchment
  const designStormMm = 25;
  const designStormLiters = Math.round(areaSqm * designStormMm * input.runoffCoefficient);
  // Accounting for ~40% void ratio in gravel/boulder filter media, pit gross volume = storm m³ / 0.55
  const effectiveVolume = Math.max(2.25, designStormLiters / 1000 / 0.55);
  const depthM = effectiveVolume > 12 ? 2.5 : 2.0;
  const footprint = effectiveVolume / depthM;
  const sideBase = Math.max(1.0, Math.sqrt(footprint));
  const widthM = Number(Math.min(4.0, Math.round(sideBase * 2) / 2).toFixed(1));
  const lengthM = Number(
    Math.max(widthM, Math.round((footprint / widthM) * 2) / 2).toFixed(1)
  );
  const volumeCubicM = Number((lengthM * widthM * depthM).toFixed(1));

  // Tanker savings only apply to water that offsets domestic demand
  const usableOffsetKl = Math.min(annualHarvestedLiters, annualDemandLiters) / 1000;
  const estimatedAnnualSavingsInr = Math.round(usableOffsetKl * tankerCostPerKl);

  return {
    areaSqm: Number(areaSqm.toFixed(1)),
    effectiveRainfallMm: Number(
      (input.annualRainfallMm * input.runoffCoefficient * filterEfficiency).toFixed(1)
    ),
    annualGrossLiters: Math.round(annualGrossLiters),
    annualHarvestedLiters,
    annualHarvestedCubicM,
    annualDemandLiters,
    demandCoveragePct,
    supplyDaysCovered,
    suggestedTankLiters,
    firstFlushLitersPerEvent,
    peakMonthLiters,
    peakMonthName,
    rechargePit: {
      lengthM,
      widthM,
      depthM,
      volumeCubicM,
      designStormLiters,
    },
    estimatedAnnualSavingsInr,
    monthly,
  };
}

export function simulateAquiferStep(params: AquiferParams): AquiferSimulationOutput {
  const intensityFactor = Math.max(0.1, Math.min(1.5, params.rainfallIntensityMmPerHr / 60));
  const basePerm = Math.max(10, Math.min(90, params.permeabilityPct));

  // Structure bonus shifts runoff into deep infiltration
  const structureBonus: Record<AquiferParams['structureMode'], number> = {
    none: 0,
    pits: 16,
    checkdam: 26,
    cascade: 36,
  };

  // Heavy storms generate more runoff; structures counteract it
  const rawInfiltration =
    basePerm * 0.42 + structureBonus[params.structureMode] - (intensityFactor - 0.6) * 14;
  const infiltrationPct = Math.round(Math.max(6, Math.min(68, rawInfiltration)));

  const evaporationPct = Math.round(
    Math.max(18, Math.min(40, 34 - intensityFactor * 7 - (params.structureMode === 'pits' ? 4 : 0)))
  );

  const runoffPct = Math.max(4, 100 - infiltrationPct - evaporationPct);

  // Compute annual water balance proxy (net delta in meters of water table)
  const rechargeSupply = (infiltrationPct / 100) * (params.rainfallIntensityMmPerHr * 1.45);
  const extractionDraw = (params.extractionDemandPct / 100) * 38;
  const rawDeltaM = (rechargeSupply - extractionDraw) / 7.5;
  const annualDeltaM = Number(Math.max(-4.5, Math.min(4.2, rawDeltaM)).toFixed(2));

  // Map net delta & infiltration to visual water table percentage (16% - 90%)
  const waterTableLevelPct = Math.round(
    Math.max(16, Math.min(90, 50 + annualDeltaM * 10.5))
  );

  // Recharge volume proxy per hectare over an 850 mm effective monsoon season
  const seasonMm = Math.round(350 + params.rainfallIntensityMmPerHr * 8.2);
  const rechargePerHectareKl = Math.round((seasonMm * 10 * infiltrationPct) / 100);

  let status: AquiferSimulationOutput['status'] = 'balanced';
  let statusLabel = 'Balanced';
  let explanation = 'Monsoon recharge approximately matches seasonal borewell pumping.';

  if (annualDeltaM >= 0.45) {
    status = 'surplus';
    statusLabel = 'Recharge Surplus';
    explanation =
      'Recharge structures keep runoff inside the sub-basin, steadily lifting the granite water table.';
  } else if (annualDeltaM <= -0.45) {
    status = 'deficit';
    statusLabel = 'Aquifer Deficit';
    explanation =
      'Surface runoff and borewell pumping outpace natural soaking; add pits or check dams to stabilize levels.';
  }

  return {
    runoffPct,
    infiltrationPct,
    evaporationPct,
    waterTableLevelPct,
    annualDeltaM,
    rechargePerHectareKl,
    status,
    statusLabel,
    explanation,
  };
}

export function filterMethods(
  methods: ConservationMethod[],
  category: MethodCategory,
  searchQuery = ''
): ConservationMethod[] {
  const q = searchQuery.trim().toLowerCase();
  return methods.filter((m) => {
    const matchesCat = category === 'all' || m.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      m.title.toLowerCase().includes(q) ||
      m.summary.toLowerCase().includes(q) ||
      m.idealFor.toLowerCase().includes(q) ||
      m.categoryLabel.toLowerCase().includes(q)
    );
  });
}

export type DistrictSortKey = 'name' | 'annualRainfallMm' | 'avgWaterTableDepthM' | 'monsoonSharePct';

export function sortDistricts(
  districts: DistrictProfile[],
  sortKey: DistrictSortKey,
  direction: 'asc' | 'desc'
): DistrictProfile[] {
  const copy = [...districts];
  copy.sort((a, b) => {
    let cmp = 0;
    if (sortKey === 'name') {
      cmp = a.name.localeCompare(b.name);
    } else {
      cmp = a[sortKey] - b[sortKey];
    }
    return direction === 'asc' ? cmp : -cmp;
  });
  return copy;
}

export function formatLiters(liters: number): string {
  return new Intl.NumberFormat('en-IN').format(Math.round(liters));
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}
