import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  onNavigateCalculator: () => void;
}

const NAV_LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Methods', href: '#methods' },
  { label: 'Aquifer Lab', href: '#aquifer-lab' },
  { label: 'Calculator', href: '#calculator' },
  { label: 'Regional Data', href: '#regional-data' },
];

export function Header({ onNavigateCalculator }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#D8E2E7] bg-[#F6F8F9]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#overview"
          className="font-display text-xl font-semibold tracking-tight text-[#102029] whitespace-nowrap shrink-0"
        >
          Telangana Water Hub
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#49606C] hover:text-[#102029] hover:underline underline-offset-4 decoration-[#0B6E82] transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateCalculator}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#0B6E82] px-4 py-2 text-sm font-medium text-white hover:bg-[#085160] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Estimate Rainwater
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D8E2E7] bg-white text-[#102029] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[#D8E2E7] bg-white px-6 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-base font-medium text-[#102029] hover:text-[#0B6E82]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateCalculator();
              }}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0B6E82] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#085160]"
            >
              Estimate Rainwater
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
