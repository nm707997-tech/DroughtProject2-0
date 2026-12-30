import { ArrowUpDown, Calculator } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AGRO_ZONES, DISTRICTS, ZoneId } from '../data/telanganaData';
import { DistrictSortKey, sortDistricts } from '../utils/waterCalc';

interface RegionalAtlasProps {
  selectedDistrictId: string;
  onSelectDistrictForCalculator: (districtId: string) => void;
}

export function RegionalAtlas({
  selectedDistrictId,
  onSelectDistrictForCalculator,
}: RegionalAtlasProps) {
  const [zoneFilter, setZoneFilter] = useState<ZoneId | 'all'>('all');
  const [sortKey, setSortKey] = useState<DistrictSortKey>('annualRainfallMm');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const maxRainfall = 1150;

  const filteredDistricts = useMemo(() => {
    const subset =
      zoneFilter === 'all' ? DISTRICTS : DISTRICTS.filter((d) => d.zone === zoneFilter);
    return sortDistricts(subset, sortKey, sortDir);
  }, [zoneFilter, sortKey, sortDir]);

  const toggleSort = (key: DistrictSortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  return (
    <section id="regional-data" className="bg-[#F6F8F9] py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#0B6E82]">Regional Rainfall Atlas</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#102029] sm:text-4xl [text-wrap:balance]">
            Three agro-climatic zones, distinct water strategies
          </h2>
          <p className="mt-2 text-base text-[#49606C]">
            Annual rainfall drops by over 400 mm from northern Adilabad to southern
            Mahabubnagar. Compare district profiles and load any location directly into the
            calculator.
          </p>
        </div>

        {/* 3 Agro-Climatic Zone Summary Columns */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {AGRO_ZONES.map((zone) => {
            const isSelected = zoneFilter === zone.id;
            return (
              <div
                key={zone.id}
                className={`flex flex-col justify-between rounded-lg border p-6 transition-colors ${
                  isSelected
                    ? 'border-[#0B6E82] bg-[#E3F2F5]/60'
                    : 'border-[#D8E2E7] bg-white'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold text-[#102029]">
                      {zone.name}
                    </h3>
                    <span className="font-mono text-sm font-semibold text-[#0B6E82] tabular-nums shrink-0">
                      ~{zone.avgRainfallMm} mm
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#49606C]">
                    <strong className="font-semibold text-[#102029]">Soils:</strong>{' '}
                    {zone.soilType}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#49606C]">
                    <strong className="font-semibold text-[#102029]">Drought profile:</strong>{' '}
                    {zone.droughtProfile}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#49606C]">
                    <strong className="font-semibold text-[#102029]">Priority:</strong>{' '}
                    {zone.priorityStrategy}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setZoneFilter(isSelected ? 'all' : zone.id)}
                  className="mt-5 self-start text-xs font-semibold text-[#0B6E82] hover:underline underline-offset-4 cursor-pointer"
                >
                  {isSelected ? 'Show all zones' : `Filter ${zone.name.split(' ')[0]} districts`}
                </button>
              </div>
            );
          })}
        </div>

        {/* District Table */}
        <div className="mt-10 overflow-hidden rounded-lg border border-[#D8E2E7] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8E2E7] px-6 py-4">
            <h3 className="text-sm font-semibold text-[#102029]">
              District rainfall &amp; groundwater depth ({filteredDistricts.length} districts)
            </h3>
            {zoneFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setZoneFilter('all')}
                className="text-xs font-semibold text-[#0B6E82] hover:underline cursor-pointer"
              >
                Clear zone filter
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#D8E2E7] bg-[#F6F8F9] text-xs font-semibold text-[#49606C]">
                  <th className="px-6 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-[#102029] cursor-pointer"
                    >
                      District
                      <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('annualRainfallMm')}
                      className="inline-flex items-center gap-1 hover:text-[#102029] cursor-pointer"
                    >
                      Annual Rainfall
                      <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('avgWaterTableDepthM')}
                      className="inline-flex items-center gap-1 hover:text-[#102029] cursor-pointer"
                    >
                      Water Table Depth
                      <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Groundwater Status</th>
                  <th className="px-4 py-3">Recommended Action</th>
                  <th className="px-6 py-3 text-right">Calculator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8E2E7]">
                {filteredDistricts.map((district) => {
                  const isActive = district.id === selectedDistrictId;
                  const statusTone =
                    district.groundwaterStatus === 'Safe'
                      ? 'text-[#0F766E]'
                      : district.groundwaterStatus === 'Over-Exploited'
                      ? 'text-[#B45309]'
                      : 'text-[#49606C]';
                  return (
                    <tr
                      key={district.id}
                      className={isActive ? 'bg-[#E3F2F5]/40' : 'hover:bg-[#F6F8F9]/70'}
                    >
                      <td className="px-6 py-3.5 font-semibold text-[#102029]">
                        {district.name}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="w-16 font-mono text-xs font-medium text-[#102029] tabular-nums">
                            {district.annualRainfallMm} mm
                          </span>
                          <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-[#E2E8F0] sm:block">
                            <div
                              className="h-full bg-[#0B6E82]"
                              style={{
                                width: `${Math.min(100, (district.annualRainfallMm / maxRainfall) * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#102029] tabular-nums">
                        {district.avgWaterTableDepthM.toFixed(1)} m
                      </td>
                      <td className={`px-4 py-3.5 text-xs font-semibold ${statusTone}`}>
                        {district.groundwaterStatus}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#49606C]">
                        {district.primaryIntervention}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectDistrictForCalculator(district.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#D8E2E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#102029] hover:border-[#0B6E82] hover:text-[#0B6E82] cursor-pointer whitespace-nowrap"
                        >
                          <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                          Use
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
