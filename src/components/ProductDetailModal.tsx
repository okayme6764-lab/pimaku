import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Minus, Plus, Star, X, ZoomIn } from 'lucide-react';
import type { Product } from '../types';
import {
  GCV_USD_PER_PI,
  formatPi,
  formatPiExact,
  formatUsd,
  usdToPi,
} from '../utils/gcv';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
  onBuyNow: (product: Product, variant: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ProductDetailModal({
  product,
  isWishlisted,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || 'Standard');
      setQuantity(1);
      setActivePhotoIndex(0);
    }
  }, [product]);

  const gallery = product?.gallery?.length
    ? product.gallery
    : product
      ? [{ url: product.photoUrl, label: 'Product View' }]
      : [];

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && gallery.length > 1) {
        setActivePhotoIndex((i) => (i + 1) % gallery.length);
      }
      if (e.key === 'ArrowLeft' && gallery.length > 1) {
        setActivePhotoIndex((i) => (i - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose, gallery.length]);

  if (!product) return null;

  const activeImage = gallery[activePhotoIndex] ?? gallery[0];
  const unitPi = usdToPi(product.usdPrice);
  const totalUsd = product.usdPrice * quantity;
  const totalPi = unitPi * quantity;

  const handlePrevPhoto = () => {
    setActivePhotoIndex((i) => (i - 1 + gallery.length) % gallery.length);
  };

  const handleNextPhoto = () => {
    setActivePhotoIndex((i) => (i + 1) % gallery.length);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1426]/55 p-3 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DDEF] bg-white/95 text-[#1A1426] shadow-sm transition-colors hover:bg-[#F5F2F9]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Multi-Photo Gallery Column */}
          <div className="flex flex-col gap-3 bg-[#F8F6FC] p-4 sm:p-5 md:col-span-6">
            <div className="relative overflow-hidden rounded-xl border border-[#E4DDEF] bg-white">
              <ProductVisual
                product={product}
                imageUrl={activeImage?.url}
                imageAlt={`${product.title} — ${activeImage?.label || 'Photo'}`}
                objectPosition={activeImage?.objectPosition}
                imageScale={activeImage?.scale}
                eager
                className="aspect-[4/3] w-full"
              />

              {/* Photo counter & view label */}
              <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-[#1A1426]/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                <span className="tabular-nums font-semibold text-[#F4A623]">
                  {activePhotoIndex + 1} / {gallery.length}
                </span>
                <span aria-hidden="true">·</span>
                {typeof activeImage?.scale === 'number' && activeImage.scale > 1.01 && (
                  <ZoomIn className="h-3.5 w-3.5 text-[#F4A623]" aria-hidden="true" />
                )}
                <span>{activeImage?.label}</span>
              </div>

              {/* Prev / Next arrows */}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    aria-label="Previous photo"
                    className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E4DDEF] bg-white/95 text-[#3F236B] shadow-md transition-colors hover:bg-[#593B8B] hover:text-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    aria-label="Next photo"
                    className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E4DDEF] bg-white/95 text-[#3F236B] shadow-md transition-colors hover:bg-[#593B8B] hover:text-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip (3 to 5 photos) */}
            {gallery.length > 1 && (
              <div
                className="grid grid-cols-4 gap-2 sm:grid-cols-5"
                role="tablist"
                aria-label="Product photos"
              >
                {gallery.map((photo, index) => {
                  const active = index === activePhotoIndex;
                  return (
                    <button
                      key={`${photo.url}-${index}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`View photo ${index + 1}: ${photo.label}`}
                      onClick={() => setActivePhotoIndex(index)}
                      className={`group overflow-hidden rounded-lg border-2 bg-white text-left transition-all ${
                        active
                          ? 'border-[#593B8B] ring-2 ring-[#593B8B]/20'
                          : 'border-[#E4DDEF] opacity-80 hover:border-[#B9A4DC] hover:opacity-100'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={photo.url}
                          alt={`${product.title} ${photo.label}`}
                          loading="eager"
                          style={
                            typeof photo.scale === 'number' && photo.scale > 1.01
                              ? {
                                  objectPosition: photo.objectPosition || '50% 50%',
                                  transformOrigin: photo.objectPosition || '50% 50%',
                                  transform: `scale(${photo.scale})`,
                                }
                              : photo.objectPosition
                                ? { objectPosition: photo.objectPosition }
                                : undefined
                          }
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span
                        className={`block truncate px-1.5 py-1 text-[10px] font-medium ${
                          active ? 'bg-[#EFEAF6] text-[#3F236B]' : 'text-[#5E5470]'
                        }`}
                      >
                        {photo.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="flex flex-col p-5 sm:p-7 md:col-span-6">
            <div className="flex flex-wrap items-center gap-1.5 pr-10 text-xs text-[#5E5470]">
              <span className="font-medium text-[#593B8B]">{product.vendor}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5 tabular-nums text-[#1A1426]">
                <Star className="h-3.5 w-3.5 fill-[#F4A623] text-[#F4A623]" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            <h2
              id="pdp-title"
              className="mt-2 font-display text-2xl font-bold leading-tight text-[#1A1426]"
            >
              {product.title}
            </h2>

            <div className="mt-4 border-y border-[#E4DDEF] py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-2xl font-bold tabular-nums text-[#593B8B]">
                  {formatPi(totalPi)}
                </p>
                <p className="font-mono text-sm tabular-nums text-[#5E5470]">
                  {formatUsd(totalUsd)} USD
                </p>
              </div>
              <p className="mt-1 font-mono text-xs tabular-nums text-[#5E5470]">
                Exact: {formatPiExact(totalPi)} · GCV 1 π = {formatUsd(GCV_USD_PER_PI)}
              </p>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#5E5470]">
              {product.description}
            </p>

            {/* Variant Picker */}
            <div className="mt-5">
              <p className="text-xs font-medium text-[#1A1426]">
                Option: <span className="text-[#5E5470]">{selectedVariant}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = selectedVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`h-9 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'border-[#593B8B] bg-[#593B8B] text-white'
                          : 'border-[#E4DDEF] bg-white text-[#1A1426] hover:bg-[#F5F2F9]'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Specs */}
            {product.specs.length > 0 && (
              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[#E4DDEF] pt-4 text-xs">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="rounded-lg bg-[#F8F6FC] p-2.5">
                    <dt className="text-[#5E5470]">{spec.label}</dt>
                    <dd className="mt-0.5 font-semibold text-[#1A1426]">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {/* Quantity & Actions */}
            <div className="mt-6 flex items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-lg border border-[#E4DDEF]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-full w-10 items-center justify-center text-[#1A1426] hover:bg-[#F5F2F9]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-9 text-center font-mono text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-full w-10 items-center justify-center text-[#1A1426] hover:bg-[#F5F2F9]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={
                  isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'
                }
                aria-pressed={isWishlisted}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors ${
                  isWishlisted
                    ? 'border-[#593B8B] bg-[#EFEAF6] text-[#593B8B]'
                    : 'border-[#E4DDEF] text-[#5E5470] hover:text-[#593B8B]'
                }`}
              >
                <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
              <span className="text-xs text-[#5E5470] tabular-nums">
                {product.stock} in stock
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedVariant, quantity);
                  onClose();
                }}
                className="h-11 rounded-lg bg-[#593B8B] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#3F236B]"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  onBuyNow(product, selectedVariant, quantity);
                  onClose();
                }}
                className="h-11 rounded-lg bg-[#F4A623] px-4 text-sm font-bold text-[#2B154C] transition-colors hover:bg-[#E09112]"
              >
                Buy Now with Pi
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
