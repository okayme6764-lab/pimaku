import type {
  CartItem,
  CategoryId,
  OrderItemSnapshot,
  Product,
  SortOption,
} from '../types';

/** Official Global Consensus Value (GCV) reference rate: 1 Pi = $314,159 USD. */
export const GCV_USD_PER_PI = 314159;

/** Free express global shipping threshold in USD. */
export const FREE_SHIPPING_THRESHOLD_USD = 500;

/** Standard insured express shipping fee in USD when below threshold. */
export const STANDARD_SHIPPING_USD = 28;

export function usdToPi(usdAmount: number, gcvRate = GCV_USD_PER_PI): number {
  if (!Number.isFinite(usdAmount) || usdAmount <= 0 || !Number.isFinite(gcvRate) || gcvRate <= 0) {
    return 0;
  }
  return usdAmount / gcvRate;
}

export function piToUsd(piAmount: number, gcvRate = GCV_USD_PER_PI): number {
  if (!Number.isFinite(piAmount) || piAmount <= 0 || !Number.isFinite(gcvRate) || gcvRate <= 0) {
    return 0;
  }
  return piAmount * gcvRate;
}

/**
 * Format Pi quantities with clear precision scaled to GCV magnitudes
 * so small consumer items and high-value items remain unambiguous.
 */
export function formatPi(piAmount: number, decimals?: number): string {
  const safe = Number.isFinite(piAmount) && piAmount > 0 ? piAmount : 0;
  let places = decimals;
  if (places === undefined) {
    if (safe === 0) places = 2;
    else if (safe >= 1) places = 4;
    else if (safe >= 0.01) places = 5;
    else places = 6;
  }
  return `${safe.toFixed(places)} π`;
}

export function formatPiExact(piAmount: number): string {
  const safe = Number.isFinite(piAmount) && piAmount > 0 ? piAmount : 0;
  return `${safe.toFixed(7)} π`;
}

export function formatUsd(usdAmount: number): string {
  const safe = Number.isFinite(usdAmount) ? usdAmount : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export interface CartTotals {
  itemCount: number;
  subtotalUsd: number;
  subtotalPi: number;
  shippingUsd: number;
  shippingPi: number;
  totalUsd: number;
  totalPi: number;
  items: OrderItemSnapshot[];
}

export function computeCartTotals(
  cart: CartItem[],
  products: Product[],
  gcvRate = GCV_USD_PER_PI,
): CartTotals {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const items: OrderItemSnapshot[] = [];
  let itemCount = 0;
  let subtotalUsd = 0;

  for (const entry of cart) {
    const product = productMap.get(entry.productId);
    if (!product || entry.quantity <= 0) continue;
    const qty = Math.floor(entry.quantity);
    const unitPi = usdToPi(product.usdPrice, gcvRate);
    itemCount += qty;
    subtotalUsd += product.usdPrice * qty;
    items.push({
      productId: product.id,
      sku: product.sku,
      title: product.title,
      vendor: product.vendor,
      variant: entry.variant || product.variants[0] || 'Standard',
      quantity: qty,
      unitUsd: product.usdPrice,
      unitPi,
    });
  }

  const shippingUsd =
    subtotalUsd === 0 || subtotalUsd >= FREE_SHIPPING_THRESHOLD_USD
      ? 0
      : STANDARD_SHIPPING_USD;
  const totalUsd = subtotalUsd + shippingUsd;

  return {
    itemCount,
    subtotalUsd,
    subtotalPi: usdToPi(subtotalUsd, gcvRate),
    shippingUsd,
    shippingPi: usdToPi(shippingUsd, gcvRate),
    totalUsd,
    totalPi: usdToPi(totalUsd, gcvRate),
    items,
  };
}

export interface PwpPaymentPayload {
  orderId: string;
  amountPi: number;
  amountUsd: number;
  buyerName: string;
  itemCount: number;
  memo: string;
  gcvRate?: number;
}

/**
 * Builds the relative URL targeting the manually uploaded `pwp.html` page
 * with all order and GCV metadata encoded in query parameters.
 */
export function buildPwpPaymentUrl(payload: PwpPaymentPayload): string {
  const rate = payload.gcvRate ?? GCV_USD_PER_PI;
  const params = new URLSearchParams({
    orderId: payload.orderId,
    amount: payload.amountPi.toFixed(7),
    amountPi: payload.amountPi.toFixed(7),
    usd: payload.amountUsd.toFixed(2),
    gcv: String(rate),
    currency: 'PI',
    merchant: 'PI MARKETPLACE',
    buyer: payload.buyerName.trim(),
    items: String(payload.itemCount),
    memo: payload.memo.trim(),
  });
  return `pwp.html?${params.toString()}`;
}

export function generateOrderId(sequenceCount: number): string {
  const year = new Date().getFullYear();
  const serial = String(1041 + sequenceCount).padStart(4, '0');
  const suffix = Math.floor(100 + Math.random() * 899);
  return `PM-${year}-${serial}-${suffix}`;
}

export interface CheckoutFormValues {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export const EMPTY_CHECKOUT_FORM: CheckoutFormValues = {
  fullName: '',
  email: '',
  phone: '',
  street: '',
  city: '',
  postalCode: '',
  country: '',
};

export type CheckoutValidationErrors = Partial<Record<keyof CheckoutFormValues, string>>;

export function validateCheckoutForm(values: CheckoutFormValues): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Enter the recipient full name.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim() || !emailRegex.test(values.email.trim())) {
    errors.email = 'Enter a valid email address for order receipts.';
  }
  if (!values.phone.trim() || values.phone.trim().replace(/\D/g, '').length < 7) {
    errors.phone = 'Enter a valid contact phone number.';
  }
  if (!values.street.trim() || values.street.trim().length < 4) {
    errors.street = 'Enter a street address for delivery.';
  }
  if (!values.city.trim()) {
    errors.city = 'Enter a city or municipality.';
  }
  if (!values.postalCode.trim()) {
    errors.postalCode = 'Enter a postal or ZIP code.';
  }
  if (!values.country.trim()) {
    errors.country = 'Enter a destination country.';
  }

  return errors;
}

