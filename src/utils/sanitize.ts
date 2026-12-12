import type {
  AvailabilityStatus,
  CandleCategory,
  CandleProduct,
  StudioSettings,
} from '../types/candle';

const ALLOWED_CATEGORIES: readonly CandleCategory[] = [
  'شمع‌های دکوری و ساحلی',
  'شمع‌های جار و لیوانی',
  'شمع‌های موم عسل طبیعی',
  'شمع‌های قالبی و استوانه‌ای',
  'شمع‌های ظروف خاص و دکوری',
];

const ALLOWED_STATUSES: readonly AvailabilityStatus[] = [
  'موجود',
  'قابل سفارش',
  'ناموجود',
];

const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_RELATIVE_ASSET_RE = /^\/(src\/assets|assets|media)\/[A-Za-z0-9._\-/]+$/;

/**
 * Strips HTML tags, angle brackets, control characters, and dangerous URI prefixes
 * to neutralize XSS vectors before storing or displaying text.
 */
export function sanitizePlainText(input: unknown, maxLength = 200): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/vbscript:/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Sanitizes multi-line text while preserving intentional line breaks.
 */
export function sanitizeMultilineText(input: unknown, maxLength = 1000): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/vbscript:/gi, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Strictly validates image URLs:
 * - Allows local project asset paths (/src/assets/..., /assets/..., /media/...)
 * - Allows http:// and https:// URLs
 * - Allows validated raster data:image/(jpeg|png|webp|gif);base64,... strings
 * - Rejects javascript:, data:text/html, data:image/svg+xml, and malformed URIs
 */
