import type { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-8 bg-[#3F236B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 font-display text-base font-bold tracking-[0.04em]">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#F4A623] text-sm font-bold text-[#2B154C]">
                π
              </span>
              PI MARKETPLACE
            </p>
            <p className="mt-1.5 text-xs text-white/75">
              Simple global shopping with Pi cryptocurrency · GCV 1 π = $314,159 USD
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <button
              type="button"
              onClick={() => onNavigate('storefront', 'catalog')}
              className="text-white/85 hover:text-[#F4A623]"
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => onNavigate('storefront', 'how-pi-pays')}
              className="text-white/85 hover:text-[#F4A623]"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="text-white/85 hover:text-[#F4A623]"
            >
              Dashboard
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-1 border-t border-white/15 pt-4 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PI MARKETPLACE. All rights reserved.</p>
          <p className="font-mono tabular-nums">1 π = $314,159 USD (GCV)</p>
        </div>
      </div>
    </footer>
  );
}
