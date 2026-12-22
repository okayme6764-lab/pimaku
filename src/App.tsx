import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CheckoutModal } from './components/CheckoutModal';
import { DashboardView } from './components/DashboardView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HowPiPaysSection } from './components/HowPiPaysSection';
import { PaymentPopupModal } from './components/PaymentPopupModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import {
  INITIAL_ADDRESSES,
  INITIAL_ORDERS,
  INITIAL_USER_PROFILE,
  PRODUCTS,
} from './data/products';
import { useLocalStorage } from './hooks/useLocalStorage';
import type {
  AppView,
  CartItem,
  CategoryId,
  DashboardTab,
  Order,
  Product,
  ShippingAddress,
  SortOption,
  UserProfile,
} from './types';
import { filterAndSortProducts } from './utils/gcv';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('overview');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activePendingOrderId, setActivePendingOrderId] = useState<string | null>(null);
  const [paymentPopupUrl, setPaymentPopupUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [cart, setCart] = useLocalStorage<CartItem[]>('pm_cart_v1', []);
  const [wishlistIds, setWishlistIds] = useLocalStorage<string[]>('pm_wishlist_v1', [
    'el-01',
    'mb-01',
    'wt-01',
  ]);
  const [orders, setOrders] = useLocalStorage<Order[]>('pm_orders_v1', INITIAL_ORDERS);
  const [addresses, setAddresses] = useLocalStorage<ShippingAddress[]>(
    'pm_addresses_v2',
    INITIAL_ADDRESSES,
  );
  const [profile, setProfile] = useLocalStorage<UserProfile>(
    'pm_profile_v1',
    INITIAL_USER_PROFILE,
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Listen for optional postMessage callbacks from the manually uploaded pwp.html popup
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'PI_PAYMENT_COMPLETE' && typeof data.orderId === 'string') {
        const txId =
          typeof data.txId === 'string' && data.txId.trim()
            ? data.txId.trim()
            : `PI-TX-${Date.now().toString(36).toUpperCase()}`;
        setOrders((prev) =>
          prev.map((order) =>
            order.id === data.orderId
              ? { ...order, status: 'paid', transactionRef: txId }
              : order,
          ),
        );
        showToast(`Payment confirmed for order ${data.orderId}.`);
      } else if (data.type === 'PI_PAYMENT_CLOSE') {
        setPaymentPopupUrl(null);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [setOrders, showToast]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(PRODUCTS, {
        category: selectedCategory,
        query: searchQuery,
        sort: sortBy,
      }),
    [selectedCategory, searchQuery, sortBy],
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const activePendingOrder = useMemo(
    () => orders.find((o) => o.id === activePendingOrderId) ?? null,
    [orders, activePendingOrderId],
  );

  const scrollToSection = (sectionId?: string) => {
    if (!sectionId) return;
    window.setTimeout(() => {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    if (view === 'dashboard') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      scrollToSection(sectionId);
    }
  };

  const handleAddToCart = (product: Product, variant?: string, quantity = 1) => {
    const resolvedVariant = variant || product.variants[0] || 'Standard';
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.variant === resolvedVariant,
      );
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: Math.min(product.stock, next[existingIndex].quantity + quantity),
        };
        return next;
      }
      return [...prev, { productId: product.id, variant: resolvedVariant, quantity }];
    });
    showToast(`Added ${product.title} to cart`);
  };

  const handleBuyNow = (product: Product, variant: string, quantity: number) => {
    handleAddToCart(product, variant, quantity);
    setActivePendingOrderId(null);
    setCheckoutOpen(true);
  };

  const handleUpdateCartQuantity = (
    productId: string,
    variant: string,
    delta: number,
  ) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    const maxStock = product?.stock ?? 99;
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId || item.variant !== variant) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...item, quantity: Math.min(maxStock, nextQty) };
        })
        .filter((item): item is CartItem => item !== null),
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variant === variant)),
    );
  };

  const handleToggleWishlist = (productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        if (product) showToast(`Removed ${product.title} from wishlist`);
        return prev.filter((id) => id !== productId);
      }
      if (product) showToast(`Saved ${product.title} to wishlist`);
      return [...prev, productId];
    });
  };

  const handleCreateOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setActivePendingOrderId(newOrder.id);
    showToast(`Order ${newOrder.id} created — payment window opened`);
  };

  const handleConfirmPayment = (orderId: string, txRef?: string) => {
    const generatedRef =
      txRef || `PI-TX-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, status: 'paid', transactionRef: generatedRef }
          : order,
      ),
    );
    showToast(`Order ${orderId} marked as paid`);
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: 'cancelled' } : order,
      ),
    );
    showToast(`Order ${orderId} cancelled`);
  };

  const handleAddAddress = (address: Omit<ShippingAddress, 'id'>) => {
    const newItem: ShippingAddress = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    setAddresses((prev) =>
      address.isDefault
        ? [...prev.map((a) => ({ ...a, isDefault: false })), newItem]
        : [...prev, newItem],
    );
    showToast('Shipping address saved');
  };

  const handleDeleteAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address removed');
  };

  const handleSetDefaultAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    showToast('Default address updated');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F2F9] text-[#1A1426]">
      <Header
        activeView={activeView}
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      {activeView === 'storefront' ? (
        <main className="flex-1">
          <Hero
            totalProducts={PRODUCTS.length}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onExploreCatalog={() => scrollToSection('catalog')}
            onOpenDashboard={() => {
              setDashboardTab('overview');
              handleNavigate('dashboard');
            }}
          />

          <CatalogSection
            products={filteredProducts}
            totalCatalogCount={PRODUCTS.length}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            sortBy={sortBy}
            wishlistIds={wishlistIds}
            onCategoryChange={setSelectedCategory}
            onSortChange={setSortBy}
            onSelectProduct={setSelectedProduct}
            onAddToCart={(product) => handleAddToCart(product)}
            onToggleWishlist={handleToggleWishlist}
            onResetFilters={() => {
              setSelectedCategory('all');
              setSearchQuery('');
              setSortBy('featured');
            }}
          />

          <HowPiPaysSection
            onOpenDashboard={() => {
              setDashboardTab('orders');
              handleNavigate('dashboard');
            }}
          />
        </main>
      ) : (
        <div className="flex-1">
          <DashboardView
            activeTab={dashboardTab}
            orders={orders}
            products={PRODUCTS}
            wishlistIds={wishlistIds}
            addresses={addresses}
            profile={profile}
            onTabChange={setDashboardTab}
            onBackToStore={() => handleNavigate('storefront', 'top')}
            onOpenPaymentPopup={(url) => setPaymentPopupUrl(url)}
            onConfirmPayment={(id) => handleConfirmPayment(id)}
            onCancelOrder={handleCancelOrder}
            onAddToCart={(product) => handleAddToCart(product)}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={setSelectedProduct}
            onAddAddress={handleAddAddress}
            onDeleteAddress={handleDeleteAddress}
            onSetDefaultAddress={handleSetDefaultAddress}
            onUpdateProfile={(next) => {
              setProfile(next);
              showToast('Profile updated');
            }}
          />
        </div>
      )}

      <Footer onNavigate={handleNavigate} />

      <ProductDetailModal
        product={selectedProduct}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onToggleWishlist={handleToggleWishlist}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        products={PRODUCTS}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onCheckout={() => {
          setCartOpen(false);
          setActivePendingOrderId(null);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        cart={cart}
        products={PRODUCTS}
        addresses={addresses}
        orderCount={orders.length}
        activePendingOrder={activePendingOrder}
        onClose={() => {
          setCheckoutOpen(false);
          setActivePendingOrderId(null);
        }}
        onCreateOrder={handleCreateOrder}
        onOpenPaymentPopup={(url) => setPaymentPopupUrl(url)}
        onConfirmOrderPayment={handleConfirmPayment}
        onOpenDashboardOrders={() => {
          setCheckoutOpen(false);
          setActivePendingOrderId(null);
          setDashboardTab('orders');
          handleNavigate('dashboard');
        }}
      />

      <PaymentPopupModal
        url={paymentPopupUrl}
        onClose={() => setPaymentPopupUrl(null)}
      />

      {/* Lightweight toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-lg bg-[#111318] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#EAB308]" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}
    </div>
  );
}
