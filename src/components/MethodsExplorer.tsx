import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  CONSERVATION_METHODS,
  ConservationMethod,
  MethodCategory,
} from '../data/telanganaData';
import { filterMethods } from '../utils/waterCalc';
import { MethodSchematicSvg } from './MethodSchematicSvg';

const CATEGORY_TABS: { id: MethodCategory; label: string }[] = [
  { id: 'all', label: 'All Methods' },
  { id: 'tanks', label: 'Traditional Tanks' },
  { id: 'urban', label: 'Urban Recharge' },
  { id: 'farm', label: 'Farm Systems' },
];

export function MethodsExplorer() {
  const [activeCategory, setActiveCategory] = useState<MethodCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<ConservationMethod | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const visibleMethods = useMemo(
    () => filterMethods(CONSERVATION_METHODS, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  useEffect(() => {
    if (!selectedMethod) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedMethod(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedMethod]);

  return (
    <section id="methods" className="border-b border-[#D8E2E7] bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-[#0B6E82]">Conservation Library</p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#102029] sm:text-4xl [text-wrap:balance]">
              Proven drought-management systems
            </h2>
            <p className="mt-2 max-w-[60ch] text-base text-[#49606C]">
              Compare traditional village cascades, urban rooftop recharge chambers, and
              dryland farm structures suited to Telangana’s granite terrain.
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-8 flex flex-col gap-4 border-b border-[#D8E2E7] pb-6 md:flex-row md:items-center md:justify-between">
          <div
            role="tablist"
            aria-label="Filter conservation methods by category"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EDF2F4] p-1"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#102029] shadow-sm'
                      : 'text-[#49606C] hover:text-[#102029]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <label htmlFor="methods-search" className="sr-only">
              Search conservation methods
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#49606C]"
              aria-hidden="true"
            />
            <input
              id="methods-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search methods or districts..."
              className="min-h-[40px] w-full rounded-md border border-[#D8E2E7] bg-[#F6F8F9] py-2 pl-9 pr-3 text-sm text-[#102029] placeholder:text-[#667B87] focus:border-[#0B6E82] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Methods Grid */}
        {visibleMethods.length === 0 ? (
          <div className="mt-10 rounded-lg border border-[#D8E2E7] bg-[#F6F8F9] p-10 text-center">
            <p className="font-display text-xl font-semibold text-[#102029]">
              No matching methods found
            </p>
            <p className="mt-2 text-sm text-[#49606C]">
              Try clearing your search term or selecting “All Methods”.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="mt-5 rounded-md bg-[#0B6E82] px-4 py-2 text-sm font-medium text-white hover:bg-[#085160] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {visibleMethods.map((method) => (
              <article
                key={method.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-[#D8E2E7] bg-[#F6F8F9] transition-colors hover:border-[#0B6E82]/60"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#D8E2E7] bg-[#EDF3F5]">
                  {method.image && !brokenImages[method.id] ? (
                    <img
                      src={method.image}
                      alt={method.imageAlt || method.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [method.id]: true }))
                      }
                      className={
                        method.id === 'rooftop-rwh'
                          ? 'h-full w-[206%] max-w-none -translate-x-[51%] object-cover transition-transform duration-300 group-hover:scale-[1.03]'
                          : 'h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]'
                      }
                    />
                  ) : (
                    <MethodSchematicSvg variant={method.schematicId || 'percolation-pit'} />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs text-[#49606C]">
                    <span>{method.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{method.scaleLabel}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-[#102029]">
                    {method.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#49606C]">
                    {method.summary}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#D8E2E7] pt-4">
                    <span className="font-mono text-xs font-medium text-[#0B6E82] tabular-nums whitespace-nowrap">
                      {method.costEstimateInr}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedMethod(method)}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#102029] hover:text-[#0B6E82] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      aria-label={`View guide for ${method.title}`}
                    >
                      View Guide
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Accessible Detail Modal */}
      {selectedMethod && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102029]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="method-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedMethod(null);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#D8E2E7] bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#D8E2E7] bg-white px-6 py-4">
              <div>
                <p className="text-xs text-[#49606C]">
                  {selectedMethod.categoryLabel} · {selectedMethod.scaleLabel}
                </p>
                <h3
                  id="method-modal-title"
                  className="mt-0.5 font-display text-2xl font-semibold text-[#102029]"
                >
                  {selectedMethod.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMethod(null)}
                aria-label="Close guide modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D8E2E7] text-[#102029] hover:bg-[#F6F8F9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="grid grid-cols-1 gap-4 rounded-md bg-[#F6F8F9] p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-[#49606C]">Expected impact</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#0B6E82] tabular-nums">
                    {selectedMethod.impactRange}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#49606C]">Indicative cost</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#102029] tabular-nums">
                    {selectedMethod.costEstimateInr}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#49606C]">Ideal locations</p>
                  <p className="mt-1 text-sm text-[#102029]">{selectedMethod.idealFor}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#49606C]">Maintenance cadence</p>
                  <p className="mt-1 text-sm text-[#102029]">{selectedMethod.maintenanceCadence}</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-[#102029]">
                  Why it matters in Telangana
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#49606C]">
                  {selectedMethod.telanganaContext}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-[#102029]">
                  Soil &amp; aquifer note
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#49606C]">
                  {selectedMethod.geologyNote}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-[#102029]">
                  Implementation steps
                </h4>
                <ol className="mt-3 space-y-2.5">
                  {selectedMethod.steps.map((step, idx) => (
                    <li key={idx} className="flex gap-3 text-sm leading-relaxed text-[#102029]">
                      <span className="font-mono text-xs font-semibold text-[#0B6E82] tabular-nums pt-0.5 shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex justify-end border-t border-[#D8E2E7] pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedMethod(null)}
                  className="rounded-md bg-[#0B6E82] px-5 py-2 text-sm font-medium text-white hover:bg-[#085160] cursor-pointer"
                >
                  Close Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
