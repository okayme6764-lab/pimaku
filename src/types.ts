export type CategoryId =
  | 'all'
  | 'home'
  | 'lifestyle'
  | 'tools'
  | 'beauty'
  | 'mobility'
  | 'audio'
  | 'watches'
  | 'electronics';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  description: string;
}

export type ProductArtworkKind =
  | 'smartphone'
  | 'laptop'
  | 'tablet'
  | 'camera'
  | 'console'
  | 'drone'
  | 'monitor'
  | 'router'
  | 'ebike'
  | 'scooter'
  | 'helmet'
  | 'evcharger'
  | 'luggage'
  | 'watch'
  | 'ring'
  | 'cuff'
  | 'sunglasses'
  | 'chair'
  | 'lamp'
  | 'espresso'
  | 'airpurifier'
  | 'vase'
  | 'sofa'
  | 'headphones'
  | 'speaker'
  | 'turntable'
  | 'microphone'
  | 'soundbar'
  | 'jacket'
  | 'bag'
  | 'sneakers'
  | 'wallet'
  | 'deskmat'
  | 'blender'
  | 'ricecooker'
  | 'drill'
  | 'solar'
  | 'dumbbells'
  | 'skincare'
  | 'hairdryer'
  | 'kettle'
  | 'tent'
  | 'dashcam'
  | 'microwave';

export interface ProductImage {
  url: string;
  label: string;
  objectPosition?: string;
  scale?: number;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  vendor: string;
  category: Exclude<CategoryId, 'all'>;
  usdPrice: number;
  summary: string;
  description: string;
  variants: string[];
  specs: Array<{ label: string; value: string }>;
  rating: number;
  reviewCount: number;
  stock: number;
  tag?: string;
  featured?: boolean;
  photoUrl: string;
  gallery: ProductImage[];
  artworkKind: ProductArtworkKind;
  backdropTone: string;
  accentTone: string;
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'delivered'
  | 'cancelled';

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  title: string;
  vendor: string;
  variant: string;
  quantity: number;
  unitUsd: number;
  unitPi: number;
}

export interface ShippingAddress {
  id: string;
  label: string;
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  subtotalUsd: number;
  subtotalPi: number;
  shippingUsd: number;
  shippingPi: number;
  totalUsd: number;
  totalPi: number;
  gcvRate: number;
  shippingAddress: Omit<ShippingAddress, 'id' | 'label' | 'isDefault'>;
  paymentUrl: string;
  transactionRef?: string;
  notes?: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  walletAddress: string;
  memberSince: string;
  tier: string;
}

export type AppView = 'storefront' | 'dashboard';
export type DashboardTab = 'overview' | 'orders' | 'wishlist' | 'addresses' | 'profile';
export type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'rating_desc';
