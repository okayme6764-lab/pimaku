import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  X,
} from 'lucide-react';
import type { CartItem, Order, Product, ShippingAddress } from '../types';
import {
  EMPTY_CHECKOUT_FORM,
  GCV_USD_PER_PI,
  buildPwpPaymentUrl,
  computeCartTotals,
  formatPi,
  formatPiExact,
  formatUsd,
  generateOrderId,
  getCenteredPopupFeatures,
  validateCheckoutForm,
  type CheckoutFormValues,
  type CheckoutValidationErrors,
} from '../utils/gcv';
import { PiLogo } from './PiLogo';

interface CheckoutModalProps {
  open: boolean;
  cart: CartItem[];
  products: Product[];
  addresses: ShippingAddress[];
  orderCount: number;
  activePendingOrder: Order | null;
  onClose: () => void;
  onCreateOrder: (order: Order) => void;
  onConfirmOrderPayment: (orderId: string, txRef?: string) => void;
  onOpenDashboardOrders: () => void;
}

export function CheckoutModal({
  open,
  cart,
  products,
  addresses,
  orderCount,
  activePendingOrder,
  onClose,
  onCreateOrder,
  onConfirmOrderPayment,
  onOpenDashboardOrders,
}: CheckoutModalProps) {
  const [form, setForm] = useState<CheckoutFormValues>({ ...EMPTY_CHECKOUT_FORM });
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [manualTxRef, setManualTxRef] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open && !activePendingOrder) {
      setForm({ ...EMPTY_CHECKOUT_FORM });
      setPopupBlocked(false);
      setManualTxRef('');
      setErrors({});
    }
  }, [open, activePendingOrder]);

  if (!open) return null;

  const totals = computeCartTotals(cart, products);

  const applySavedAddress = (address: ShippingAddress) => {
    setForm({
      fullName: address.fullName,
      email: address.email,
      phone: address.phone,
      street: address.street,
      city: address.city,
      postalCode: address.postalCode,
      country: address.country,
    });
    setErrors({});
  };

  const launchPopupWindow = (url: string) => {
    const popup = window.open(
      url,
      'PiMarketplacePayment',
      getCenteredPopupFeatures(540, 740),
    );
    if (!popup || popup.closed || typeof popup.closed === 'undefined') {
      setPopupBlocked(true);
    } else {
      setPopupBlocked(false);
      try {
        popup.focus();
      } catch {
        // Ignore cross-origin focus error
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const orderId = generateOrderId(orderCount);
    const paymentUrl = buildPwpPaymentUrl({
      orderId,
      amountPi: totals.totalPi,
      amountUsd: totals.totalUsd,
      buyerName: form.fullName,
      itemCount: totals.itemCount,
      memo: orderId,
      gcvRate: GCV_USD_PER_PI,
    });

    const newOrder: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: 'pending_payment',
      items: totals.items,
      subtotalUsd: totals.subtotalUsd,
      subtotalPi: totals.subtotalPi,
      shippingUsd: totals.shippingUsd,
      shippingPi: totals.shippingPi,
      totalUsd: totals.totalUsd,
      totalPi: totals.totalPi,
      gcvRate: GCV_USD_PER_PI,
      shippingAddress: {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        street: form.street.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
        country: form.country.trim(),
      },
      paymentUrl,
    };

    // Opens the configured Pi payment popup window inside the user click gesture
    launchPopupWindow(paymentUrl);
    onCreateOrder(newOrder);
  };

  const renderField = (
    name: keyof CheckoutFormValues,
    label: string,
    placeholder: string,
    type = 'text',
  ) => (
    <div>
      <label
        htmlFor={`checkout-${name}`}
        className="block text-xs font-medium text-[#1A1426]"
      >
        {label}
      </label>
      <input
        id={`checkout-${name}`}
        name={`pm-entry-${name}`}
        type={type}
        autoComplete="off"
        value={form[name]}
        onChange={(e) => {
          setForm((prev) => ({ ...prev, [name]: e.target.value }));
          if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: undefined }));
          }
        }}
        placeholder={placeholder}
        aria-invalid={Boolean(errors[name])}
        className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-[#1A1426] placeholder:text-[#8E84A1] focus:outline-none ${
          errors[name]
            ? 'border-[#B91C1C] focus:border-[#B91C1C]'
            : 'border-[#E4DDEF] focus:border-[#593B8B]'
        }`}
      />
      {errors[name] && (
        <p className="mt-1 text-xs text-[#B91C1C]">{errors[name]}</p>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#23123F]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#4B2D7A] px-6 py-4 text-white">
          <h2 id="checkout-title" className="inline-flex items-center gap-2.5 font-display text-lg font-bold">
            <PiLogo size={26} variant="gold" />
            <span>
              {activePendingOrder
                ? activePendingOrder.status === 'paid'
                  ? 'Order Confirmed'
                  : 'Complete Your Pi Payment'
                : 'Pi Checkout'}
            </span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {activePendingOrder ? (
          <div className="p-6 sm:p-8">
            <div className="flex flex-col items-start gap-4 border-b border-[#E4DDEF] pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                {activePendingOrder.status === 'paid' ? (
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#15803D]" />
                ) : (
                  <ExternalLink className="mt-0.5 h-6 w-6 shrink-0 text-[#593B8B]" />
                )}
                <div>
                  <h3 className="font-display text-xl font-bold text-[#1A1426]">
                    {activePendingOrder.status === 'paid'
                      ? `Order ${activePendingOrder.id} confirmed`
                      : `Payment window opened for ${activePendingOrder.id}`}
                  </h3>
                  <p className="mt-1 text-sm text-[#5E5470]">
                    {activePendingOrder.status === 'paid'
                      ? 'Your Pi payment has been recorded and your order is now preparing for delivery.'
                      : 'Finish paying in the Pi payment popup window. Your order is saved safely in your dashboard.'}
                  </p>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-mono text-xl font-bold tabular-nums text-[#593B8B]">
                  {formatPi(activePendingOrder.totalPi)}
                </p>
                <p className="font-mono text-xs tabular-nums text-[#5E5470]">
                  {formatPiExact(activePendingOrder.totalPi)} ·{' '}
                  {formatUsd(activePendingOrder.totalUsd)}
                </p>
              </div>
            </div>

            {popupBlocked && activePendingOrder.status !== 'paid' && (
              <div className="mt-5 flex items-start gap-3 rounded-lg border border-[#F4A623]/60 bg-[#FFF7E6] p-4 text-sm text-[#8A5404]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Your browser blocked the payment popup window. Please click{' '}
                  <strong>Re-open Payment Window</strong> below.
                </p>
              </div>
            )}

            <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-[#E4DDEF] bg-[#F5F2F9] p-4 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-[#5E5470]">Order ID</dt>
                <dd className="mt-0.5 truncate font-mono font-semibold text-[#1A1426]">
                  {activePendingOrder.id}
                </dd>
              </div>
              <div>
                <dt className="text-[#5E5470]">Amount (Pi)</dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[#593B8B]">
                  {activePendingOrder.totalPi.toFixed(7)} π
                </dd>
              </div>
              <div>
                <dt className="text-[#5E5470]">GCV Value</dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[#1A1426]">
                  {formatUsd(activePendingOrder.totalUsd)}
                </dd>
              </div>
              <div>
                <dt className="text-[#5E5470]">GCV Rate</dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[#1A1426]">
                  1 π = ${activePendingOrder.gcvRate.toLocaleString('en-US')}
                </dd>
              </div>
            </dl>

            {activePendingOrder.status !== 'paid' ? (
              <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#E4DDEF] pt-6 md:grid-cols-2">
                <div>
                  <h4 className="font-display text-sm font-semibold text-[#1A1426]">
                    Didn&apos;t see the popup?
                  </h4>
                  <p className="mt-1 text-xs text-[#5E5470]">
                    Click below to open the Pi payment window again.
                  </p>
                  <button
                    type="button"
                    onClick={() => launchPopupWindow(activePendingOrder.paymentUrl)}
                    className="mt-3 inline-flex h-11 items-center gap-2 rounded-lg bg-[#F4A623] px-5 text-sm font-semibold text-[#2B154C] hover:bg-[#E09112]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Re-open Payment Window
                  </button>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold text-[#1A1426]">
                    Already paid?
                  </h4>
                  <p className="mt-1 text-xs text-[#5E5470]">
                    Enter your optional transaction reference and confirm your payment.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={manualTxRef}
                      onChange={(e) => setManualTxRef(e.target.value)}
                      placeholder="Optional Pi Tx ref"
                      aria-label="Pi transaction reference"
                      className="h-11 flex-1 rounded-lg border border-[#E4DDEF] px-3 font-mono text-xs text-[#1A1426] focus:border-[#593B8B] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onConfirmOrderPayment(
                          activePendingOrder.id,
                          manualTxRef.trim() || undefined,
                        )
                      }
                      className="h-11 rounded-lg bg-[#593B8B] px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#3F236B]"
                    >
                      Mark Paid
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-lg border border-[#E4DDEF] bg-[#F5F2F9] p-4 text-sm text-[#1A1426]">
                <p className="font-mono text-xs text-[#5E5470]">Transaction Reference</p>
                <p className="mt-1 font-mono font-semibold">
                  {activePendingOrder.transactionRef || 'Confirmed'}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[#E4DDEF] pt-5">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-lg border border-[#E4DDEF] px-4 text-sm font-medium text-[#1A1426] hover:bg-[#F5F2F9]"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                onClick={onOpenDashboardOrders}
                className="h-10 rounded-lg bg-[#593B8B] px-5 text-sm font-semibold text-white hover:bg-[#3F236B]"
              >
                View Order in Dashboard
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            autoComplete="off"
            className="grid grid-cols-1 md:grid-cols-12"
          >
            {/* Left Shipping Form */}
            <div className="space-y-4 p-6 sm:p-7 md:col-span-7">
              {addresses.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-[#5E5470]">
                    Use a saved address
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {addresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className="h-8 rounded-lg border border-[#E4DDEF] bg-[#F5F2F9] px-3 text-xs font-medium text-[#3F236B] hover:border-[#593B8B]"
                      >
                        {addr.label} · {addr.city}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {renderField('fullName', 'Full Name', 'Enter recipient full name')}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {renderField('email', 'Email Address', 'Enter email address', 'email')}
                {renderField('phone', 'Phone Number', 'Enter phone number', 'tel')}
              </div>

              {renderField('street', 'Street Address', 'House number, building, street')}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {renderField('city', 'City', 'Enter city')}
                {renderField('postalCode', 'Postal Code', 'Enter postal code')}
                {renderField('country', 'Country', 'Enter country')}
              </div>
            </div>

            {/* Right Order Summary */}
            <div className="flex flex-col border-t border-[#E4DDEF] bg-[#F5F2F9] p-6 sm:p-7 md:col-span-5 md:border-l md:border-t-0">
              <h3 className="font-display text-base font-bold text-[#1A1426]">
                Order Summary
              </h3>
              <ul className="mt-4 max-h-56 space-y-3 overflow-y-auto pr-1 text-sm">
                {totals.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.variant}`}
                    className="flex justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#1A1426]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#5E5470]">
                        {item.variant} · Qty {item.quantity}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-xs font-semibold tabular-nums text-[#593B8B]">
                        {formatPi(item.unitPi * item.quantity)}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-[#5E5470]">
                        {formatUsd(item.unitUsd * item.quantity)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <dl className="mt-5 space-y-2 border-t border-[#E4DDEF] pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#5E5470]">Subtotal</dt>
                  <dd className="font-mono tabular-nums text-[#1A1426]">
                    {formatUsd(totals.subtotalUsd)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#5E5470]">Shipping</dt>
                  <dd className="font-mono tabular-nums text-[#1A1426]">
                    {totals.shippingUsd === 0 ? 'Free' : formatUsd(totals.shippingUsd)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#E4DDEF] pt-3">
                  <dt className="font-bold text-[#1A1426]">Total in Pi</dt>
                  <dd className="text-right">
                    <p className="font-mono text-lg font-bold tabular-nums text-[#593B8B]">
                      {formatPi(totals.totalPi)}
                    </p>
                    <p className="font-mono text-[11px] tabular-nums text-[#5E5470]">
                      {formatUsd(totals.totalUsd)} · 1 π = $314,159
                    </p>
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-xs leading-relaxed text-[#5E5470]">
                Clicking below opens your Pi payment popup window to finish checkout.
              </p>

              <button
                type="submit"
                disabled={totals.items.length === 0}
                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#F4A623] text-sm font-bold text-[#2B154C] transition-colors hover:bg-[#E09112] disabled:opacity-50"
              >
                <PiLogo size={20} variant="purple" />
                Pay with Pi
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
