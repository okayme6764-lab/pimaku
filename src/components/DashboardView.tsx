import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  DashboardTab,
  Order,
  OrderStatus,
  Product,
  ShippingAddress,
  UserProfile,
} from '../types';
import {
  GCV_USD_PER_PI,
  formatPi,
  formatPiExact,
  formatUsd,
  usdToPi,
} from '../utils/gcv';
import { ProductVisual } from './ProductVisual';
import { PiLogo } from './PiLogo';

interface DashboardViewProps {
  activeTab: DashboardTab;
  orders: Order[];
  products: Product[];
  wishlistIds: string[];
  addresses: ShippingAddress[];
  profile: UserProfile;
  onTabChange: (tab: DashboardTab) => void;
  onBackToStore: () => void;
  onOpenPaymentPopup: (url: string) => void;
  onConfirmPayment: (orderId: string) => void;
  onCancelOrder: (orderId: string) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddAddress: (address: Omit<ShippingAddress, 'id'>) => void;
  onDeleteAddress: (id: string) => void;
  onSetDefaultAddress: (id: string) => void;
  onUpdateProfile: (profile: UserProfile) => void;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: 'Pending Payment',
  paid: 'Paid',
  processing: 'Processing',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function DashboardView({
  activeTab,
  orders,
  products,
  wishlistIds,
  addresses,
  profile,
  onTabChange,
  onBackToStore,
  onOpenPaymentPopup,
  onConfirmPayment,
  onCancelOrder,
  onAddToCart,
  onToggleWishlist,
  onSelectProduct,
  onAddAddress,
  onDeleteAddress,
  onSetDefaultAddress,
  onUpdateProfile,
}: DashboardViewProps) {
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: '',
    fullName: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [addressError, setAddressError] = useState('');
  const [profileDraft, setProfileDraft] = useState<UserProfile>(profile);
  const [profileSaved, setProfileSaved] = useState(false);

  const paidOrders = orders.filter(
    (o) => o.status !== 'cancelled' && o.status !== 'pending_payment',
  );
  const totalSpentUsd = paidOrders.reduce((sum, o) => sum + o.totalUsd, 0);
  const totalSpentPi = paidOrders.reduce((sum, o) => sum + o.totalPi, 0);
  const pendingCount = orders.filter((o) => o.status === 'pending_payment').length;
  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const visibleOrders =
    orderFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === orderFilter);

  const openPiPaymentPopup = (url: string) => {
    onOpenPaymentPopup(url);
  };

