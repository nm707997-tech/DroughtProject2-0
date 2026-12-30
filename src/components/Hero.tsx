import { ArrowDownRight } from 'lucide-react';
import { useState } from 'react';

interface HeroProps {
  onNavigateCalculator: () => void;
  onNavigateAquifer: () => void;
}

const CONTEXT_METRICS = [
  {
    value: '905 mm',
    label: 'Annual state rainfall',
    detail: 'Historical seasonal average across Telangana districts',
  },
  {
    value: '75–84%',
    label: 'Monsoon concentration',
    detail: 'Share of yearly rain falling between June and September',
  },
  {
    value: '~80%',
    label: 'Hard-rock aquifer area',
    detail: 'Granite terrain relying on engineered fissure recharge',
  },
  {
    value: '46,000+',
    label: 'Chain-tank heritage',
    detail: 'Interconnected Kakatiya cheruvus designed to hold runoff',
  },
];

export function Hero({ onNavigateCalculator, onNavigateAquifer }: HeroProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="overview" className="border-b border-[#D8E2E7] bg-[#F6F8F9]">
      <div className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16">
        {/* 2-Column Editorial Hero Split */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="mb-3 text-sm font-medium text-[#0B6E82]">
              Deccan Plateau · Drought Resilience Atlas
            </p>
            <h1 className="font-display text-[clamp(2.35rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#102029] [text-wrap:balance]">
              Keeping every monsoon drop inside Telangana
            </h1>
            <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-[#49606C]">
              A practical guide to reviving chain tanks, recharging hard-rock aquifers,
              and harvesting rooftop rain across Northern, Central, and Southern Telangana.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onNavigateCalculator}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0B6E82] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#085160] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Rainwater Calculator
              </button>
              <button
                type="button"
                onClick={onNavigateAquifer}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#102029] hover:text-[#0B6E82] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try Aquifer Lab
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-lg border border-[#D8E2E7] bg-[#DCE7EC] sm:min-h-[380px]">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/hero_telangana_tank_1798603300698.jpg"
                  alt="Restored Telangana irrigation tank framed by Deccan granite boulders and earthen bunds under morning monsoon clouds"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[340px] flex-col items-center justify-center bg-gradient-to-br from-[#0B6E82] to-[#084C5A] p-8 text-center text-white">
                  <p className="font-display text-2xl font-semibold">Telangana Tank Cascade</p>
                  <p className="mt-2 max-w-md text-sm text-white/85">
                    Restored earthen bunds and granite basins slowing seasonal runoff into local aquifers.
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D1E26]/80 via-[#0D1E26]/30 to-transparent px-5 pb-4 pt-12">
                <p className="text-xs font-medium text-white/95">
                  Restored village cheruvu · Granite boulder catchment and earthen bund stabilization
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Context Metric Strip */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-[#D8E2E7] pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {CONTEXT_METRICS.map((item) => (
            <div key={item.label} className="flex flex-col">
              <span className="font-mono text-2xl font-semibold tracking-tight text-[#102029] tabular-nums">
                {item.value}
              </span>
              <span className="mt-1 text-sm font-semibold text-[#102029]">
                {item.label}
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#49606C]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
