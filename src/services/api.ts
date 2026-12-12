import {
  DEFAULT_STUDIO_SETTINGS,
  INITIAL_BAHAR_PRODUCTS,
} from '../data/baharCatalog';
import type {
  AuthSessionState,
  CandleProduct,
  CartItem,
  StudioBackupPayload,
  StudioSettings,
} from '../types/candle';
import {
  sanitizeCategory,
  sanitizeImageUrl,
  sanitizeIranMobileNumber,
  sanitizePlainText,
  sanitizeProductPayload,
  sanitizeSettingsPayload,
} from '../utils/sanitize';

const DEMO_CATALOG_KEY = 'bahar_candle_demo_catalog_v3';
const DEMO_SETTINGS_KEY = 'bahar_candle_demo_settings_v3';
const DEMO_ADMIN_HASH_KEY = 'bahar_candle_demo_admin_hash_v1';
const CART_STORAGE_KEY = 'bahar_candle_bag_v3';

/**
 * Auth token is held strictly in JS memory (never persisted to localStorage or sessionStorage).
 */
let memoryAuthToken: string | null = null;
let demoSessionAuthenticated = false;
let backendAvailable = true;

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function getDemoAuthRecord(): { salt: string; hash: string } | null {
  try {
    const raw = window.localStorage.getItem(DEMO_ADMIN_HASH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.salt === 'string' && typeof parsed?.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function getAuthHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (memoryAuthToken) {
    headers.Authorization = `Bearer ${memoryAuthToken}`;
  }
  return headers;
}

function loadDemoCatalog(): CandleProduct[] {
  try {
    const raw = window.localStorage.getItem(DEMO_CATALOG_KEY);
    if (!raw) return INITIAL_BAHAR_PRODUCTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as CandleProduct[])
      : INITIAL_BAHAR_PRODUCTS;
  } catch {
    return INITIAL_BAHAR_PRODUCTS;
  }
}

function saveDemoCatalog(products: CandleProduct[]): void {
  try {
    window.localStorage.setItem(DEMO_CATALOG_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

function loadDemoSettings(): StudioSettings {
  try {
    const raw = window.localStorage.getItem(DEMO_SETTINGS_KEY);
    if (!raw) return DEFAULT_STUDIO_SETTINGS;
    return sanitizeSettingsPayload(JSON.parse(raw), DEFAULT_STUDIO_SETTINGS);
  } catch {
    return DEFAULT_STUDIO_SETTINGS;
  }
}

function saveDemoSettings(settings: StudioSettings): void {
  try {
    window.localStorage.setItem(DEMO_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

function sanitizeStoredCartItem(raw: unknown): CartItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Partial<CartItem>;
  if (
    typeof item.cartItemId !== 'string' ||
    !item.cartItemId.trim() ||
    typeof item.productId !== 'string' ||
    !item.productId.trim() ||
    typeof item.productName !== 'string' ||
    !item.productName.trim()
  ) {
    return null;
  }

  const unitPrice = Number(item.unitPriceToman);
  const qty = Number(item.quantity);
  if (!Number.isFinite(unitPrice) || unitPrice <= 0 || !Number.isFinite(qty) || qty <= 0) {
    return null;
  }

  const colorObj =
    item.selectedColor &&
    typeof item.selectedColor.id === 'string' &&
    typeof item.selectedColor.name === 'string' &&
    typeof item.selectedColor.hex === 'string'
      ? {
          id: sanitizePlainText(item.selectedColor.id, 40) || 'alabaster',
          name:
            sanitizePlainText(item.selectedColor.name, 60) || 'کرم شیری / سفید',
          hex: /^#[0-9A-Fa-f]{3,8}$/.test(item.selectedColor.hex)
            ? item.selectedColor.hex
            : '#F4EFE6',
        }
      : { id: 'alabaster', name: 'کرم شیری / سفید', hex: '#F4EFE6' };

  const cleanProductName = sanitizePlainText(item.productName, 120);
  if (!cleanProductName) return null;

  return {
    cartItemId: sanitizePlainText(item.cartItemId, 260),
    productId: sanitizePlainText(item.productId, 80),
    productName: cleanProductName,
    category: sanitizeCategory(item.category),
    unitPriceToman: Math.min(Math.round(unitPrice), 500_000_000),
    selectedColor: colorObj,
    selectedScent:
      sanitizePlainText(item.selectedScent, 80) || 'عطر طبیعی موم',
    customNote: sanitizePlainText(item.customNote, 160),
    quantity: Math.max(1, Math.min(50, Math.round(qty))),
    image: sanitizeImageUrl(item.image) || undefined,
  };
}

export function loadLocalCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: CartItem[] = [];
    for (const entry of parsed.slice(0, 40)) {
      const clean = sanitizeStoredCartItem(entry);
      if (clean) valid.push(clean);
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveLocalCart(items: CartItem[]): void {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function createBackupPayload(
  products: CandleProduct[],
  settings: StudioSettings
): StudioBackupPayload {
  return {
    version: 3,
    exportedAt: new Date().toISOString(),
    source: 'bahar-candle.ir',
    settings,
    products,
  };
}

export const catalogApi = {
  async fetchCatalog(): Promise<{
    products: CandleProduct[];
    settings: StudioSettings;
    backendConnected: boolean;
  }> {
    try {
      const res = await fetch('/api/catalog', { cache: 'no-store' });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      backendAvailable = true;
      return {
        products:
          Array.isArray(data.products) && data.products.length > 0
            ? (data.products as CandleProduct[])
            : INITIAL_BAHAR_PRODUCTS,
        settings: data.settings
          ? sanitizeSettingsPayload(data.settings, DEFAULT_STUDIO_SETTINGS)
          : DEFAULT_STUDIO_SETTINGS,
        backendConnected: true,
      };
    } catch {
      backendAvailable = false;
      return {
        products: loadDemoCatalog(),
        settings: loadDemoSettings(),
        backendConnected: false,
      };
    }
  },

  async checkAuthSession(): Promise<AuthSessionState> {
    try {
      const res = await fetch('/api/auth/session', {
        headers: getAuthHeaders(),
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('Auth API unavailable');
      const data = await res.json();
      backendAvailable = true;
      return {
        authenticated: Boolean(data.authenticated),
        configured: Boolean(data.configured),
        authSource: data.authSource || 'setup-required',
        backendConnected: true,
      };
    } catch {
      backendAvailable = false;
      const demoRecord = getDemoAuthRecord();
      return {
        authenticated: demoSessionAuthenticated,
        configured: Boolean(demoRecord),
        authSource: demoRecord ? 'static-demo' : 'setup-required',
        backendConnected: false,
      };
    }
  },

  async setupAdminPassword(password: string): Promise<void> {
    if (!backendAvailable) {
      const salt = Array.from(window.crypto.getRandomValues(new Uint8Array(12)))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      const hash = await sha256Hex(`${salt}:${password}`);
      window.localStorage.setItem(
        DEMO_ADMIN_HASH_KEY,
        JSON.stringify({ salt, hash })
      );
      demoSessionAuthenticated = true;
      return;
    }

    const res = await fetch('/api/auth/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'خطا در ثبت رمز اولیه مدیریت.');
    }
    memoryAuthToken = typeof data.token === 'string' ? data.token : null;
  },

  async loginAdmin(password: string): Promise<void> {
    if (!backendAvailable) {
      const record = getDemoAuthRecord();
      if (!record) {
        throw new Error('ابتدا رمز اولیه پنل مدیریت را تنظیم کنید.');
      }
      const hash = await sha256Hex(`${record.salt}:${password}`);
      if (hash !== record.hash) {
        throw new Error('رمز عبور نادرست است.');
      }
      demoSessionAuthenticated = true;
      return;
    }

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'رمز عبور نادرست است.');
    }
    memoryAuthToken = typeof data.token === 'string' ? data.token : null;
  },

  async logoutAdmin(): Promise<void> {
    if (backendAvailable && memoryAuthToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: getAuthHeaders(),
      }).catch(() => {});
    }
    memoryAuthToken = null;
    demoSessionAuthenticated = false;
  },

  async addProduct(
    productInput: Partial<CandleProduct>,
    currentProducts: CandleProduct[]
  ): Promise<CandleProduct[]> {
    const clean = sanitizeProductPayload(productInput);
    if (!clean) {
      throw new Error('لطفاً نام محصول و قیمت معتبر وارد کنید.');
    }

    if (!backendAvailable) {
      const next = [clean, ...currentProducts];
      saveDemoCatalog(next);
      return next;
    }

    const res = await fetch('/api/products', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(clean),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'خطا در افزودن محصول.');
    return data.products as CandleProduct[];
  },

  async updateProduct(
    productInput: CandleProduct,
    currentProducts: CandleProduct[]
  ): Promise<CandleProduct[]> {
    const clean = sanitizeProductPayload(productInput, productInput.id);
    if (!clean) {
      throw new Error('اطلاعات ویرایش‌شده نامعتبر است.');
    }

    if (!backendAvailable) {
      const next = currentProducts.map((p) => (p.id === clean.id ? clean : p));
      saveDemoCatalog(next);
      return next;
    }

    const res = await fetch(`/api/products/${encodeURIComponent(clean.id)}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(clean),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'خطا در ذخیره تغییرات محصول.');
    return data.products as CandleProduct[];
  },

  async deleteProduct(
    productId: string,
    currentProducts: CandleProduct[]
  ): Promise<CandleProduct[]> {
    if (!backendAvailable) {
      const next = currentProducts.filter((p) => p.id !== productId);
      saveDemoCatalog(next);
      return next;
    }

    const res = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'خطا در حذف محصول.');
    return data.products as CandleProduct[];
  },

  async updateSettings(
    nextSettings: StudioSettings,
    base: StudioSettings
  ): Promise<StudioSettings> {
    if (
      typeof nextSettings.eitaaPhone === 'string' &&
      !sanitizeIranMobileNumber(nextSettings.eitaaPhone)
    ) {
      throw new Error(
        'شماره ایتا نامعتبر است. لطفاً شماره موبایل ۱۱ رقمی معتبر وارد کنید (مثلاً 09163168526).'
      );
    }

    const clean = sanitizeSettingsPayload(nextSettings, base);
    if (!backendAvailable) {
      saveDemoSettings(clean);
      return clean;
    }

    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(clean),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'خطا در ذخیره تنظیمات.');
    return data.settings as StudioSettings;
  },

  async resetCatalog(): Promise<CandleProduct[]> {
    if (!backendAvailable) {
      try {
        window.localStorage.removeItem(DEMO_CATALOG_KEY);
      } catch {
        // Ignore
      }
      return INITIAL_BAHAR_PRODUCTS;
    }

    const res = await fetch('/api/catalog/reset', {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'خطا در بازگردانی کاتالوگ.');
    return data.products as CandleProduct[];
  },

  async importBackup(
    jsonText: string,
    currentSettings: StudioSettings
  ): Promise<{ products: CandleProduct[]; settings: StudioSettings }> {
    const parsed = JSON.parse(jsonText);
    const rawProducts = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.products)
        ? parsed.products
        : null;

    if (!rawProducts || rawProducts.length === 0) {
      throw new Error('فایل JSON انتخاب‌شده هیچ محصول معتبری ندارد.');
    }

    const sanitizedProducts: CandleProduct[] = [];
    for (const item of rawProducts.slice(0, 200)) {
      const clean = sanitizeProductPayload(item);
      if (clean) sanitizedProducts.push(clean);
    }

    if (sanitizedProducts.length === 0) {
      throw new Error('محصولات داخل فایل JSON معتبر نیستند.');
    }

    const sanitizedSettings =
      parsed?.settings && typeof parsed.settings === 'object'
        ? sanitizeSettingsPayload(parsed.settings, currentSettings)
        : currentSettings;

    if (!backendAvailable) {
      saveDemoCatalog(sanitizedProducts);
      saveDemoSettings(sanitizedSettings);
      return { products: sanitizedProducts, settings: sanitizedSettings };
    }

    const res = await fetch('/api/backup/import', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        products: sanitizedProducts,
        settings: sanitizedSettings,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'خطا در بازیابی فایل پشتیبان.');
    return {
      products: data.products as CandleProduct[],
      settings: data.settings as StudioSettings,
    };
  },
};
