import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, Product } from '../types';
import {
  FREE_SHIPPING_THRESHOLD_USD,
  GCV_USD_PER_PI,
  computeCartTotals,
  formatPi,
  formatPiExact,
  formatUsd,
} from '../utils/gcv';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  products: Product[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  cart,
  products,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const totals = computeCartTotals(cart, products);
  const productMap = new Map(products.map((p) => [p.id, p]));
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_USD - totals.subtotalUsd,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111318]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between bg-[#4B2D7A] px-6 py-4 text-white">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-lg font-bold">
              Shopping Cart
            </h2>
            <span className="font-mono text-xs tabular-nums text-white/80">
              {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Shipping progress notice */}
        {totals.itemCount > 0 && (
          <div className="border-b border-[#E4DDEF] bg-[#EFEAF6] px-6 py-2.5 text-xs text-[#3F236B]">
            {remainingForFreeShipping === 0 ? (
              <span className="font-semibold">
                Free insured global shipping unlocked!
              </span>
            ) : (
              <span>
                Add{' '}
                <span className="font-mono font-semibold tabular-nums">
                  {formatUsd(remainingForFreeShipping)}
                </span>{' '}
                more for free global shipping.
              </span>
            )}
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {totals.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFEAF6] text-[#593B8B]">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-[#1A1426]">
                Your cart is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[#5E5470]">
                Add products to pay with Pi at GCV (1 π = {formatUsd(GCV_USD_PER_PI)}).
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 h-10 rounded-lg bg-[#593B8B] px-5 text-sm font-semibold text-white hover:bg-[#3F236B]"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4DDEF]">
              {totals.items.map((item) => {
                const product = productMap.get(item.productId);
                if (!product) return null;
                return (
                  <li
                    key={`${item.productId}-${item.variant}`}
                    className="flex gap-4 py-4 first:pt-0"
                  >
                    <ProductVisual
                      product={product}
                      className="h-20 w-24 shrink-0 rounded-lg border border-[#E4DDEF]"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-sm font-semibold text-[#1A1426]">
                            {item.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#5E5470]">
                            {item.variant}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId, item.variant)}
                          aria-label={`Remove ${item.title} from cart`}
                          className="rounded p-1 text-[#5E5470] hover:bg-[#F5F2F9] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                        <div className="inline-flex h-8 items-center rounded-md border border-[#E4DDEF]">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.productId, item.variant, -1)
                            }
                            aria-label={`Decrease quantity of ${item.title}`}
                            className="flex h-full w-8 items-center justify-center text-[#1A1426] hover:bg-[#F5F2F9]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.productId, item.variant, 1)
                            }
                            aria-label={`Increase quantity of ${item.title}`}
                            className="flex h-full w-8 items-center justify-center text-[#1A1426] hover:bg-[#F5F2F9]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="font-mono text-xs font-bold tabular-nums text-[#593B8B]">
                            {formatPi(item.unitPi * item.quantity)}
                          </p>
                          <p className="font-mono text-[11px] tabular-nums text-[#5E5470]">
                            {formatUsd(item.unitUsd * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Summary & Checkout Action */}
        {totals.items.length > 0 && (
          <div className="border-t border-[#E4DDEF] bg-[#F5F2F9] px-6 py-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#5E5470]">Subtotal</dt>
                <dd className="font-mono tabular-nums text-[#1A1426]">
                  {formatPi(totals.subtotalPi)} · {formatUsd(totals.subtotalUsd)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5E5470]">Global Shipping</dt>
                <dd className="font-mono tabular-nums text-[#1A1426]">
                  {totals.shippingUsd === 0
                    ? 'Free'
                    : `${formatPi(totals.shippingPi)} · ${formatUsd(totals.shippingUsd)}`}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E4DDEF] pt-2.5 text-base font-bold">
                <dt className="text-[#1A1426]">Total Due</dt>
                <dd className="text-right">
                  <div className="font-mono tabular-nums text-[#593B8B]">
                    {formatPi(totals.totalPi)}
                  </div>
                  <div className="font-mono text-xs font-normal tabular-nums text-[#5E5470]">
                    {formatPiExact(totals.totalPi)} · {formatUsd(totals.totalUsd)}
                  </div>
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onCheckout}
              className="mt-5 h-12 w-full rounded-lg bg-[#F4A623] text-sm font-bold text-[#2B154C] transition-colors hover:bg-[#E09112]"
            >
              Proceed to Checkout
            </button>
            <button
              type="button"
              onClick={onClearCart}
              className="mt-2 h-9 w-full rounded-lg text-xs font-medium text-[#5E5470] hover:bg-[#E7E0F2] hover:text-[#1A1426]"
            >
              Clear Cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
