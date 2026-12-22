import { ArrowRight } from 'lucide-react';
import { CATEGORIES, HERO_BANNER_IMAGE } from '../data/products';
import type { CategoryId } from '../types';
import { GCV_USD_PER_PI, formatUsd } from '../utils/gcv';
import { PiLogo } from './PiLogo';

interface HeroProps {
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  onExploreCatalog: () => void;
  onOpenDashboard: () => void;
}

export function Hero({
  selectedCategory,
  onSelectCategory,
  onExploreCatalog,
  onOpenDashboard,
}: HeroProps) {
  return (
    <section id="top" className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Desktop left category menu (Jumia / Kilimall style) */}
        <aside
          aria-label="Quick categories"
          className="hidden rounded-xl border border-[#E4DDEF] bg-white p-2 lg:col-span-3 lg:flex lg:flex-col"
        >
          <p className="px-3 pb-1.5 pt-1 text-xs font-semibold text-[#593B8B]">
            Shop by Category
          </p>
          <div className="flex flex-col gap-0.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat.id);
                    onExploreCatalog();
                  }}
                  className={`flex h-9 items-center justify-between rounded-lg px-3 text-left text-sm transition-colors ${
                    active
                      ? 'bg-[#EFEAF6] font-semibold text-[#3F236B]'
                      : 'text-[#3C334D] hover:bg-[#F5F2F9] hover:text-[#3F236B]'
                  }`}
                >
                  <span className="truncate">{cat.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-45 shrink-0" />
                </button>
              );
            })}
          </div>
        </aside>

        {/* Compact Pi Purple & Gold Banner */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#3F236B] via-[#593B8B] to-[#6E459F] text-white lg:col-span-9">
          <div className="grid h-full grid-cols-1 items-center sm:grid-cols-12">
            <div className="relative z-10 flex flex-col justify-center p-6 sm:col-span-7 sm:p-8">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.04em] text-[#F4A623]">
                <PiLogo size={20} variant="gold" />
                <span>Global Consensus Value · 1 π = {formatUsd(GCV_USD_PER_PI)}</span>
              </p>
              <h1 className="mt-2.5 font-display text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-[2.15rem]">
                Shop <span className="text-[#F4A623]">real-world products</span> at full GCV value.
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/90 sm:text-[15px]">
                Upgrade your tech, home, and wardrobe using Pi — from flagship smartphones,
                laptops, and solar power stations to smart appliances and watches, with
                transparent Pi pricing and instant checkout.
              </p>
              <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-white/85">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F4A623]" aria-hidden="true" />
                  <dt className="sr-only">Catalog</dt>
                  <dd>8 Curated Categories</dd>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F4A623]" aria-hidden="true" />
                  <dt className="sr-only">Shipping</dt>
                  <dd>Free Global Shipping $500+</dd>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F4A623]" aria-hidden="true" />
                  <dt className="sr-only">Checkout</dt>
                  <dd>Instant Pi Settlement</dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onExploreCatalog}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#F4A623] px-5 text-sm font-semibold text-[#2B154C] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E09112]"
                >
                  Shop Now
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex h-10 items-center rounded-lg bg-white/15 px-4 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/25"
                >
                  My Dashboard
                </button>
              </div>
            </div>

            <div className="hidden h-full sm:col-span-5 sm:block">
              <img
                src={HERO_BANNER_IMAGE}
                alt="Curated home appliances, electronics, watch, and headphones"
                loading="eager"
                className="h-full min-h-[240px] w-full object-cover object-right opacity-95"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
