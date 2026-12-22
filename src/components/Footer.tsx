import type { AppView } from '../types';
import { CustomerCareLinks } from './CustomerCareLinks';
import { PiLogo } from './PiLogo';

interface FooterProps {
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-8 bg-[#3F236B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <p className="flex items-center gap-2 font-display text-base font-bold tracking-[0.04em]">
              <PiLogo size={26} variant="gold" />
              PI MARKETPLACE
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-white/75">
              Global commerce powered by Pi cryptocurrency · GCV 1 π = $314,159 USD
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#F4A623]">
              Explore
            </p>
            <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-2 text-sm md:flex-col md:gap-2">
              <button
                type="button"
                onClick={() => onNavigate('storefront', 'catalog')}
                className="text-left text-white/85 transition-colors hover:text-[#F4A623]"
              >
                Products
              </button>
              <button
                type="button"
                onClick={() => onNavigate('storefront', 'how-pi-pays')}
                className="text-left text-white/85 transition-colors hover:text-[#F4A623]"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="text-left text-white/85 transition-colors hover:text-[#F4A623]"
              >
                Dashboard
              </button>
            </div>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#F4A623]">
              Customer Care
            </p>
            <div className="mt-3">
              <CustomerCareLinks variant="dark" />
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-1 border-t border-white/15 pt-4 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PI MARKETPLACE. All rights reserved.</p>
          <p className="font-mono tabular-nums">1 π = $314,159 USD (GCV)</p>
        </div>
      </div>
    </footer>
  );
}
