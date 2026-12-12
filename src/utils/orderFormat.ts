import {
  DEFAULT_EITAA_PHONE,
  formatPrice,
  toPersianNumber,
} from '../data/baharCatalog';
import type {
  CartItem,
  CustomerOrderDetails,
  StudioSettings,
} from '../types/candle';
import {
  sanitizeIranMobileNumber,
  sanitizeMultilineText,
  sanitizePhoneDigits,
  sanitizePlainText,
} from './sanitize';

export function buildOrderSummaryText(
  items: CartItem[],
  customer: CustomerOrderDetails,
  settings: StudioSettings,
  orderRef: string
): string {
  const cleanName = sanitizePlainText(customer.customerName, 80) || 'ثبت نشده';
  const cleanPhone = sanitizePhoneDigits(customer.contactNumber) || 'ثبت نشده';
  const cleanGift = sanitizeMultilineText(customer.giftMessage, 400);

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPriceToman * item.quantity,
    0
  );

  const lines: string[] = [
    `سفارش جدید — ${settings.brandName}`,
    `${settings.brandSubtitle}`,
    `کد پیگیری: ${orderRef}`,
    `────────────────────────`,
    ``,
    `اقلام سفارش:`,
  ];

  items.forEach((item, index) => {
    const lineTotal = formatPrice(
      item.unitPriceToman * item.quantity,
      settings.currencyLabel
    );
    lines.push(
      `${toPersianNumber(index + 1)}. ${sanitizePlainText(item.productName, 120)} (${toPersianNumber(item.quantity)} عدد) — ${lineTotal}`
    );
    lines.push(
      `   • رنگ انتخابی: ${sanitizePlainText(item.selectedColor.name, 60)}`
    );
    lines.push(`   • رایحه: ${sanitizePlainText(item.selectedScent, 80)}`);
    const cleanNote = sanitizePlainText(item.customNote, 160);
    if (cleanNote) {
      lines.push(`   • یادداشت محصول: ${cleanNote}`);
    }
  });

  lines.push(``);
  lines.push(
    `جمع کل تقریبی: ${formatPrice(subtotal, settings.currencyLabel)}`
  );
  lines.push(`────────────────────────`);
  lines.push(`مشخصات سفارش‌دهنده:`);
  lines.push(`نام و نام خانوادگی: ${cleanName}`);
  lines.push(`شماره تماس: ${cleanPhone}`);

  if (cleanGift) {
    lines.push(`یادداشت هدیه / توضیحات: ${cleanGift}`);
  }

  lines.push(``);
  lines.push(`ثبت‌شده از طریق کاتالوگ آنلاین ${settings.brandName}`);

  return lines.join('\n');
}

/**
 * Returns the canonical local Iranian mobile number for Eitaa (e.g. 09163168526).
 */
export function resolveEitaaPhone(rawPhone?: string): string {
  return sanitizeIranMobileNumber(rawPhone) || DEFAULT_EITAA_PHONE;
}

/**
 * Converts a local Iranian mobile number (09163168526) to international format (+989163168526).
 */
export function toEitaaInternationalPhone(rawPhone?: string): string {
  const local = resolveEitaaPhone(rawPhone);
  return `+98${local.slice(1)}`;
}

/**
 * Builds the Eitaa chat/order link for the configured studio mobile number with encoded order text.
 */
export function buildEitaaOrderUrl(
  rawPhone: string,
  summaryText?: string
): string {
  const intlPhone = toEitaaInternationalPhone(rawPhone);
  const baseUrl = `https://eitaa.com/${intlPhone}`;
  if (!summaryText || !summaryText.trim()) {
    return baseUrl;
  }
  return `${baseUrl}?text=${encodeURIComponent(summaryText)}`;
}
