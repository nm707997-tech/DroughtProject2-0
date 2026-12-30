import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRainwaterHarvest,
  validateRainwaterInput,
  simulateAquiferStep,
  filterMethods,
  sortDistricts,
  SQFT_TO_SQM,
} from './waterCalc';
import { CONSERVATION_METHODS, DISTRICTS } from '../data/telanganaData';

const hyderabadWeights = [0.01, 0.01, 0.015, 0.02, 0.035, 0.14, 0.23, 0.22, 0.18, 0.10, 0.03, 0.01];

test('calculateRainwaterHarvest computes accurate metric yield and monthly totals', () => {
  const result = calculateRainwaterHarvest({
    catchmentArea: 100,
    areaUnit: 'sqm',
    annualRainfallMm: 800,
    runoffCoefficient: 0.85,
    filterEfficiency: 0.9,
    householdSize: 4,
    dailyDemandLpcd: 135,
    monthlyWeights: hyderabadWeights,
  });

  // 100 * 800 * 0.85 * 0.9 = 61,200 liters
  assert.equal(result.areaSqm, 100);
  assert.equal(result.annualGrossLiters, 68000);
  assert.equal(result.annualHarvestedLiters, 61200);
  assert.equal(result.annualHarvestedCubicM, 61.2);
  assert.equal(result.firstFlushLitersPerEvent, 200);
  assert.equal(result.peakMonthName, 'Jul');
  assert.equal(result.monthly.length, 12);

  const sumMonthlyRain = result.monthly.reduce((s, m) => s + m.rainfallMm, 0);
  assert.ok(Math.abs(sumMonthlyRain - 800) < 0.8);
});

test('calculateRainwaterHarvest converts square feet accurately to square meters', () => {
  const result = calculateRainwaterHarvest({
    catchmentArea: 1000,
    areaUnit: 'sqft',
    annualRainfallMm: 1000,
    runoffCoefficient: 0.9,
    filterEfficiency: 0.9,
    householdSize: 5,
    dailyDemandLpcd: 135,
    monthlyWeights: hyderabadWeights,
  });

  assert.ok(Math.abs(result.areaSqm - 1000 * SQFT_TO_SQM) < 0.2);
  const expected = Math.round(1000 * SQFT_TO_SQM * 1000 * 0.9 * 0.9);
  assert.equal(result.annualHarvestedLiters, expected);
});

test('validateRainwaterInput catches zero, negative, and out-of-range inputs', () => {
  const errors = validateRainwaterInput({
    catchmentArea: 0,
    areaUnit: 'sqm',
    annualRainfallMm: 50,
    runoffCoefficient: 1.4,
    householdSize: 0,
    dailyDemandLpcd: 5,
    monthlyWeights: hyderabadWeights,
  });

  assert.ok(errors.catchmentArea);
  assert.ok(errors.annualRainfallMm);
  assert.ok(errors.runoffCoefficient);
  assert.ok(errors.householdSize);
  assert.ok(errors.dailyDemandLpcd);
});

test('simulateAquiferStep shows recharge improvement with structures enabled', () => {
  const bare = simulateAquiferStep({
    rainfallIntensityMmPerHr: 50,
    permeabilityPct: 40,
    structureMode: 'none',
    extractionDemandPct: 60,
  });
  const cascade = simulateAquiferStep({
    rainfallIntensityMmPerHr: 50,
    permeabilityPct: 40,
    structureMode: 'cascade',
    extractionDemandPct: 60,
  });

  assert.equal(bare.runoffPct + bare.infiltrationPct + bare.evaporationPct, 100);
  assert.equal(cascade.runoffPct + cascade.infiltrationPct + cascade.evaporationPct, 100);
  assert.ok(cascade.infiltrationPct > bare.infiltrationPct);
  assert.ok(cascade.runoffPct < bare.runoffPct);
  assert.ok(cascade.annualDeltaM > bare.annualDeltaM);
  assert.ok(cascade.waterTableLevelPct > bare.waterTableLevelPct);
});

test('filterMethods and sortDistricts return expected subsets and order', () => {
  const urban = filterMethods(CONSERVATION_METHODS, 'urban');
  assert.ok(urban.length >= 2);
  assert.ok(urban.every((m) => m.category === 'urban'));

  const searchHits = filterMethods(CONSERVATION_METHODS, 'all', 'kakatiya');
  assert.equal(searchHits.length, 1);
  assert.equal(searchHits[0].id, 'chain-tanks');

  const byRainDesc = sortDistricts(DISTRICTS, 'annualRainfallMm', 'desc');
  assert.ok(byRainDesc[0].annualRainfallMm >= byRainDesc[byRainDesc.length - 1].annualRainfallMm);

  const byDepthAsc = sortDistricts(DISTRICTS, 'avgWaterTableDepthM', 'asc');
  assert.ok(byDepthAsc[0].avgWaterTableDepthM <= byDepthAsc[byDepthAsc.length - 1].avgWaterTableDepthM);
});