export function filterAndSortProducts(
  products: Product[],
  options: {
    category: CategoryId;
    query: string;
    sort: SortOption;
    maxUsd?: number;
  },
): Product[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (options.category !== 'all' && product.category !== options.category) {
      return false;
    }
    if (options.maxUsd !== undefined && product.usdPrice > options.maxUsd) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = [
      product.title,
      product.vendor,
      product.category,
      product.sku,
      product.summary,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  switch (options.sort) {
    case 'price_asc':
      sorted.sort((a, b) => a.usdPrice - b.usdPrice);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.usdPrice - a.usdPrice);
      break;
    case 'rating_desc':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'featured':
    default: {
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
      if (options.category === 'all' && !normalizedQuery) {
        const order: Array<Product['category']> = [
          'home',
          'lifestyle',
          'tools',
          'beauty',
          'mobility',
          'audio',
          'watches',
          'electronics',
        ];
        const buckets = new Map<Product['category'], Product[]>();
        for (const cat of order) buckets.set(cat, []);
        for (const item of sorted) {
          const list = buckets.get(item.category);
          if (list) list.push(item);
          else buckets.set(item.category, [item]);
        }
        const interleaved: Product[] = [];
        let added = true;
        while (added) {
          added = false;
          for (const cat of buckets.keys()) {
            const next = buckets.get(cat)?.shift();
            if (next) {
              interleaved.push(next);
              added = true;
            }
          }
        }
        return interleaved;
      }
      break;
    }
  }
  return sorted;
}

export function getCenteredPopupFeatures(width = 540, height = 740): string {
  if (typeof window === 'undefined') {
    return `width=${width},height=${height},resizable=yes,scrollbars=yes`;
  }
  const dualScreenLeft = window.screenLeft ?? window.screenX ?? 0;
  const dualScreenTop = window.screenTop ?? window.screenY ?? 0;
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth || screen.width;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight || screen.height;
  const left = Math.max(0, Math.round(dualScreenLeft + (viewportWidth - width) / 2));
  const top = Math.max(0, Math.round(dualScreenTop + (viewportHeight - height) / 2));
  return `popup=yes,width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes,toolbar=no,menubar=no,location=yes`;
}
