import {
  Check,
  Copy,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, memo, useEffect, useMemo, useRef, useState } from 'react';
import { formatPrice, toPersianNumber } from '../data/baharCatalog';
import type {
  CartItem,
  CustomerOrderDetails,
  StudioSettings,
} from '../types/candle';
import {
  buildEitaaOrderUrl,
  buildOrderSummaryText,
  resolveEitaaPhone,
} from '../utils/orderFormat';
import {
  sanitizeMultilineText,
  sanitizePhoneDigits,
  sanitizePlainText,
} from '../utils/sanitize';
import { CandleArtwork } from './CandleArtwork';

interface OrderBagDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  settings: StudioSettings;
  initialGiftNote?: string;
  onClose: () => void;
  onUpdateQuantity: (cartItemId: string, nextQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearBag: () => void;
  onOrderSent: (orderRef: string, eitaaPhone: string) => void;
}

function copyTextBestEffort(text: string): Promise<void> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(text).catch(() => {
      fallbackCopyText(text);
    });
  }
  fallbackCopyText(text);
  return Promise.resolve();
}

function fallbackCopyText(text: string): void {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  } catch {
    // Ignore clipboard fallback failures in restricted contexts
  }
}

export const OrderBagDrawer = memo(function OrderBagDrawer({
  isOpen,
  items,
  settings,
  initialGiftNote = '',
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onOrderSent,
}: OrderBagDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [giftMessage, setGiftMessage] = useState(initialGiftNote);
  const [validationError, setValidationError] = useState('');
  const [generatedOrder, setGeneratedOrder] = useState<{
    orderRef: string;
    summaryText: string;
    eitaaUrl: string;
    eitaaPhone: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const dispatchLockRef = useRef(false);

  const activeEitaaPhone = useMemo(
    () => resolveEitaaPhone(settings.eitaaPhone),
    [settings.eitaaPhone]
  );

  const { subtotal, totalCount } = useMemo(() => {
    let sum = 0;
    let count = 0;
    for (const item of items) {
      sum += item.unitPriceToman * item.quantity;
      count += item.quantity;
    }
    return { subtotal: sum, totalCount: count };
  }, [items]);

  useEffect(() => {
    if (initialGiftNote) {
      setGiftMessage((prev) => (prev.trim() ? prev : initialGiftNote));
    }
  }, [initialGiftNote]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    setGeneratedOrder(null);
  }, [items, settings.currencyLabel, activeEitaaPhone]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleGenerateOrder = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizePlainText(customerName, 80);
    const cleanPhone = sanitizePhoneDigits(contactNumber);
    const cleanNotes = sanitizeMultilineText(giftMessage, 400);

    if (cleanName.length < 2) {
      setValidationError('لطفاً نام و نام خانوادگی معتبر وارد کنید.');
      return;
    }

    const numericDigits = cleanPhone.replace(/[^\d]/g, '');
    if (numericDigits.length < 8 || numericDigits.length > 15) {
      setValidationError('لطفاً شماره تماس معتبر (۸ تا ۱۵ رقم) وارد کنید.');
      return;
    }

    setValidationError('');
    const orderRef = `BHR-${toPersianNumber(Math.floor(1000 + Math.random() * 9000))}`;
    const details: CustomerOrderDetails = {
      customerName: cleanName,
      contactNumber: cleanPhone,
      giftMessage: cleanNotes,
    };

    const summaryText =
      items.length > 0
        ? buildOrderSummaryText(items, details, settings, orderRef)
        : [
            `درخواست سفارش اختصاصی — ${settings.brandName}`,
            `کد پیگیری: ${orderRef}`,
            `────────────────────────`,
            `نام و نام خانوادگی: ${cleanName}`,
            `شماره تماس: ${cleanPhone}`,
            `توضیحات درخواست: ${cleanNotes || 'درخواست مشاوره برای سفارش شمع دست‌ساز بهار کندل'}`,
          ].join('\n');

    const eitaaUrl = buildEitaaOrderUrl(activeEitaaPhone, summaryText);
    setGeneratedOrder({
      orderRef,
      summaryText,
      eitaaUrl,
      eitaaPhone: activeEitaaPhone,
    });
  };

  const handleCopySummary = async () => {
    if (!generatedOrder) return;
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    await copyTextBestEffort(generatedOrder.summaryText);
    setCopied(true);
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2400);
  };

  const handleSendViaEitaa = () => {
    if (!generatedOrder || dispatchLockRef.current) return;
    dispatchLockRef.current = true;
    const { orderRef, summaryText, eitaaPhone } = generatedOrder;

    // Best-effort clipboard copy so if a user's Eitaa client ignores ?text=, the full order is ready to paste
    void copyTextBestEffort(summaryText);

    // Let the browser process the native target="_blank" Eitaa link before unmounting the drawer
    window.setTimeout(() => {
      setGeneratedOrder(null);
      setGiftMessage('');
      setValidationError('');
      setCopied(false);
      dispatchLockRef.current = false;
      onOrderSent(orderRef, eitaaPhone);
    }, 60);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E2610]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-bag-title"
      onClick={onClose}
    >
      <aside
        className="persian-boteh-bg flex h-full w-full max-w-md flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#4A582C]/14 bg-white px-5 py-4">
          <div>
            <h2
              id="order-bag-title"
              className="font-editorial text-2xl font-bold text-[#242D14]"
            >
              سبد خرید شما
            </h2>
            <p className="text-xs text-[#55613E]">{settings.brandSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن سبد خرید"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#242D14] transition-colors hover:bg-[#EDF1E3]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#4A582C]/22 bg-white/85 px-5 py-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EDF1E3] text-[#4A582C]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 font-editorial text-xl font-bold text-[#242D14]">
                سبد خرید شما خالی است
              </p>
              <p className="mt-1 text-xs leading-6 text-[#55613E]">
                شمع‌های دلخواهتان را از کاتالوگ انتخاب کنید یا فرم زیر را برای ثبت درخواست سفارش اختصاصی در ایتا تکمیل نمایید.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#55613E]">
                <span className="tabular-nums">
                  {toPersianNumber(totalCount)} عدد شمع در سبد
                </span>
                <button
                  type="button"
                  onClick={onClearBag}
                  className="underline underline-offset-4 hover:text-[#242D14]"
                >
                  پاک کردن سبد
                </button>
              </div>

              {items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="flex gap-3.5 rounded-xl border border-[#4A582C]/14 bg-white p-3.5"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#EDF1E3]">
                    <CandleArtwork
                      image={item.image}
                      alt={item.productName}
                      title={item.productName}
                      className="h-full w-full"
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate font-editorial text-lg font-bold text-[#242D14]">
                        {item.productName}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartItemId)}
                        aria-label={`حذف ${item.productName}`}
                        className="rounded p-1 text-[#55613E] hover:text-[#9A4A35]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#55613E]">
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-[#4A582C]/25"
                        style={{ backgroundColor: item.selectedColor.hex }}
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {item.selectedColor.name} · {item.selectedScent}
                      </span>
                    </div>

                    {item.customNote && (
                      <p className="mt-1 truncate text-[11px] text-[#55613E]">
                        یادداشت: «{item.customNote}»
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-2.5">
                      <div className="inline-flex items-center rounded border border-[#4A582C]/18 bg-[#F6F7F1]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.cartItemId, item.quantity - 1)
                          }
                          aria-label="کاهش تعداد"
                          className="inline-flex h-7 w-7 items-center justify-center text-[#242D14] hover:bg-white"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#242D14]">
                          {toPersianNumber(item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.cartItemId, item.quantity + 1)
                          }
                          aria-label="افزایش تعداد"
                          className="inline-flex h-7 w-7 items-center justify-center text-[#242D14] hover:bg-white"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-xs font-bold tabular-nums text-[#242D14]">
                        {formatPrice(
                          item.unitPriceToman * item.quantity,
                          settings.currencyLabel
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Subtotal */}
              <div className="flex items-center justify-between border-t border-[#4A582C]/15 pt-3.5 text-sm">
                <span className="text-[#55613E]">جمع کل تقریبی</span>
                <span className="text-lg font-bold tabular-nums text-[#242D14]">
                  {formatPrice(subtotal, settings.currencyLabel)}
                </span>
              </div>
            </div>
          )}

          {/* Customer Details Form */}
          <form
            onSubmit={handleGenerateOrder}
            className="mt-6 space-y-3.5 border-t border-[#4A582C]/15 pt-5"
            noValidate
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-editorial text-xl font-bold text-[#242D14]">
                مشخصات سفارش‌دهنده
              </h3>
              <span
                dir="ltr"
                className="rounded bg-[#EDF1E3] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#2C3619]"
              >
                ایتا: {toPersianNumber(activeEitaaPhone)}
              </span>
            </div>

            <div>
              <label
                htmlFor="order-customer-name"
                className="block text-xs font-medium text-[#242D14]"
              >
                نام و نام خانوادگی *
              </label>
              <input
                id="order-customer-name"
                type="text"
                maxLength={80}
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="مثلاً سارا محمدی"
                className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-white px-3 text-sm text-[#242D14] placeholder:text-[#55613E]/60 focus:border-[#5E6E3B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="order-contact"
                className="block text-xs font-medium text-[#242D14]"
              >
                شماره تماس / ایتا *
              </label>
              <input
                id="order-contact"
                type="tel"
                dir="ltr"
                maxLength={18}
                required
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="09123456789"
                className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-white px-3 text-left text-sm tabular-nums text-[#242D14] placeholder:text-[#55613E]/60 focus:border-[#5E6E3B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="order-gift-note"
                className="block text-xs font-medium text-[#242D14]"
              >
                توضیحات، آدرس یا یادداشت هدیه (اختیاری)
              </label>
              <textarea
                id="order-gift-note"
                rows={3}
                maxLength={400}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="زمان تحویل مدنظر، متن کارت تبریک یا جزئیات سفارش اختصاصی..."
                className="mt-1 w-full rounded-md border border-[#4A582C]/22 bg-white p-3 text-sm text-[#242D14] placeholder:text-[#55613E]/60 focus:border-[#5E6E3B] focus:outline-none"
              />
            </div>

            {validationError && (
              <p className="text-xs font-medium text-[#9A4A35]" role="alert">
                {validationError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#2C3619] px-5 py-2.5 text-sm font-semibold text-[#F6F7F1] transition-colors hover:bg-[#4A582C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259]"
            >
              تولید متن آماده سفارش
            </button>
          </form>

          {/* Formatted Order Output & Eitaa Dispatch */}
          {generatedOrder && (
            <div className="mt-5 rounded-xl border border-[#4A582C]/30 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#4A582C]">
                  سفارش {generatedOrder.orderRef} آماده ارسال است
                </p>
                <span className="text-[11px] tabular-nums text-[#55613E]">
                  مقصد ایتا: {toPersianNumber(generatedOrder.eitaaPhone)}
                </span>
              </div>

              <pre className="mt-3 max-h-52 overflow-y-auto whitespace-pre-wrap rounded-lg bg-[#F6F7F1] p-3 font-sans text-xs leading-6 text-[#242D14]">
                {generatedOrder.summaryText}
              </pre>

              <div className="mt-3.5 grid grid-cols-1 gap-2">
                <a
                  href={generatedOrder.eitaaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleSendViaEitaa}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#4A582C] px-4 py-2.5 text-xs font-semibold text-[#F6F7F1] whitespace-nowrap transition-colors hover:bg-[#3B4822] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259]"
                >
                  <Send className="h-4 w-4 text-[#DFC280]" aria-hidden="true" />
                  <span>
                    ثبت و ارسال سفارش در ایتا ({toPersianNumber(generatedOrder.eitaaPhone)})
                  </span>
                </a>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#4A582C]/22 bg-white px-3.5 py-2 text-xs font-semibold text-[#242D14] whitespace-nowrap transition-colors hover:bg-[#EDF1E3]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#4A582C]" aria-hidden="true" />
                      <span>متن سفارش کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>کپی متن سفارش</span>
                    </>
                  )}
                </button>
              </div>

              <p className="mt-2.5 text-[11px] leading-5 text-[#55613E]">
                با کلیک روی «ارسال سفارش در ایتا»، پیام‌رسان ایتا باز می‌شود، متن سفارش نیز جهت اطمینان در حافظه کپی شده و سبد خرید به‌صورت خودکار بسته می‌شود.
              </p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
});
