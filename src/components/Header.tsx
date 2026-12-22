import { Search, ShoppingCart, User, X } from 'lucide-react';
import type { AppView } from '../types';

interface HeaderProps {
  activeView: AppView;
  cartCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onNavigate: (view: AppView, sectionId?: string) => void;
  onOpenCart: () => void;
}

export function Header({
  activeView,
  cartCount,
  searchQuery,
  onSearchChange,
  onNavigate,
  onOpenCart,
}: HeaderProps) {
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('storefront', 'catalog');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#4B2D7A] text-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2.5 px-4 py-2.5 sm:flex-nowrap sm:gap-5 sm:px-6 sm:py-3 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('storefront', 'top')}
          className="flex items-center gap-2 font-display text-base font-bold tracking-[0.02em] text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 sm:text-lg sm:tracking-[0.03em]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F4A623] font-display text-base font-bold text-[#2D174E] sm:h-8 sm:w-8 sm:text-lg">
            π
          </span>
          <span>PI MARKETPLACE</span>
        </button>

        {/* Simple always-visible search bar (Jumia / Kilimall style) */}
        <form
          onSubmit={handleSearchSubmit}
          className="order-3 w-full sm:order-2 sm:flex-1 sm:max-w-xl"
        >
          <div className="relative">
            <label htmlFor="header-search" className="sr-only">
              Search products
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E5470]" />
            <input
              id="header-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeView !== 'storefront') {
                  onNavigate('storefront');
                }
              }}
              placeholder="Search appliances, shoes, tools, watches, laptops..."
              className="h-9.5 w-full rounded-lg bg-white pl-9 pr-9 text-sm text-[#1A1426] placeholder:text-[#7A708D] focus:outline-none focus:ring-2 focus:ring-[#F4A623] sm:h-10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#5E5470] hover:text-[#1A1426]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>

        {/* Right actions: Dashboard & Cart */}
        <div className="order-2 ml-auto flex items-center gap-1.5 shrink-0 sm:order-3 sm:ml-0 sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            aria-label="Dashboard"
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors sm:h-10 sm:px-3.5 ${
              activeView === 'dashboard'
                ? 'bg-white/20 text-white'
                : 'text-white/90 hover:bg-white/15 hover:text-white'
            }`}
          >
            <User className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F4A623] px-3 text-sm font-semibold text-[#2B154C] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E09112] sm:h-10 sm:px-4"
          >
            <ShoppingCart className="h-4 w-4 shrink-0" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
