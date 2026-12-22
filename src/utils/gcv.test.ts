import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GCV_USD_PER_PI,
  FREE_SHIPPING_THRESHOLD_USD,
  STANDARD_SHIPPING_USD,
  usdToPi,
  piToUsd,
  formatPi,
  computeCartTotals,
  buildPwpPaymentUrl,
  EMPTY_CHECKOUT_FORM,
  validateCheckoutForm,
  filterAndSortProducts,
} from './gcv';
import type { Product } from '../types';

const sampleProducts: Product[] = [
  {
    id: 'p1',
    sku: 'PM-001',
    title: 'Titanium Watch',
    vendor: 'Horology Labs',
    category: 'watches',
    usdPrice: 3141.59,
    summary: 'Automatic chronograph.',
    description: 'Precision watch.',
    variants: ['Slate', 'Silver'],
    specs: [],
    rating: 4.9,
    reviewCount: 40,
    stock: 8,
    featured: true,
    photoUrl: '/test-watch.jpg',
    gallery: [{ url: '/test-watch.jpg', label: 'Front' }],
    artworkKind: 'watch',
    backdropTone: '#f1efeb',
    accentTone: '#3b1e54',
  },
  {
    id: 'p2',
    sku: 'PM-002',
    title: 'Wireless Dock',
    vendor: 'Nordic Tech',
    category: 'electronics',
    usdPrice: 150,
    summary: 'Fast magnetic charging pad.',
    description: 'Anodized charger.',
    variants: ['Graphite'],
    specs: [],
    rating: 4.6,
    reviewCount: 22,
    stock: 19,
    photoUrl: '/test-dock.jpg',
    gallery: [{ url: '/test-dock.jpg', label: 'Front' }],
    artworkKind: 'smartphone',
    backdropTone: '#efefef',
    accentTone: '#2c3138',
  },
];

test('GCV conversion uses exact 1 Pi = $314,159 rate', () => {
  assert.equal(GCV_USD_PER_PI, 314159);
  assert.equal(usdToPi(314159), 1);
  assert.ok(Math.abs(usdToPi(3141.59) - 0.01) < 1e-12);
  assert.ok(Math.abs(piToUsd(0.01) - 3141.59) < 1e-8);
  assert.equal(usdToPi(-100), 0);
  assert.equal(formatPi(0.01), '0.01000 π');
  assert.equal(formatPi(1.5), '1.5000 π');
});

test('computeCartTotals calculates shipping threshold and Pi totals accurately', () => {
  const belowThreshold = computeCartTotals(
    [{ productId: 'p2', variant: 'Graphite', quantity: 2 }],
    sampleProducts,
  );
  assert.equal(belowThreshold.itemCount, 2);
  assert.equal(belowThreshold.subtotalUsd, 300);
  assert.equal(belowThreshold.shippingUsd, STANDARD_SHIPPING_USD);
  assert.equal(belowThreshold.totalUsd, 328);
  assert.ok(Math.abs(belowThreshold.totalPi - 328 / GCV_USD_PER_PI) < 1e-12);

  const aboveThreshold = computeCartTotals(
    [{ productId: 'p1', variant: 'Slate', quantity: 1 }],
    sampleProducts,
  );
  assert.ok(aboveThreshold.subtotalUsd >= FREE_SHIPPING_THRESHOLD_USD);
  assert.equal(aboveThreshold.shippingUsd, 0);
  assert.equal(aboveThreshold.totalUsd, 3141.59);
  assert.ok(Math.abs(aboveThreshold.totalPi - 0.01) < 1e-12);
});

test('buildPwpPaymentUrl targets relative pwp.html with required order query parameters', () => {
  const url = buildPwpPaymentUrl({
    orderId: 'PM-2026-1041-123',
    amountPi: 0.01,
    amountUsd: 3141.59,
    buyerName: 'Alex Mercer',
    itemCount: 1,
    memo: 'PM-2026-1041-123',
  });
  assert.ok(url.startsWith('pwp.html?'));
  const parsed = new URL(url, 'https://example.com/');
  assert.equal(parsed.pathname, '/pwp.html');
  assert.equal(parsed.searchParams.get('orderId'), 'PM-2026-1041-123');
  assert.equal(parsed.searchParams.get('amount'), '0.0100000');
  assert.equal(parsed.searchParams.get('usd'), '3141.59');
  assert.equal(parsed.searchParams.get('gcv'), '314159');
  assert.equal(parsed.searchParams.get('pioneer'), null);
});

test('validateCheckoutForm flags invalid fields and accepts valid input', () => {
  const invalid = validateCheckoutForm({
    fullName: 'A',
    email: 'not-an-email',
    phone: '123',
    street: '1',
    city: '',
    postalCode: '',
    country: '',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.email);
  assert.ok(invalid.phone);
  assert.ok(invalid.street);
  assert.ok(invalid.city);
  assert.ok(invalid.postalCode);
  assert.ok(invalid.country);

  const valid = validateCheckoutForm({
    fullName: 'Michael Muthini',
    email: 'buyer@example.com',
    phone: '+254700123456',
    street: '14 Riverside Drive',
    city: 'Nairobi',
    postalCode: '00100',
    country: 'Kenya',
  });
  assert.equal(Object.keys(valid).length, 0);

  for (const value of Object.values(EMPTY_CHECKOUT_FORM)) {
    assert.equal(value, '');
  }
  const emptyErrors = validateCheckoutForm(EMPTY_CHECKOUT_FORM);
  assert.equal(Object.keys(emptyErrors).length, 7);
});

test('filterAndSortProducts filters by category/query and sorts by price', () => {
  const watchesOnly = filterAndSortProducts(sampleProducts, {
    category: 'watches',
    query: '',
    sort: 'featured',
  });
  assert.equal(watchesOnly.length, 1);
  assert.equal(watchesOnly[0].id, 'p1');

  const searchDock = filterAndSortProducts(sampleProducts, {
    category: 'all',
    query: 'magnetic',
    sort: 'featured',
  });
  assert.equal(searchDock.length, 1);
  assert.equal(searchDock[0].id, 'p2');

  const sortedAsc = filterAndSortProducts(sampleProducts, {
    category: 'all',
    query: '',
    sort: 'price_asc',
  });
  assert.deepEqual(
    sortedAsc.map((p) => p.id),
    ['p2', 'p1'],
  );
});