  const handleCreateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newAddress.fullName.trim() ||
      !newAddress.street.trim() ||
      !newAddress.city.trim() ||
      !newAddress.country.trim()
    ) {
      setAddressError('Please enter recipient name, street address, city, and country.');
      return;
    }
    setAddressError('');
    onAddAddress({
      ...newAddress,
      label: newAddress.label.trim() || 'Delivery Address',
      fullName: newAddress.fullName.trim(),
      email: newAddress.email.trim(),
      phone: newAddress.phone.trim(),
      street: newAddress.street.trim(),
      city: newAddress.city.trim(),
      postalCode: newAddress.postalCode.trim(),
      country: newAddress.country.trim(),
      isDefault: addresses.length === 0,
    });
    setNewAddress({
      label: '',
      fullName: '',
      email: '',
      phone: '',
      street: '',
      city: '',
      postalCode: '',
      country: '',
    });
    setShowAddressForm(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed: UserProfile = {
      ...profileDraft,
      fullName: profileDraft.fullName.trim(),
      email: profileDraft.email.trim(),
      phone: profileDraft.phone.trim(),
      walletAddress: profileDraft.walletAddress.trim(),
      memberSince:
        profileDraft.memberSince || new Date().toISOString().slice(0, 10),
      tier: profileDraft.tier || 'Member',
    };
    setProfileDraft(trimmed);
    onUpdateProfile(trimmed);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2200);
  };

  const tabs: Array<{ id: DashboardTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'orders', label: `Orders (${orders.length})` },
    { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})` },
    { id: 'addresses', label: 'Addresses' },
    { id: 'profile', label: 'Profile' },
  ];

  const renderOrderRow = (order: Order) => {
    const isExpanded = expandedOrderId === order.id;
    const dateStr = new Date(order.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return (
      <div
        key={order.id}
        className="border-b border-[#E4DDEF] py-4 last:border-b-0"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E5470]">
              <span className="font-mono font-semibold text-[#1A1426]">{order.id}</span>
              <span aria-hidden="true">·</span>
              <span>{dateStr}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  order.status === 'delivered' || order.status === 'paid'
                    ? 'text-[#15803D]'
                    : order.status === 'pending_payment'
                      ? 'text-[#9C6207]'
                      : order.status === 'cancelled'
                        ? 'text-[#B91C1C]'
                        : 'text-[#593B8B]'
                }`}
              >
                {STATUS_LABELS[order.status]}
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-[#1A1426]">
              {order.items.map((item) => `${item.title} (×${item.quantity})`).join(', ')}
            </p>
            <p className="mt-0.5 text-xs text-[#5E5470]">
              Deliver to {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
              {order.shippingAddress.country}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:justify-end">
            <div className="text-left lg:text-right">
              <p className="font-mono text-sm font-bold tabular-nums text-[#593B8B]">
                {formatPi(order.totalPi)}
              </p>
              <p className="font-mono text-xs tabular-nums text-[#5E5470]">
                {formatUsd(order.totalUsd)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {order.status === 'pending_payment' && (
                <>
                  <button
                    type="button"
                    onClick={() => openPiPaymentPopup(order.paymentUrl)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F4A623] px-3 text-xs font-semibold text-[#2B154C] whitespace-nowrap hover:bg-[#E09112]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Pay with Pi
                  </button>
                  <button
                    type="button"
                    onClick={() => onConfirmPayment(order.id)}
                    className="h-9 rounded-lg bg-[#593B8B] px-3 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#3F236B]"
                  >
                    Mark Paid
                  </button>
                  <button
                    type="button"
                    onClick={() => onCancelOrder(order.id)}
                    className="h-9 rounded-lg border border-[#E4DDEF] px-3 text-xs font-medium text-[#5E5470] whitespace-nowrap hover:text-[#B91C1C]"
                  >
                    Cancel
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                aria-expanded={isExpanded}
                className="h-9 rounded-lg border border-[#E4DDEF] px-3 text-xs font-medium text-[#1A1426] whitespace-nowrap hover:bg-[#F5F2F9]"
              >
                {isExpanded ? 'Hide Details' : 'Details'}
              </button>
            </div>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-3 rounded-lg bg-[#F5F2F9] p-4 text-xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="font-semibold text-[#1A1426]">Payment Summary</p>
                <p className="mt-1 font-mono tabular-nums text-[#5E5470]">
                  Exact Amount: {formatPiExact(order.totalPi)}
                </p>
                <p className="mt-0.5 font-mono tabular-nums text-[#5E5470]">
                  GCV Rate: 1 π = {formatUsd(order.gcvRate)}
                </p>
                {order.transactionRef && (
                  <p className="mt-0.5 font-mono text-[#1A1426]">
                    Reference: {order.transactionRef}
                  </p>
                )}
              </div>
              <div>
                <p className="font-semibold text-[#1A1426]">Recipient</p>
                <p className="mt-1 text-[#5E5470]">
                  {order.shippingAddress.fullName}
                </p>
                <p className="mt-0.5 text-[#5E5470]">
                  {order.shippingAddress.email} · {order.shippingAddress.phone}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header row */}
      <div className="rounded-xl bg-gradient-to-r from-[#3F236B] to-[#593B8B] p-6 text-white">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-[#F4A623]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Products
        </button>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="inline-flex items-center gap-2.5 font-display text-2xl font-bold sm:text-3xl">
              <PiLogo size={32} variant="gold" />
              <span>My Dashboard</span>
            </h1>
            <p className="mt-1 text-sm text-white/80">
              {profile.fullName.trim()
                ? `${profile.fullName.trim()} · ${profile.tier || 'Member'}`
                : 'Manage your orders, wishlist, addresses, and profile'}
            </p>
          </div>
          <p className="font-mono text-xs tabular-nums text-[#F4A623]">
            GCV: 1 π = {formatUsd(GCV_USD_PER_PI)}
          </p>
        </div>
      </div>

      {/* Simple Tab Bar */}
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="mt-4 flex gap-1.5 overflow-x-auto rounded-xl border border-[#E4DDEF] bg-white p-2"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(tab.id)}
              className={`h-9 rounded-lg px-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#593B8B] text-white'
                  : 'text-[#3C334D] hover:bg-[#F5F2F9]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E4DDEF] bg-white p-5">
              <p className="text-xs text-[#5E5470]">Total Orders</p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#1A1426]">
                {orders.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4DDEF] bg-white p-5">
              <p className="text-xs text-[#5E5470]">Total Spent (Pi)</p>
              <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-[#593B8B] sm:text-2xl">
                {formatPi(totalSpentPi)}
              </p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-[#5E5470]">
                {formatUsd(totalSpentUsd)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4DDEF] bg-white p-5">
              <p className="text-xs text-[#5E5470]">Pending Payments</p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#9C6207]">
                {pendingCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4DDEF] bg-white p-5">
              <p className="text-xs text-[#5E5470]">Saved Wishlist</p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#1A1426]">
                {wishlistProducts.length}
              </p>
            </div>
          </div>

          <section className="rounded-xl border border-[#E4DDEF] bg-white p-5">
            <div className="flex items-center justify-between border-b border-[#E4DDEF] pb-3">
              <h2 className="font-display text-base font-bold text-[#1A1426]">
                Recent Orders
              </h2>
              <button
                type="button"
                onClick={() => onTabChange('orders')}
                className="text-xs font-semibold text-[#593B8B] hover:underline"
              >
                See all orders
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#5E5470]">
                No orders yet. Start adding items from the marketplace.
              </p>
            ) : (
              <div>{orders.slice(0, 4).map(renderOrderRow)}</div>
            )}
          </section>
        </div>
      )}

      {/* ORDERS */}
      {activeTab === 'orders' && (
        <div className="mt-5 rounded-xl border border-[#E4DDEF] bg-white p-5">
          <div className="flex flex-col gap-3 border-b border-[#E4DDEF] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-base font-bold text-[#1A1426]">
              Order History
            </h2>
            <div className="flex flex-wrap gap-1">
              {(
                ['all', 'pending_payment', 'paid', 'processing', 'delivered', 'cancelled'] as const
              ).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setOrderFilter(status)}
                  className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap ${
                    orderFilter === status
                      ? 'bg-[#593B8B] text-white'
                      : 'bg-[#F5F2F9] text-[#3C334D] hover:bg-[#E7E0F2]'
                  }`}
                >
                  {status === 'all' ? 'All' : STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>

          {visibleOrders.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#5E5470]">
              {orders.length === 0
                ? 'No orders yet. Start adding items from the marketplace.'
                : 'No orders match this status.'}
            </p>
          ) : (
            <div>{visibleOrders.map(renderOrderRow)}</div>
          )}
        </div>
      )}

      {/* WISHLIST */}
      {activeTab === 'wishlist' && (
        <div className="mt-5">
          {wishlistProducts.length === 0 ? (
            <div className="rounded-xl border border-[#E4DDEF] bg-white px-6 py-14 text-center">
              <h2 className="font-display text-base font-bold text-[#1A1426]">
                No saved items yet
              </h2>
              <p className="mt-1.5 text-sm text-[#5E5470]">
                Tap the heart icon on any product to save it here.
              </p>
              <button
                type="button"
                onClick={onBackToStore}
                className="mt-5 h-10 rounded-lg bg-[#593B8B] px-5 text-sm font-semibold text-white hover:bg-[#3F236B]"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {wishlistProducts.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E4DDEF] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="block w-full text-left"
                  >
                    <ProductVisual product={product} className="aspect-[4/3] w-full" />
                  </button>
                  <div className="flex flex-1 flex-col p-3.5">
                    <h3 className="line-clamp-2 font-display text-sm font-semibold text-[#1A1426]">
                      {product.title}
                    </h3>
                    <div className="mt-auto pt-3">
                      <p className="font-mono text-sm font-bold tabular-nums text-[#593B8B]">
                        {formatPi(usdToPi(product.usdPrice))}
                      </p>
                      <p className="font-mono text-xs tabular-nums text-[#5E5470]">
                        {formatUsd(product.usdPrice)}
                      </p>
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAddToCart(product)}
                          className="h-9 flex-1 rounded-lg bg-[#593B8B] px-3 text-xs font-semibold text-white hover:bg-[#3F236B]"
                        >
                          Add to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          aria-label={`Remove ${product.title} from wishlist`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4DDEF] text-[#5E5470] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ADDRESSES */}
      {activeTab === 'addresses' && (
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#1A1426]">
              Delivery Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddressForm((prev) => !prev)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F4A623] px-4 text-xs font-semibold text-[#2B154C] hover:bg-[#E09112]"
            >
              <Plus className="h-4 w-4" />
              {showAddressForm ? 'Close' : 'Add Address'}
            </button>
          </div>

          {showAddressForm && (
            <form
              onSubmit={handleCreateAddress}
              autoComplete="off"
              className="rounded-xl border border-[#E4DDEF] bg-white p-5"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  name="pm-addr-label"
                  autoComplete="off"
                  value={newAddress.label}
                  onChange={(e) => setNewAddress((a) => ({ ...a, label: e.target.value }))}
                  placeholder="Label (Home, Office)"
                  aria-label="Address label"
                  className="h-10 rounded-lg border border-[#E4DDEF] px-3 text-sm"
                />
                <input
                  type="text"
                  name="pm-addr-name"
                  autoComplete="off"
                  value={newAddress.fullName}
                  onChange={(e) => setNewAddress((a) => ({ ...a, fullName: e.target.value }))}
                  placeholder="Recipient full name"
                  aria-label="Recipient name"
                  className="h-10 rounded-lg border border-[#E4DDEF] px-3 text-sm"
                />
                <input
                  type="text"
                  name="pm-addr-phone"
                  autoComplete="off"
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress((a) => ({ ...a, phone: e.target.value }))}
                  placeholder="Phone number"
                  aria-label="Phone number"
                  className="h-10 rounded-lg border border-[#E4DDEF] px-3 text-sm"
                />
                <input
                  type="email"
                  name="pm-addr-email"
                  autoComplete="off"
                  value={newAddress.email}
                  onChange={(e) => setNewAddress((a) => ({ ...a, email: e.target.value }))}
                  placeholder="Email address"
                  aria-label="Email address"
                  className="h-10 rounded-lg border border-[#E4DDEF] px-3 text-sm"
                />
                <input
                  type="text"
                  name="pm-addr-street"
                  autoComplete="off"
                  value={newAddress.street}
                  onChange={(e) => setNewAddress((a) => ({ ...a, street: e.target.value }))}
                  placeholder="Street address"
                  aria-label="Street address"
                  className="h-10 rounded-lg border border-[#E4DDEF] px-3 text-sm lg:col-span-2"
                />
                <input
                  type="text"
                  name="pm-addr-city"
                  autoComplete="off"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress((a) => ({ ...a, city: e.target.value }))}
                  placeholder="City"
                  aria-label="City"
                  className="h-10 rounded-lg border border-[#E4DDEF] px-3 text-sm"
                />
                <input
                  type="text"
                  name="pm-addr-postal"
                  autoComplete="off"
                  value={newAddress.postalCode}
                  onChange={(e) =>
                    setNewAddress((a) => ({ ...a, postalCode: e.target.value }))
                  }
                  placeholder="Postal code"
                  aria-label="Postal code"
                  className="h-10 rounded-lg border border-[#E4DDEF] px-3 text-sm"
                />
                <input
                  type="text"
                  name="pm-addr-country"
                  autoComplete="off"
                  value={newAddress.country}
                  onChange={(e) => setNewAddress((a) => ({ ...a, country: e.target.value }))}
                  placeholder="Country"
                  aria-label="Country"
                  className="h-10 rounded-lg border border-[#E4DDEF] px-3 text-sm"
                />
              </div>
              {addressError && (
                <p className="mt-2.5 text-xs text-[#B91C1C]">{addressError}</p>
              )}
              <button
                type="submit"
                className="mt-4 h-10 rounded-lg bg-[#593B8B] px-5 text-sm font-semibold text-white hover:bg-[#3F236B]"
              >
                Save Address
              </button>
            </form>
          )}

          {addresses.length === 0 ? (
            <div className="rounded-xl border border-[#E4DDEF] bg-white px-6 py-12 text-center">
              <p className="font-display text-sm font-bold text-[#1A1426]">
                No saved addresses yet
              </p>
              <p className="mt-1 text-xs text-[#5E5470]">
                You can enter your delivery details directly during checkout, or add an address here to reuse later.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex flex-col rounded-xl border border-[#E4DDEF] bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-display text-sm font-bold text-[#1A1426]">
                      {addr.label}
                    </p>
                    {addr.isDefault && (
                      <span className="text-xs font-semibold text-[#593B8B]">Default</span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-[#1A1426]">{addr.fullName}</p>
                  <p className="mt-0.5 text-sm text-[#5E5470]">{addr.street}</p>
                  <p className="text-sm text-[#5E5470]">
                    {[addr.city, addr.postalCode, addr.country].filter(Boolean).join(', ')}
                  </p>
                  {addr.phone && <p className="mt-1 text-xs text-[#5E5470]">{addr.phone}</p>}
                  <div className="mt-4 flex items-center gap-3 border-t border-[#E4DDEF] pt-3 text-xs">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => onSetDefaultAddress(addr.id)}
                        className="font-semibold text-[#593B8B] hover:underline"
                      >
                        Set as Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteAddress(addr.id)}
                      className="font-medium text-[#5E5470] hover:text-[#B91C1C]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SIMPLE PROFILE */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          autoComplete="off"
          className="mt-5 max-w-xl space-y-4 rounded-xl border border-[#E4DDEF] bg-white p-6"
        >
          <h2 className="font-display text-base font-bold text-[#1A1426]">
            Account Profile
          </h2>
          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-[#1A1426]">
              Full Name
            </label>
            <input
              id="prof-name"
              name="pm-profile-name"
              type="text"
              autoComplete="off"
              placeholder="Your full name"
              value={profileDraft.fullName}
              onChange={(e) =>
                setProfileDraft((p) => ({ ...p, fullName: e.target.value }))
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-[#E4DDEF] px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-email" className="block text-xs font-medium text-[#1A1426]">
                Email Address
              </label>
              <input
                id="prof-email"
                name="pm-profile-email"
                type="email"
                autoComplete="off"
                placeholder="you@example.com"
                value={profileDraft.email}
                onChange={(e) =>
                  setProfileDraft((p) => ({ ...p, email: e.target.value }))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E4DDEF] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-phone" className="block text-xs font-medium text-[#1A1426]">
                Phone
              </label>
              <input
                id="prof-phone"
                name="pm-profile-phone"
                type="tel"
                autoComplete="off"
                placeholder="Your phone number"
                value={profileDraft.phone}
                onChange={(e) =>
                  setProfileDraft((p) => ({ ...p, phone: e.target.value }))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E4DDEF] px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="prof-wallet" className="block text-xs font-medium text-[#1A1426]">
              Pi Wallet Address
            </label>
            <input
              id="prof-wallet"
              name="pm-profile-wallet"
              type="text"
              autoComplete="off"
              placeholder="Your public Pi wallet address"
              value={profileDraft.walletAddress}
              onChange={(e) =>
                setProfileDraft((p) => ({ ...p, walletAddress: e.target.value }))
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-[#E4DDEF] px-3 font-mono text-xs"
            />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="h-10 rounded-lg bg-[#593B8B] px-5 text-sm font-semibold text-white hover:bg-[#3F236B]"
            >
              Save Profile
            </button>
            {profileSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]">
                <Check className="h-3.5 w-3.5" />
                Saved
              </span>
            )}
          </div>
        </form>
      )}
    </main>
  );
}
