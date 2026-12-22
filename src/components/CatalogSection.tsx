import { useEffect, useMemo, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Heart, ShoppingCart, Star } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import type { CategoryId, Product, SortOption } from '../types';
import { formatPi, formatUsd, usdToPi } from '../utils/gcv';
import { ProductVisual } from './ProductVisual';

const PAGE_SIZE = 30;

interface CatalogSectionProps {
  products: Product[];
  totalCatalogCount: number;
  selectedCategory: CategoryId;
  searchQuery: string;
  sortBy: SortOption;
  wishlistIds: string[];
  onCategoryChange: (category: CategoryId) => void;
  onSortChange: (sort: SortOption) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onResetFilters: () => void;
}

function getPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function CatalogSection({
  products,
  totalCatalogCount,
  selectedCategory,
  searchQuery,
  sortBy,
  wishlistIds,
  onCategoryChange,
  onSortChange,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  onResetFilters,
}: CatalogSectionProps) {
  const activeMeta = CATEGORIES.find((c) => c.id === selectedCategory) ?? CATEGORIES[0];
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, products.length);

  const visibleProducts = useMemo(
    () => products.slice(startIndex, endIndex),
    [products, startIndex, endIndex],
  );

  const pageNumbers = useMemo(
    () => getPageNumbers(safePage, totalPages),
    [safePage, totalPages],
  );

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(clamped);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="catalog"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-6 sm:px-6 lg:px-8"
    >
      {/* Clean single-row bar: Category tabs + Sort (compact like Jumia/Kilimall) */}
      <div className="rounded-xl border border-[#E4DDEF] bg-white p-3 sm:p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h2 className="font-display text-lg font-bold text-[#1A1426] sm:text-xl">
              {activeMeta.label}
            </h2>
            <span className="text-xs tabular-nums text-[#5E5470]">
              {products.length > 0
                ? `Showing ${startIndex + 1}–${endIndex} of ${products.length} ${products.length === 1 ? 'item' : 'items'}`
                : '0 items'}
              {searchQuery ? ` for "${searchQuery}"` : ''}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="text-xs text-[#5E5470] whitespace-nowrap">
              Sort:
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="h-9 rounded-lg border border-[#E4DDEF] bg-[#F5F2F9] px-2.5 text-xs font-medium text-[#1A1426] focus:border-[#593B8B] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Horizontal category buttons */}
        <div
          id="categories"
          role="tablist"
          aria-label="Product categories"
          className="mt-3 flex gap-1.5 overflow-x-auto pb-1"
        >
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === selectedCategory;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(cat.id)}
                className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#593B8B] text-white'
                    : 'bg-[#F5F2F9] text-[#3C334D] hover:bg-[#E7E0F2] hover:text-[#3F236B]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid — dense, simple, Jumia / Kilimall style */}
      {products.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[#E4DDEF] bg-white px-6 py-14 text-center">
          <h3 className="font-display text-lg font-semibold text-[#1A1426]">
            No products found
          </h3>
          <p className="mt-1.5 text-sm text-[#5E5470]">
            Try another search word or clear filters to see all {totalCatalogCount} items.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 h-10 rounded-lg bg-[#593B8B] px-5 text-sm font-medium text-white hover:bg-[#3F236B]"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {visibleProducts.map((product, index) => {
              const isWishlisted = wishlistIds.includes(product.id);
              const piPrice = usdToPi(product.usdPrice);
              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E4DDEF] bg-white transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-[#CBBBE4] hover:shadow-[0_6px_18px_rgba(89,59,139,0.10)]"
                >
                  {/* Product image */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      aria-label={`View details for ${product.title}`}
                      className="block w-full text-left"
                    >
                      <ProductVisual
                        product={product}
                        eager={index < 10}
                        className="aspect-square w-full sm:aspect-[4/3]"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={
                        isWishlisted
                          ? `Remove ${product.title} from wishlist`
                          : `Save ${product.title} to wishlist`
                      }
                      aria-pressed={isWishlisted}
                      className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 shadow-sm transition-colors ${
                        isWishlisted
                          ? 'border-[#593B8B] text-[#593B8B]'
                          : 'border-[#E4DDEF] text-[#5E5470] hover:text-[#593B8B]'
                      }`}
                    >
                      <Heart
                        className="h-3.5 w-3.5"
                        fill={isWishlisted ? 'currentColor' : 'none'}
                      />
                    </button>
                    {product.gallery.length > 1 && (
                      <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-[#1A1426]/65 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm tabular-nums">
                        <Camera className="h-2.5 w-2.5" />
                        {product.gallery.length}
                      </span>
                    )}
                  </div>

                  {/* Simple card body */}
                  <div className="flex flex-1 flex-col p-3">
                    <h3 className="line-clamp-2 font-display text-[13px] font-semibold leading-snug text-[#1A1426] sm:text-sm">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left hover:text-[#593B8B]"
                      >
                        {product.title}
                      </button>
                    </h3>

                    <div className="mt-1 flex items-center gap-1 text-[11px] text-[#5E5470]">
                      <Star className="h-3 w-3 fill-[#F4A623] text-[#F4A623]" />
                      <span className="tabular-nums font-medium text-[#1A1426]">
                        {product.rating.toFixed(1)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{product.vendor}</span>
                    </div>

                    {/* Bold Pi price + USD GCV */}
                    <div className="mt-auto pt-2.5">
                      <p className="font-mono text-sm font-bold tabular-nums text-[#593B8B] sm:text-[15px]">
                        {formatPi(piPrice)}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-[#5E5470]">
                        {formatUsd(product.usdPrice)}
                      </p>

                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        aria-label={`Add ${product.title} to cart`}
                        className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#593B8B] px-3 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#3F236B]"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Fast Pagination Controls */}
          {totalPages > 1 && (
            <nav
              aria-label="Product catalog pagination"
              className="mt-6 flex flex-col items-center justify-between gap-3 rounded-xl border border-[#E4DDEF] bg-white px-4 py-3 sm:flex-row"
            >
              <p className="text-xs tabular-nums text-[#5E5470]">
                Page <span className="font-semibold text-[#1A1426]">{safePage}</span> of{' '}
                <span className="font-semibold text-[#1A1426]">{totalPages}</span> · Showing{' '}
                {startIndex + 1}–{endIndex} of {products.length} products
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage === 1}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E4DDEF] bg-white px-3 text-xs font-medium text-[#1A1426] transition-colors hover:border-[#593B8B] hover:text-[#593B8B] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>

                {pageNumbers.map((item, idx) =>
                  item === 'ellipsis' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-1.5 text-xs text-[#5E5470]"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => goToPage(item)}
                      aria-current={item === safePage ? 'page' : undefined}
                      aria-label={`Page ${item}`}
                      className={`inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg px-2.5 text-xs font-semibold tabular-nums transition-colors ${
                        item === safePage
                          ? 'bg-[#593B8B] text-white'
                          : 'border border-[#E4DDEF] bg-white text-[#1A1426] hover:border-[#593B8B] hover:text-[#593B8B]'
                      }`}
                    >
                      {item}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage === totalPages}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E4DDEF] bg-white px-3 text-xs font-medium text-[#1A1426] transition-colors hover:border-[#593B8B] hover:text-[#593B8B] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
