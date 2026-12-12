export type CandleCategory =
  | 'شمع‌های دکوری و ساحلی'
  | 'شمع‌های جار و لیوانی'
  | 'شمع‌های موم عسل طبیعی'
  | 'شمع‌های قالبی و استوانه‌ای'
  | 'شمع‌های ظروف خاص و دکوری';

export type FilterCategory = 'همه محصولات' | CandleCategory;

export type AvailabilityStatus = 'موجود' | 'قابل سفارش' | 'ناموجود';

export interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
}

export interface CandleProduct {
  id: string;
  name: string;
  category: CandleCategory;
  priceToman: number;
  availability: AvailabilityStatus;
  scent: string;
  waxType: string;
  wickType: string;
  dimensions: string;
  colors: string;
  burnTimeHours: string;
  description: string;
  images: string[];
  availableColorIds: string[];
  availableScents: string[];
  careTips: string[];
  sortOrder: number;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  category: CandleCategory;
  unitPriceToman: number;
  selectedColor: ColorSwatch;
  selectedScent: string;
  customNote: string;
  quantity: number;
  image?: string;
}

export interface CustomerOrderDetails {
  customerName: string;
  contactNumber: string;
  giftMessage: string;
}

export interface StudioSettings {
  brandName: string;
  brandSubtitle: string;
  logoUrl: string;
  studioStatus: string;
  heroHeadline: string;
  heroTagline: string;
  websiteUrl: string;
  eitaaPhone: string;
  instagramHandle: string;
  currencyLabel: string;
}

export interface AuthSessionState {
  authenticated: boolean;
  configured: boolean;
  authSource: 'env' | 'claimed' | 'setup-required' | 'static-demo';
  backendConnected: boolean;
}

export interface StudioBackupPayload {
  version: number;
  exportedAt: string;
  source: string;
  settings: StudioSettings;
  products: CandleProduct[];
}