export function sanitizeImageUrl(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 2_000_000) return null;

  if (trimmed.includes('..') && !trimmed.startsWith('data:')) {
    return null;
  }

  if (SAFE_RELATIVE_ASSET_RE.test(trimmed)) {
    return trimmed;
  }

  if (SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      !parsed.username &&
      !parsed.password
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Strictly validates external website URLs (http/https only, no embedded credentials).
 */
export function sanitizeHttpUrl(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 500) return null;
  try {
    const parsed = new URL(trimmed);
    if (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      !parsed.username &&
      !parsed.password
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeImageList(input: unknown, maxCount = 8): string[] {
  if (!Array.isArray(input)) return [];
  const valid: string[] = [];
  for (const item of input) {
    const safe = sanitizeImageUrl(item);
    if (safe && !valid.includes(safe)) {
      valid.push(safe);
    }
    if (valid.length >= maxCount) break;
  }
  return valid;
}

export function sanitizePhoneDigits(input: unknown): string {
  if (typeof input !== 'string') return '';
  const latinized = input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  return latinized.replace(/[^\d+]/g, '').slice(0, 18);
}

/**
 * Normalizes and validates Iranian mobile numbers (e.g. 09163168526, +989163168526, 989163168526)
 * into canonical 11-digit local format "09XXXXXXXXX". Returns empty string if invalid.
 */
export function sanitizeIranMobileNumber(input: unknown): string {
  if (typeof input !== 'string') return '';
  const digits = sanitizePhoneDigits(input).replace(/[^\d]/g, '');

  let local = '';
  if (digits.length === 11 && digits.startsWith('09')) {
    local = digits;
  } else if (digits.length === 12 && digits.startsWith('989')) {
    local = `0${digits.slice(2)}`;
  } else if (digits.length === 14 && digits.startsWith('00989')) {
    local = `0${digits.slice(4)}`;
  } else if (digits.length === 10 && digits.startsWith('9')) {
    local = `0${digits}`;
  }

  return /^09\d{9}$/.test(local) ? local : '';
}

export function sanitizeHandle(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/^@+/, '')
    .replace(/[^A-Za-z0-9._-]/g, '')
    .slice(0, 60);
}

export function parsePositivePrice(input: unknown): number {
  if (typeof input === 'number' && Number.isFinite(input) && input > 0) {
    return Math.min(Math.round(input), 500_000_000);
  }
  if (typeof input === 'string') {
    const latinized = input
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const digitsOnly = latinized.replace(/[^\d]/g, '');
    const num = Number(digitsOnly);
    if (Number.isFinite(num) && num > 0) {
      return Math.min(Math.round(num), 500_000_000);
    }
  }
  return 0;
}

export function sanitizeCategory(input: unknown): CandleCategory {
  if (
    typeof input === 'string' &&
    (ALLOWED_CATEGORIES as readonly string[]).includes(input)
  ) {
    return input as CandleCategory;
  }
  return 'شمع‌های دکوری و ساحلی';
}

export function sanitizeAvailability(input: unknown): AvailabilityStatus {
  if (
    typeof input === 'string' &&
    (ALLOWED_STATUSES as readonly string[]).includes(input)
  ) {
    return input as AvailabilityStatus;
  }
  return 'موجود';
}

export function sanitizeProductPayload(
  raw: Partial<CandleProduct>,
  fallbackId?: string
): CandleProduct | null {
  const name = sanitizePlainText(raw.name, 120);
  const priceToman = parsePositivePrice(raw.priceToman);
  if (!name || priceToman <= 0) {
    return null;
  }

  const rawId = sanitizePlainText(raw.id || fallbackId || '', 64).replace(
    /[^A-Za-z0-9_-]/g,
    ''
  );
  const id =
    rawId || `bahar-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const availableColorIds = Array.isArray(raw.availableColorIds)
    ? raw.availableColorIds
        .map((c) => sanitizePlainText(c, 32))
        .filter(Boolean)
        .slice(0, 10)
    : ['alabaster', 'warm-oat', 'soft-caramel', 'muted-sage'];

  const availableScents = Array.isArray(raw.availableScents)
    ? raw.availableScents
        .map((s) => sanitizePlainText(s, 80))
        .filter(Boolean)
        .slice(0, 10)
    : ['وانیل و چای سبز', 'اسطوخودوس و وانیل', 'نسیم دریا و اقیانوس', 'بدون اسانس'];

  const careTips = Array.isArray(raw.careTips)
    ? raw.careTips
        .map((t) => sanitizePlainText(t, 220))
        .filter(Boolean)
        .slice(0, 6)
    : [
        'پیش از هر بار روشن کردن، فتیله را تا حدود ۵ میلی‌متر کوتاه کنید.',
        'شمع را روی سطح مقاوم به حرارت و دور از جریان مستقیم باد قرار دهید.',
      ];

  return {
    id,
    name,
    category: sanitizeCategory(raw.category),
    priceToman,
    availability: sanitizeAvailability(raw.availability),
    scent: sanitizePlainText(raw.scent, 100),
    waxType: sanitizePlainText(raw.waxType, 100) || 'موم سویا طبیعی',
    wickType: sanitizePlainText(raw.wickType, 80) || 'فیتیله نخی',
    dimensions: sanitizePlainText(raw.dimensions, 100) || 'استاندارد کارگاه',
    colors: sanitizePlainText(raw.colors, 120) || 'قابل سفارش در رنگ دلخواه',
    burnTimeHours: sanitizePlainText(raw.burnTimeHours, 40) || '۳۰ تا ۴۵ ساعت',
    description: sanitizeMultilineText(raw.description, 800),
    images: sanitizeImageList(raw.images, 8),
    availableColorIds:
      availableColorIds.length > 0 ? availableColorIds : ['alabaster'],
    availableScents:
      availableScents.length > 0 ? availableScents : ['عطر طبیعی موم'],
    careTips,
    sortOrder:
      typeof raw.sortOrder === 'number' && Number.isFinite(raw.sortOrder)
        ? Math.max(0, Math.min(9999, Math.round(raw.sortOrder)))
        : 100,
  };
}

export function sanitizeSettingsPayload(
  raw: Partial<StudioSettings>,
  base: StudioSettings
): StudioSettings {
  const safeLogo = sanitizeImageUrl(raw.logoUrl);
  const safeSite = sanitizeHttpUrl(raw.websiteUrl);
  const safeEitaaPhone = sanitizeIranMobileNumber(raw.eitaaPhone);
  const fallbackEitaa = sanitizeIranMobileNumber(base.eitaaPhone) || '09163168526';

  return {
    brandName: sanitizePlainText(raw.brandName, 80) || base.brandName,
    brandSubtitle:
      sanitizePlainText(raw.brandSubtitle, 100) || base.brandSubtitle,
    logoUrl: safeLogo || base.logoUrl,
    studioStatus: sanitizePlainText(raw.studioStatus, 140) || base.studioStatus,
    heroHeadline: sanitizePlainText(raw.heroHeadline, 140) || base.heroHeadline,
    heroTagline: sanitizeMultilineText(raw.heroTagline, 400) || base.heroTagline,
    websiteUrl: safeSite || base.websiteUrl,
    eitaaPhone: safeEitaaPhone || fallbackEitaa,
    instagramHandle:
      sanitizeHandle(raw.instagramHandle) || base.instagramHandle,
    currencyLabel:
      sanitizePlainText(raw.currencyLabel, 24) || base.currencyLabel,
  };
}
