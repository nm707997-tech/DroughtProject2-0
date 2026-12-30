export function Footer() {
  return (
    <footer className="border-t border-[#D8E2E7] bg-white py-12">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-md">
          <p className="font-display text-lg font-semibold text-[#102029]">
            Telangana Water Hub
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#49606C]">
            Rainwater harvesting calculations use standard volumetric runoff formulas
            (Area × Rainfall × Runoff Coefficient × 0.90 collection efficiency) paired
            with representative district rainfall averages. Consult a local hydrogeologist
            before siting deep borewell injection shafts.
          </p>
        </div>

        <nav aria-label="Footer links" className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-[#49606C]">
          <a href="#overview" className="hover:text-[#102029]">Overview</a>
          <a href="#methods" className="hover:text-[#102029]">Methods</a>
          <a href="#aquifer-lab" className="hover:text-[#102029]">Aquifer Lab</a>
          <a href="#calculator" className="hover:text-[#102029]">Calculator</a>
          <a href="#regional-data" className="hover:text-[#102029]">Regional Data</a>
        </nav>
      </div>
    </footer>
  );
}
