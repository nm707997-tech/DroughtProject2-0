import { CloudRain, Pause, Play, RotateCcw, Sun } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AquiferParams, formatLiters, simulateAquiferStep } from '../utils/waterCalc';

const STRUCTURE_MODES: {
  id: AquiferParams['structureMode'];
  label: string;
  shortNote: string;
}[] = [
  { id: 'none', label: 'Bare Ground', shortNote: 'Unmodified urban/hard slope' },
  { id: 'pits', label: 'Percolation Pits', shortNote: 'Plot-level gravel recharge' },
  { id: 'checkdam', label: 'Check Dam + Pits', shortNote: 'Stream weir plus soil pits' },
  { id: 'cascade', label: 'Chain Tank System', shortNote: 'Linked cheruvu basins' },
];

const DEFAULT_PARAMS: AquiferParams = {
  rainfallIntensityMmPerHr: 55,
  permeabilityPct: 42,
  structureMode: 'checkdam',
  extractionDemandPct: 52,
};

export function AquiferLab() {
  const [params, setParams] = useState<AquiferParams>(DEFAULT_PARAMS);
  const [isPlaying, setIsPlaying] = useState(true);

  const sim = useMemo(() => simulateAquiferStep(params), [params]);

  // Compute SVG water table Y coordinate (soil/granite aquifer runs from y=250 to y=390)
  const aquiferTopY = 248;
  const aquiferBottomY = 392;
  const waterTableY = Math.round(
    aquiferBottomY - ((sim.waterTableLevelPct - 10) / 85) * (aquiferBottomY - aquiferTopY)
  );

  // Number of rain streaks proportional to rainfall intensity
  const rainCount = Math.max(6, Math.min(26, Math.round(params.rainfallIntensityMmPerHr / 4.5)));
  const rainDurationSec = Math.max(0.75, 2.2 - params.rainfallIntensityMmPerHr / 90);

  // Number of percolation drops proportional to infiltration
  const percCount = Math.max(3, Math.min(18, Math.round(sim.infiltrationPct / 4)));

  const statusColorClass =
    sim.status === 'surplus'
      ? 'text-[#0F766E]'
      : sim.status === 'deficit'
      ? 'text-[#B45309]'
      : 'text-[#0B6E82]';

  const statusSymbol = sim.status === 'surplus' ? '▲' : sim.status === 'deficit' ? '▼' : '●';

  const handleDrySpell = () => {
    setParams((prev) => ({
      ...prev,
      rainfallIntensityMmPerHr: 18,
      extractionDemandPct: 82,
    }));
  };

  const handleHeavyMonsoon = () => {
    setParams((prev) => ({
      ...prev,
      rainfallIntensityMmPerHr: 92,
      extractionDemandPct: 42,
    }));
  };

  const handleReset = () => {
    setParams(DEFAULT_PARAMS);
    setIsPlaying(true);
  };

  return (
    <section id="aquifer-lab" className="border-b border-[#D8E2E7] bg-[#F6F8F9] py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#0B6E82]">Interactive Simulation</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#102029] sm:text-4xl [text-wrap:balance]">
            Hard-rock aquifer recharge lab
          </h2>
          <p className="mt-2 text-base text-[#49606C]">
            Most of Telangana sits over dense granite bedrock. Adjust rainfall intensity,
            surface permeability, and recharge structures to observe how water moves from
            monsoon storms into underground fissures.
          </p>
        </div>

        {/* Two-Zone Educational Sandbox */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Stage: Animated SVG Cross-Section */}
          <div className="flex flex-col overflow-hidden rounded-lg border border-[#D8E2E7] bg-white lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8E2E7] px-5 py-3.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#102029]">
                <span className={statusColorClass} aria-hidden="true">
                  {statusSymbol}
                </span>
                <span className={statusColorClass}>{sim.statusLabel}</span>
                <span className="text-[#94A3B8]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-xs font-medium text-[#49606C] tabular-nums">
                  {sim.annualDeltaM >= 0 ? '+' : ''}
                  {sim.annualDeltaM.toFixed(2)} m/yr water table
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause simulation animation' : 'Play simulation animation'}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#D8E2E7] bg-[#F6F8F9] px-3 py-1 text-xs font-medium text-[#102029] hover:bg-[#EDF2F4] cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={handleDrySpell}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#D8E2E7] bg-[#F6F8F9] px-2.5 py-1 text-xs font-medium text-[#102029] hover:bg-[#EDF2F4] cursor-pointer whitespace-nowrap"
                >
                  <Sun className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                  Dry Spell
                </button>
                <button
                  type="button"
                  onClick={handleHeavyMonsoon}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#D8E2E7] bg-[#F6F8F9] px-2.5 py-1 text-xs font-medium text-[#102029] hover:bg-[#EDF2F4] cursor-pointer whitespace-nowrap"
                >
                  <CloudRain className="h-3.5 w-3.5 text-[#0B6E82]" aria-hidden="true" />
                  Monsoon Peak
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset aquifer simulation"
                  className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-md border border-[#D8E2E7] bg-[#F6F8F9] text-[#49606C] hover:text-[#102029] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="relative bg-[#EFF5F7] p-2 sm:p-4">
              <svg
                viewBox="0 0 760 410"
                data-testid="aquifer-canvas"
                data-structure={params.structureMode}
                data-status={sim.status}
                role="img"
                aria-label={`Aquifer cross-section showing ${sim.infiltrationPct}% infiltration, ${sim.runoffPct}% runoff, and water table status ${sim.statusLabel}`}
                className="w-full rounded border border-[#DCE4E8] bg-[#E8F1F4]"
              >
                {/* Sky gradient */}
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D7E6EC" />
                    <stop offset="100%" stopColor="#F0F5F7" />
                  </linearGradient>
                  <linearGradient id="aquiferWater" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0EA5C6" stopOpacity="0.82" />
                    <stop offset="100%" stopColor="#085160" stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                <rect x="0" y="0" width="760" height="175" fill="url(#skyGrad)" />

                {/* Monsoon Clouds */}
                <g opacity={Math.min(0.95, 0.35 + params.rainfallIntensityMmPerHr / 140)}>
                  <ellipse cx="145" cy="40" rx="68" ry="22" fill="#9BB1BC" />
                  <ellipse cx="195" cy="34" rx="52" ry="18" fill="#88A1AE" />
                  <ellipse cx="425" cy="36" rx="74" ry="22" fill="#9BB1BC" />
                  <ellipse cx="478" cy="42" rx="54" ry="18" fill="#88A1AE" />
                  <ellipse cx="645" cy="44" rx="60" ry="18" fill="#A9BDC7" />
                </g>

                {/* Animated Rainfall Streaks */}
                {Array.from({ length: rainCount }).map((_, i) => {
                  const x = 35 + ((i * 710) / rainCount);
                  const delay = (i * 0.17) % 1.3;
                  return (
                    <line
                      key={`rain-${i}`}
                      x1={x}
                      y1="52"
                      x2={x - 6}
                      y2="70"
                      stroke="#0B6E82"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      opacity={isPlaying ? 0.55 : 0.3}
                      className={isPlaying ? 'anim-rain' : undefined}
                      style={{
                        ['--rain-dur' as string]: `${rainDurationSec.toFixed(2)}s`,
                        ['--rain-delay' as string]: `${delay.toFixed(2)}s`,
                      }}
                    />
                  );
                })}

                {/* Surface Soil Slope */}
                <path
                  d="M0 165 L240 165 L400 176 L580 186 L760 190 L760 222 L0 222 Z"
                  fill="#CBB9A6"
                />
                {/* Weathered granite mantle */}
                <rect x="0" y="222" width="760" height="58" fill="#BCC5C9" />
                {/* Fractured hard-rock granite zone */}
                <rect x="0" y="280" width="760" height="130" fill="#8E9BA2" />
                {/* Subtle granite fracture lines */}
                <path
                  d="M30 296 L150 308 L295 292 M360 318 L490 305 L645 322 M90 350 L250 340 L420 356 L690 344"
                  fill="none"
                  stroke="#6C7B83"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />

                {/* Dynamic Groundwater Table Fill */}
                <rect
                  x="0"
                  y={waterTableY}
                  width="760"
                  height={410 - waterTableY}
                  fill="url(#aquiferWater)"
                  style={{ transition: 'y 320ms cubic-bezier(0.16, 1, 0.3, 1), height 320ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
                {/* Crisp water table surface line */}
                <line
                  x1="0"
                  y1={waterTableY}
                  x2="760"
                  y2={waterTableY}
                  stroke="#E3F7FC"
                  strokeWidth="2.5"
                  style={{ transition: 'y1 320ms cubic-bezier(0.16, 1, 0.3, 1), y2 320ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />

                {/* Structure: Bare Ground Runoff Arrows */}
                <path
                  d="M65 158 L225 158 L385 168 L575 178 L735 182"
                  fill="none"
                  stroke={params.structureMode === 'none' ? '#B45309' : '#0B6E82'}
                  strokeWidth={params.structureMode === 'none' ? '4' : '2.2'}
                  strokeDasharray="10 6"
                  opacity={Math.max(0.25, sim.runoffPct / 60)}
                  className={isPlaying ? 'anim-runoff' : undefined}
                />

                {/* Structure: Percolation Pits */}
                {(params.structureMode === 'pits' ||
                  params.structureMode === 'checkdam' ||
                  params.structureMode === 'cascade') && (
                  <g>
                    <rect x="135" y="165" width="64" height="58" fill="#E3D8BA" stroke="#49606C" strokeWidth="2.2" />
                    <rect x="137" y="185" width="60" height="20" fill="#B2BEC4" />
                    <rect x="137" y="205" width="60" height="16" fill="#7D8C93" />
                    <text x="167" y="156" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600">
                      Recharge Pit
                    </text>
                  </g>
                )}

                {/* Structure: Check Dam */}
                {(params.structureMode === 'checkdam' || params.structureMode === 'cascade') && (
                  <g>
                    <path d="M350 173 L465 179 L465 148 L350 148 Z" fill="#0B6E82" opacity="0.88" />
                    <path d="M465 140 L488 184 L458 184 Z" fill="#49606C" />
                    <text x="415" y="140" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600">
                      Check Dam
                    </text>
                  </g>
                )}

                {/* Structure: Chain Tank Basin */}
                {params.structureMode === 'cascade' && (
                  <g>
                    <path d="M510 182 L665 188 L665 154 L510 154 Z" fill="#0F766E" opacity="0.88" />
                    <path d="M665 146 L688 194 L658 194 Z" fill="#49606C" />
                    <path d="M482 146 Q498 144 508 162" fill="none" stroke="#0EA5C6" strokeWidth="2.5" strokeDasharray="4 3" />
                    <text x="588" y="146" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600">
                      Village Cheruvu
                    </text>
                  </g>
                )}

                {/* Borewell pipe on left edge */}
                <g>
                  <rect x="64" y="146" width="12" height="218" fill="#475569" stroke="#102029" strokeWidth="1" />
                  <rect x="52" y="138" width="36" height="10" rx="2" fill="#102029" />
                  <text x="70" y="130" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600">
                    Borewell
                  </text>
                </g>

                {/* Animated Percolating Droplets */}
                {Array.from({ length: percCount }).map((_, i) => {
                  const baseX =
                    params.structureMode === 'none'
                      ? 120 + ((i * 540) / percCount)
                      : params.structureMode === 'pits'
                      ? 145 + (i % 5) * 10
                      : 155 + ((i * 480) / percCount);
                  const delay = (i * 0.28) % 2.1;
                  return (
                    <circle
                      key={`perc-${i}`}
                      cx={baseX}
                      cy="192"
                      r="3"
                      fill="#0EA5C6"
                      className={isPlaying ? 'anim-percolate' : undefined}
                      style={{
                        ['--perc-dur' as string]: `${Math.max(1.2, 2.8 - sim.infiltrationPct / 45).toFixed(2)}s`,
                        ['--perc-delay' as string]: `${delay.toFixed(2)}s`,
                      }}
                    />
                  );
                })}

                {/* Geological layer labels positioned clear of borewell casing and water table line */}
                <text x="16" y="196" fill="#102029" fontSize="10.5" fontWeight="600">Topsoil</text>
                <text x="90" y="242" fill="#102029" fontSize="10.5" fontWeight="600">Weathered Zone</text>
                <text x="90" y="388" fill="#E3F7FC" fontSize="10.5" fontWeight="600">Fractured Granite Bedrock (15–30 m)</text>
                <text
                  x="742"
                  y={Math.max(258, waterTableY - 8)}
                  textAnchor="end"
                  fill="#102029"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Water Table ({sim.waterTableLevelPct}%)
                </text>
              </svg>

              {/* Water Balance Distribution Bar */}
              <div className="mt-4">
                <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-[#DCE4E8]">
                  <div
                    className="h-full bg-[#0B6E82] transition-all duration-300"
                    style={{ width: `${sim.infiltrationPct}%` }}
                    title={`Groundwater Recharge: ${sim.infiltrationPct}%`}
                  />
                  <div
                    className="h-full bg-[#B45309] transition-all duration-300"
                    style={{ width: `${sim.runoffPct}%` }}
                    title={`Lost Surface Runoff: ${sim.runoffPct}%`}
                  />
                  <div
                    className="h-full bg-[#94A3B8] transition-all duration-300"
                    style={{ width: `${sim.evaporationPct}%` }}
                    title={`Evaporation: ${sim.evaporationPct}%`}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 text-xs text-[#49606C]">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#0B6E82]" aria-hidden="true" />
                      Groundwater Recharge:{' '}
                      <strong className="font-mono text-[#102029] tabular-nums">
                        {sim.infiltrationPct}%
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#B45309]" aria-hidden="true" />
                      Surface Runoff:{' '}
                      <strong className="font-mono text-[#102029] tabular-nums">
                        {sim.runoffPct}%
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#94A3B8]" aria-hidden="true" />
                      Evaporation:{' '}
                      <strong className="font-mono text-[#102029] tabular-nums">
                        {sim.evaporationPct}%
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-auto grid grid-cols-1 gap-4 border-t border-[#D8E2E7] bg-[#F6F8F9]/60 px-5 py-3.5 text-xs text-[#49606C] sm:grid-cols-3">
              <div>
                <span className="font-semibold text-[#102029]">Topsoil (0–3 m)</span>
                <p className="mt-0.5">Red chalka or black cotton layer capturing initial moisture.</p>
              </div>
              <div>
                <span className="font-semibold text-[#102029]">Weathered zone (3–15 m)</span>
                <p className="mt-0.5">Porous decomposed rock where pits and check dams store water.</p>
              </div>
              <div>
                <span className="font-semibold text-[#102029]">Fractured granite (15+ m)</span>
                <p className="mt-0.5">Narrow fissures supplying rural and urban borewells.</p>
              </div>
            </div>
          </div>

          {/* Right Deck: Controls & Concept Annotation */}
          <div className="flex flex-col gap-6 rounded-lg border border-[#D8E2E7] bg-white p-6 lg:col-span-4">
            <div>
              <p className="text-xs font-semibold text-[#49606C]">Recharge Structures</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {STRUCTURE_MODES.map((mode) => {
                  const active = params.structureMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setParams((prev) => ({ ...prev, structureMode: mode.id }))}
                      aria-pressed={active}
                      className={`flex flex-col items-start rounded-md border px-3 py-2 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0B6E82] bg-[#E3F2F5] text-[#084C5A]'
                          : 'border-[#D8E2E7] bg-[#F6F8F9] text-[#102029] hover:border-[#0B6E82]/50'
                      }`}
                    >
                      <span className="text-xs font-semibold">{mode.label}</span>
                      <span className="mt-0.5 text-[11px] text-[#49606C] leading-tight">
                        {mode.shortNote}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-5 border-t border-[#D8E2E7] pt-5">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="slider-rainfall" className="font-medium text-[#102029]">
                    Monsoon Intensity
                  </label>
                  <span className="font-mono text-xs font-semibold text-[#0B6E82] tabular-nums">
                    {params.rainfallIntensityMmPerHr} mm/hr
                  </span>
                </div>
                <input
                  id="slider-rainfall"
                  type="range"
                  min={10}
                  max={120}
                  step={2}
                  value={params.rainfallIntensityMmPerHr}
                  onChange={(e) =>
                    setParams((prev) => ({
                      ...prev,
                      rainfallIntensityMmPerHr: Number(e.target.value),
                    }))
                  }
                  className="hydro-slider mt-2 w-full"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[#667B87]">
                  <span>10 mm/hr</span>
                  <span>120 mm/hr</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="slider-perm" className="font-medium text-[#102029]">
                    Soil Permeability
                  </label>
                  <span className="font-mono text-xs font-semibold text-[#0B6E82] tabular-nums">
                    {params.permeabilityPct}%
                  </span>
                </div>
                <input
                  id="slider-perm"
                  type="range"
                  min={10}
                  max={90}
                  step={2}
                  value={params.permeabilityPct}
                  onChange={(e) =>
                    setParams((prev) => ({
                      ...prev,
                      permeabilityPct: Number(e.target.value),
                    }))
                  }
                  className="hydro-slider mt-2 w-full"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[#667B87]">
                  <span>Paved (10%)</span>
                  <span>Sandy Loam (90%)</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="slider-extract" className="font-medium text-[#102029]">
                    Borewell Pumping Load
                  </label>
                  <span className="font-mono text-xs font-semibold text-[#0B6E82] tabular-nums">
                    {params.extractionDemandPct}%
                  </span>
                </div>
                <input
                  id="slider-extract"
                  type="range"
                  min={10}
                  max={100}
                  step={2}
                  value={params.extractionDemandPct}
                  onChange={(e) =>
                    setParams((prev) => ({
                      ...prev,
                      extractionDemandPct: Number(e.target.value),
                    }))
                  }
                  className="hydro-slider mt-2 w-full"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[#667B87]">
                  <span>Low (10%)</span>
                  <span>Heavy (100%)</span>
                </div>
              </div>
            </div>

            <div className="mt-auto border-t border-[#D8E2E7] pt-4">
              <p className="text-xs font-medium text-[#49606C]">Estimated Seasonal Recharge</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#102029] tabular-nums">
                {formatLiters(sim.rechargePerHectareKl)}{' '}
                <span className="text-sm font-normal text-[#49606C]">kL / hectare</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#49606C]">{sim.explanation}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
