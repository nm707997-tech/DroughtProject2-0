import { BookmarkPlus, Check, Copy, Download, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DISTRICTS, ROOF_SURFACES, SurfaceId } from '../data/telanganaData';
import {
  AreaUnit,
  calculateRainwaterHarvest,
  formatInr,
  formatLiters,
  validateRainwaterInput,
} from '../utils/waterCalc';

export interface SavedEstimate {
  id: string;
  label: string;
  districtId: string;
  districtName: string;
  catchmentArea: number;
  areaUnit: AreaUnit;
  annualRainfallMm: number;
  surfaceId: SurfaceId;
  householdSize: number;
  dailyDemandLpcd: number;
  annualHarvestedLiters: number;
  demandCoveragePct: number;
  savedAt: string;
}

const STORAGE_KEY = 'telangana-water-hub-saved-estimates-v1';

interface HarvestCalculatorProps {
  selectedDistrictId: string;
  onDistrictChange: (districtId: string) => void;
}

export function HarvestCalculator({
  selectedDistrictId,
  onDistrictChange,
}: HarvestCalculatorProps) {
  const activeDistrict = useMemo(
    () => DISTRICTS.find((d) => d.id === selectedDistrictId) || DISTRICTS[6],
    [selectedDistrictId]
  );

  const [catchmentAreaStr, setCatchmentAreaStr] = useState('150');
  const [areaUnit, setAreaUnit] = useState<AreaUnit>('sqm');
  const [surfaceId, setSurfaceId] = useState<SurfaceId>('concrete');
  const [customRainfallStr, setCustomRainfallStr] = useState(
    String(activeDistrict.annualRainfallMm)
  );
  const [householdSizeStr, setHouseholdSizeStr] = useState('5');
  const [dailyDemandStr, setDailyDemandStr] = useState('135');
  const [scenarioLabel, setScenarioLabel] = useState('');
  const [saveError, setSaveError] = useState('');
  const [copied, setCopied] = useState(false);

  const [savedEstimates, setSavedEstimates] = useState<SavedEstimate[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Sync rainfall field whenever user switches district (e.g. from Regional Atlas or dropdown)
  useEffect(() => {
    setCustomRainfallStr(String(activeDistrict.annualRainfallMm));
  }, [activeDistrict]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedEstimates));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedEstimates]);

  const activeSurface = useMemo(
    () => ROOF_SURFACES.find((s) => s.id === surfaceId) || ROOF_SURFACES[1],
    [surfaceId]
  );

  const parsedInput = useMemo(
    () => ({
      catchmentArea: Number(catchmentAreaStr),
      areaUnit,
      annualRainfallMm: Number(customRainfallStr),
      runoffCoefficient: activeSurface.coefficient,
      filterEfficiency: 0.9,
      householdSize: Number(householdSizeStr),
      dailyDemandLpcd: Number(dailyDemandStr),
      monthlyWeights: activeDistrict.monthlyWeights,
    }),
    [
      catchmentAreaStr,
      areaUnit,
      customRainfallStr,
      activeSurface.coefficient,
      householdSizeStr,
      dailyDemandStr,
      activeDistrict.monthlyWeights,
    ]
  );

  const validationErrors = useMemo(() => {
    const errs = validateRainwaterInput(parsedInput);
    if (catchmentAreaStr.trim() === '') errs.catchmentArea = 'Please enter a catchment area.';
    if (customRainfallStr.trim() === '') errs.annualRainfallMm = 'Please enter annual rainfall (mm).';
    if (householdSizeStr.trim() === '') errs.householdSize = 'Please enter number of occupants.';
    if (dailyDemandStr.trim() === '') errs.dailyDemandLpcd = 'Please enter daily demand per person.';
    return errs;
  }, [parsedInput, catchmentAreaStr, customRainfallStr, householdSizeStr, dailyDemandStr]);

  const hasErrors = Object.keys(validationErrors).length > 0;

  const result = useMemo(
    () => (hasErrors ? null : calculateRainwaterHarvest(parsedInput)),
    [hasErrors, parsedInput]
  );

  const maxMonthlyValue = useMemo(() => {
    if (!result) return 1;
    return Math.max(
      1,
      ...result.monthly.map((m) => Math.max(m.harvestedLiters, m.demandLiters))
    );
  }, [result]);

  const handleSaveScenario = () => {
    if (!result || hasErrors) {
      setSaveError('Fix highlighted input errors before saving.');
      return;
    }
    const label =
      scenarioLabel.trim() ||
      `${activeDistrict.name} · ${catchmentAreaStr} ${areaUnit === 'sqm' ? 'm²' : 'sq ft'}`;

    const entry: SavedEstimate = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      districtId: activeDistrict.id,
      districtName: activeDistrict.name,
      catchmentArea: Number(catchmentAreaStr),
      areaUnit,
      annualRainfallMm: Number(customRainfallStr),
      surfaceId,
      householdSize: Number(householdSizeStr),
      dailyDemandLpcd: Number(dailyDemandStr),
      annualHarvestedLiters: result.annualHarvestedLiters,
      demandCoveragePct: result.demandCoveragePct,
      savedAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };
    setSavedEstimates((prev) => [entry, ...prev].slice(0, 8));
    setScenarioLabel('');
    setSaveError('');
  };

  const handleLoadScenario = (entry: SavedEstimate) => {
    onDistrictChange(entry.districtId);
    setCatchmentAreaStr(String(entry.catchmentArea));
    setAreaUnit(entry.areaUnit);
    setSurfaceId(entry.surfaceId);
    setHouseholdSizeStr(String(entry.householdSize));
    setDailyDemandStr(String(entry.dailyDemandLpcd));
    // Delay rainfall override slightly so it overrides district effect
    window.setTimeout(() => {
      setCustomRainfallStr(String(entry.annualRainfallMm));
    }, 0);
  };

  const handleDeleteScenario = (id: string) => {
    setSavedEstimates((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCopySummary = async () => {
    if (!result) return;
    const text = [
      `Telangana Water Hub — Rainwater Harvesting Estimate`,
      `District: ${activeDistrict.name} (${customRainfallStr} mm/yr)`,
      `Catchment Area: ${result.areaSqm} m² (${activeSurface.label}, coeff ${activeSurface.coefficient})`,
      `Annual Harvestable Water: ${formatLiters(result.annualHarvestedLiters)} L (${result.annualHarvestedCubicM} m³)`,
      `Domestic Demand Coverage: ${result.demandCoveragePct}% (${result.supplyDaysCovered} days/yr)`,
      `Recommended Storage Tank: ${formatLiters(result.suggestedTankLiters)} L`,
      `Recommended Recharge Pit: ${result.rechargePit.lengthM}m × ${result.rechargePit.widthM}m × ${result.rechargePit.depthM}m`,
      `Estimated Annual Tanker Savings: ${formatInr(result.estimatedAnnualSavingsInr)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!result) return;
    const rows = [
      ['Month', 'Rainfall (mm)', 'Harvested Water (L)', 'Household Demand (L)', 'Balance (L)'],
      ...result.monthly.map((m) => [
        m.month,
        m.rainfallMm,
        m.harvestedLiters,
        m.demandLiters,
        m.surplusLiters,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rainwater-estimate-${activeDistrict.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="calculator" className="border-b border-[#D8E2E7] bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#0B6E82]">Interactive Calculator</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#102029] sm:text-4xl [text-wrap:balance]">
            Rainwater harvesting estimator
          </h2>
          <p className="mt-2 text-base text-[#49606C]">
            Calculate annual collection volume, monthly monsoon storage balance, recharge pit
            dimensions, and potential tanker savings for any home, apartment, or school in
            Telangana.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Input Column */}
          <div className="space-y-6 rounded-lg border border-[#D8E2E7] bg-[#F6F8F9] p-6 lg:col-span-5">
            <div>
              <label htmlFor="calc-district" className="block text-sm font-semibold text-[#102029]">
                Telangana District
              </label>
              <select
                id="calc-district"
                value={activeDistrict.id}
                onChange={(e) => onDistrictChange(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D8E2E7] bg-white px-3 py-2 text-sm text-[#102029] focus:border-[#0B6E82] focus:outline-none"
              >
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.annualRainfallMm} mm/yr · {d.groundwaterStatus})
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-[#49606C]">{activeDistrict.soilNote}</p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="calc-area" className="text-sm font-semibold text-[#102029]">
                  Roof / Catchment Area
                </label>
                <div
                  role="group"
                  aria-label="Area unit"
                  className="inline-flex rounded-md border border-[#D8E2E7] bg-white p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (areaUnit === 'sqft') {
                        const val = Number(catchmentAreaStr);
                        if (Number.isFinite(val) && val > 0) {
                          setCatchmentAreaStr(String(Math.round(val * 0.092903)));
                        }
                        setAreaUnit('sqm');
                      }
                    }}
                    className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      areaUnit === 'sqm'
                        ? 'bg-[#0B6E82] text-white'
                        : 'text-[#49606C] hover:text-[#102029]'
                    }`}
                  >
                    sq m
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (areaUnit === 'sqm') {
                        const val = Number(catchmentAreaStr);
                        if (Number.isFinite(val) && val > 0) {
                          setCatchmentAreaStr(String(Math.round(val / 0.092903)));
                        }
                        setAreaUnit('sqft');
                      }
                    }}
                    className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      areaUnit === 'sqft'
                        ? 'bg-[#0B6E82] text-white'
                        : 'text-[#49606C] hover:text-[#102029]'
                    }`}
                  >
                    sq ft
                  </button>
                </div>
              </div>
              <input
                id="calc-area"
                type="number"
                min={1}
                step="any"
                value={catchmentAreaStr}
                onChange={(e) => setCatchmentAreaStr(e.target.value)}
                aria-invalid={Boolean(validationErrors.catchmentArea)}
                className={`mt-1.5 min-h-[42px] w-full rounded-md border bg-white px-3 py-2 font-mono text-sm text-[#102029] tabular-nums focus:outline-none ${
                  validationErrors.catchmentArea
                    ? 'border-[#B45309] focus:border-[#B45309]'
                    : 'border-[#D8E2E7] focus:border-[#0B6E82]'
                }`}
              />
              {validationErrors.catchmentArea && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#B45309]">
                  {validationErrors.catchmentArea}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="calc-surface" className="block text-sm font-semibold text-[#102029]">
                Catchment Surface Type
              </label>
              <select
                id="calc-surface"
                value={surfaceId}
                onChange={(e) => setSurfaceId(e.target.value as SurfaceId)}
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D8E2E7] bg-white px-3 py-2 text-sm text-[#102029] focus:border-[#0B6E82] focus:outline-none"
              >
                {ROOF_SURFACES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} (runoff coeff {s.coefficient.toFixed(2)})
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-[#49606C]">{activeSurface.description}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="calc-rainfall"
                  className="block text-xs font-semibold text-[#102029]"
                >
                  Rainfall (mm/yr)
                </label>
                <input
                  id="calc-rainfall"
                  type="number"
                  min={100}
                  max={3500}
                  value={customRainfallStr}
                  onChange={(e) => setCustomRainfallStr(e.target.value)}
                  aria-invalid={Boolean(validationErrors.annualRainfallMm)}
                  className={`mt-1.5 min-h-[40px] w-full rounded-md border bg-white px-3 py-2 font-mono text-sm text-[#102029] tabular-nums focus:outline-none ${
                    validationErrors.annualRainfallMm
                      ? 'border-[#B45309]'
                      : 'border-[#D8E2E7] focus:border-[#0B6E82]'
                  }`}
                />
                {validationErrors.annualRainfallMm && (
                  <p role="alert" className="mt-1 text-[11px] font-medium text-[#B45309]">
                    {validationErrors.annualRainfallMm}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="calc-people"
                  className="block text-xs font-semibold text-[#102029]"
                >
                  Occupants
                </label>
                <input
                  id="calc-people"
                  type="number"
                  min={1}
                  max={1000}
                  value={householdSizeStr}
                  onChange={(e) => setHouseholdSizeStr(e.target.value)}
                  aria-invalid={Boolean(validationErrors.householdSize)}
                  className={`mt-1.5 min-h-[40px] w-full rounded-md border bg-white px-3 py-2 font-mono text-sm text-[#102029] tabular-nums focus:outline-none ${
                    validationErrors.householdSize
                      ? 'border-[#B45309]'
                      : 'border-[#D8E2E7] focus:border-[#0B6E82]'
                  }`}
                />
                {validationErrors.householdSize && (
                  <p role="alert" className="mt-1 text-[11px] font-medium text-[#B45309]">
                    {validationErrors.householdSize}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="calc-lpcd"
                  className="block text-xs font-semibold text-[#102029]"
                >
                  Demand (LPCD)
                </label>
                <input
                  id="calc-lpcd"
                  type="number"
                  min={20}
                  max={400}
                  value={dailyDemandStr}
                  onChange={(e) => setDailyDemandStr(e.target.value)}
                  aria-invalid={Boolean(validationErrors.dailyDemandLpcd)}
                  className={`mt-1.5 min-h-[40px] w-full rounded-md border bg-white px-3 py-2 font-mono text-sm text-[#102029] tabular-nums focus:outline-none ${
                    validationErrors.dailyDemandLpcd
                      ? 'border-[#B45309]'
                      : 'border-[#D8E2E7] focus:border-[#0B6E82]'
                  }`}
                />
                {validationErrors.dailyDemandLpcd && (
                  <p role="alert" className="mt-1 text-[11px] font-medium text-[#B45309]">
                    {validationErrors.dailyDemandLpcd}
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-[#D8E2E7] pt-4 text-xs text-[#49606C]">
              <p className="font-mono text-[11px] text-[#102029]">
                Yield = Area (m²) × Rainfall (mm) × Runoff Coeff × 0.90 filter factor
              </p>
              <p className="mt-1">
                Standard urban domestic baseline in India is 135 liters per person per day
                (LPCD). The 0.90 factor accounts for first-flush diversion and filter losses.
              </p>
            </div>

            {/* Save Scenario Controls */}
            <div className="border-t border-[#D8E2E7] pt-4">
              <label
                htmlFor="scenario-name"
                className="block text-xs font-semibold text-[#102029]"
              >
                Save estimate for comparison
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="scenario-name"
                  type="text"
                  value={scenarioLabel}
                  onChange={(e) => setScenarioLabel(e.target.value)}
                  placeholder={`e.g. ${activeDistrict.name} terrace`}
                  className="min-h-[40px] flex-1 rounded-md border border-[#D8E2E7] bg-white px-3 py-2 text-sm text-[#102029] placeholder:text-[#667B87] focus:border-[#0B6E82] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveScenario}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0B6E82] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#085160] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                  Save
                </button>
              </div>
              {saveError && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#B45309]">
                  {saveError}
                </p>
              )}
            </div>
          </div>

          {/* Results Column */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {!result ? (
              <div className="flex min-h-[360px] flex-col items-center justify-center rounded-lg border border-[#D8E2E7] bg-[#F6F8F9] p-8 text-center">
                <p className="font-display text-2xl font-semibold text-[#102029]">
                  Check your inputs to see results
                </p>
                <p className="mt-2 max-w-md text-sm text-[#49606C]">
                  One or more values are outside the valid range. Correct the highlighted
                  field to calculate annual rainwater yield and tank sizing.
                </p>
              </div>
            ) : (
              <>
                {/* Hero Estimate + Supporting Metrics */}
                <div className="rounded-lg border border-[#D8E2E7] bg-[#F6F8F9] p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[#49606C]">
                        Estimated annual harvestable water
                      </p>
                      <p
                        data-testid="calc-annual-liters"
                        className="mt-1 font-mono text-4xl font-semibold tracking-tight text-[#0B6E82] tabular-nums"
                      >
                        {formatLiters(result.annualHarvestedLiters)} L
                      </p>
                      <p className="mt-1 text-xs text-[#49606C]">
                        <span className="font-mono font-medium text-[#102029] tabular-nums">
                          {result.annualHarvestedCubicM} m³
                        </span>{' '}
                        collected from{' '}
                        <span className="font-mono font-medium text-[#102029] tabular-nums">
                          {result.areaSqm} m²
                        </span>{' '}
                        · Peak in {result.peakMonthName} (
                        {formatLiters(result.peakMonthLiters)} L)
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#D8E2E7] bg-white px-3 py-1.5 text-xs font-medium text-[#102029] hover:bg-[#EDF2F4] cursor-pointer whitespace-nowrap"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Summary
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadCsv}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#D8E2E7] bg-white px-3 py-1.5 text-xs font-medium text-[#102029] hover:bg-[#EDF2F4] cursor-pointer whitespace-nowrap"
                      >
                        <Download className="h-3.5 w-3.5" />
                        CSV
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#D8E2E7] pt-5 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-[#49606C]">Household coverage</p>
                      <p className="mt-0.5 font-mono text-xl font-semibold text-[#102029] tabular-nums">
                        {result.demandCoveragePct}%
                      </p>
                      <p className="mt-0.5 text-xs text-[#49606C] tabular-nums">
                        ~{result.supplyDaysCovered} days of annual use
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#49606C]">Suggested storage tank</p>
                      <p className="mt-0.5 font-mono text-xl font-semibold text-[#102029] tabular-nums">
                        {formatLiters(result.suggestedTankLiters)} L
                      </p>
                      <p className="mt-0.5 text-xs text-[#49606C] tabular-nums">
                        First-flush: {formatLiters(result.firstFlushLitersPerEvent)} L/storm
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#49606C]">Estimated tanker savings</p>
                      <p className="mt-0.5 font-mono text-xl font-semibold text-[#0F766E] tabular-nums">
                        {formatInr(result.estimatedAnnualSavingsInr)}
                      </p>
                      <p className="mt-0.5 text-xs text-[#49606C]">
                        At ₹120 per 1,000 L tanker water
                      </p>
                    </div>
                  </div>
                </div>

                {/* Monthly Collection vs Demand Bar Chart */}
                <div className="rounded-lg border border-[#D8E2E7] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#102029]">
                        Monthly harvest vs. household demand
                      </h3>
                      <p className="mt-0.5 font-mono text-[11px] text-[#667B87] tabular-nums">
                        Scale peak: {(maxMonthlyValue / 1000).toFixed(1)} kL / month
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[#49606C]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#0B6E82]" aria-hidden="true" />
                        Harvested
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#CBD5E1]" aria-hidden="true" />
                        Demand
                      </span>
                    </div>
                  </div>

                  <div
                    className="mt-5 grid grid-cols-12 items-end gap-1.5 sm:gap-2.5"
                    role="img"
                    aria-label="Bar chart comparing monthly rainwater harvested against domestic water demand from January to December"
                  >
                    {result.monthly.map((m) => {
                      const harvestPct = Math.max(2, (m.harvestedLiters / maxMonthlyValue) * 100);
                      const demandPct = Math.max(2, (m.demandLiters / maxMonthlyValue) * 100);
                      return (
                        <div key={m.month} className="flex flex-col items-center">
                          <div
                            className="flex h-36 w-full items-end justify-center gap-0.5 sm:gap-1"
                            title={`${m.month}: ${formatLiters(m.harvestedLiters)} L harvested vs ${formatLiters(m.demandLiters)} L demand (${m.rainfallMm} mm rain)`}
                          >
                            <div
                              className="w-1/2 rounded-t-sm bg-[#0B6E82] transition-all duration-200"
                              style={{ height: `${harvestPct}%` }}
                            />
                            <div
                              className="w-1/2 rounded-t-sm bg-[#CBD5E1] transition-all duration-200"
                              style={{ height: `${demandPct}%` }}
                            />
                          </div>
                          <span className="mt-2 font-mono text-[10px] text-[#49606C] sm:text-[11px]">
                            {m.month}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recharge Pit Sizing Spec */}
                <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#D8E2E7] bg-[#F6F8F9] p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-medium text-[#0B6E82]">
                      Overflow Groundwater Recharge Pit
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold text-[#102029] tabular-nums">
                      {result.rechargePit.lengthM} m × {result.rechargePit.widthM} m ×{' '}
                      {result.rechargePit.depthM} m deep
                    </p>
                    <p className="mt-1 text-xs text-[#49606C]">
                      Sized for a 25 mm/hr peak storm ({formatLiters(result.rechargePit.designStormLiters)}{' '}
                      L), filled with layered boulders, gravel, and washed sand ({result.rechargePit.volumeCubicM}{' '}
                      m³ gross volume).
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* Saved Estimates (localStorage) */}
            {savedEstimates.length > 0 && (
              <div className="rounded-lg border border-[#D8E2E7] bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#102029]">
                    Saved estimates ({savedEstimates.length})
                  </h3>
                  <span className="text-xs text-[#49606C]">Stored locally in your browser</span>
                </div>
                <ul className="mt-3 divide-y divide-[#D8E2E7]">
                  {savedEstimates.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#102029]">{item.label}</p>
                        <p className="text-xs text-[#49606C]">
                          {item.districtName} · {item.annualRainfallMm} mm ·{' '}
                          <span className="font-mono font-medium text-[#0B6E82] tabular-nums">
                            {formatLiters(item.annualHarvestedLiters)} L/yr
                          </span>{' '}
                          · {item.demandCoveragePct}% covered
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleLoadScenario(item)}
                          className="rounded-md border border-[#D8E2E7] bg-[#F6F8F9] px-2.5 py-1 text-xs font-medium text-[#102029] hover:bg-[#EDF2F4] cursor-pointer"
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteScenario(item.id)}
                          aria-label={`Delete saved estimate ${item.label}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#D8E2E7] text-[#49606C] hover:border-[#B45309] hover:text-[#B45309] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
