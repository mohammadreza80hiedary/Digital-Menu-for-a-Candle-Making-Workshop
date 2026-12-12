import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  X,
} from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import {
  COLOR_SWATCHES,
  STUDIO_SCENTS,
  formatPrice,
  toPersianNumber,
} from '../data/baharCatalog';
import type { CandleProduct, ColorSwatch } from '../types/candle';
import { sanitizePlainText } from '../utils/sanitize';
import { CandleArtwork } from './CandleArtwork';

interface ProductModalProps {
  product: CandleProduct | null;
  currencyLabel: string;
  onClose: () => void;
  onAddToBag: (payload: {
    product: CandleProduct;
    color: ColorSwatch;
    scent: string;
    customNote: string;
    quantity: number;
  }) => void;
}

export const ProductModal = memo(function ProductModal({
  product,
  currencyLabel,
  onClose,
  onAddToBag,
}: ProductModalProps) {
  const [selectedColorId, setSelectedColorId] = useState<string>('alabaster');
  const [selectedScent, setSelectedScent] = useState<string>('');
  const [customNote, setCustomNote] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (product) {
      setSelectedColorId(product.availableColorIds[0] || COLOR_SWATCHES[0].id);
      setSelectedScent(
        product.scent || product.availableScents[0] || STUDIO_SCENTS[0]
      );
      setCustomNote('');
      setQuantity(1);
      setActiveImageIndex(0);
      setJustAdded(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!product) return null;

  const availableColors = COLOR_SWATCHES.filter((swatch) =>
    product.availableColorIds.includes(swatch.id)
  );
  const colorList = availableColors.length > 0 ? availableColors : COLOR_SWATCHES.slice(0, 4);
  const activeColor =
    colorList.find((swatch) => swatch.id === selectedColorId) || colorList[0];

  const scentOptions = Array.from(
    new Set([
      ...(product.scent ? [product.scent] : []),
      ...(product.availableScents || []),
      ...STUDIO_SCENTS.slice(0, 3),
    ])
  );

  const isOutOfStock = product.availability === 'ناموجود';
  const galleryImages = product.images || [];
  const activeImage = galleryImages[activeImageIndex];

  const handlePrevImage = () => {
    if (galleryImages.length <= 1) return;
    setActiveImageIndex((idx) =>
      idx === 0 ? galleryImages.length - 1 : idx - 1
    );
  };

  const handleNextImage = () => {
    if (galleryImages.length <= 1) return;
    setActiveImageIndex((idx) =>
      idx === galleryImages.length - 1 ? 0 : idx + 1
    );
  };

  const handleAdd = () => {
    if (isOutOfStock) return;
    onAddToBag({
      product,
      color: activeColor,
      scent: sanitizePlainText(selectedScent, 80) || scentOptions[0],
      customNote: sanitizePlainText(customNote, 160),
      quantity: Math.max(1, Math.min(50, Math.round(quantity))),
    });
    setJustAdded(true);
    closeTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      closeTimerRef.current = null;
      onClose();
    }, 520);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1E2610]/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-[#4A582C]/15 bg-[#F6F7F1] shadow-2xl sm:rounded-2xl lg:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پنجره جزئیات"
          className="absolute left-3.5 top-3.5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/92 text-[#242D14] shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-[#C4A259]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Visual Gallery & Specs Column */}
        <div className="persian-boteh-bg overflow-y-auto p-5 sm:p-6 lg:w-5/12 lg:border-l lg:border-[#4A582C]/12">
          <div className="relative overflow-hidden rounded-xl border border-[#4A582C]/15 bg-white">
            <CandleArtwork
              image={activeImage}
              alt={`${product.name}${galleryImages.length > 1 ? ` - نمای ${activeImageIndex + 1}` : ''}`}
              title={product.name}
              subtitle={product.waxType}
              className="aspect-square w-full"
            />

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="تصویر قبلی"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#242D14] shadow-sm hover:bg-white"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="تصویر بعدی"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#242D14] shadow-sm hover:bg-white"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
              {galleryImages.map((imgSrc, idx) => {
                const isSelected = idx === activeImageIndex;
                return (
                  <button
                    key={`${imgSrc.slice(0, 32)}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`نمایش نمای ${toPersianNumber(idx + 1)}`}
                    className={`h-14 w-16 shrink-0 overflow-hidden rounded-lg border transition-all ${
                      isSelected
                        ? 'border-[#2C3619] ring-2 ring-[#C4A259]'
                        : 'border-[#4A582C]/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Real Specifications from bahar-candle.ir */}
          <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[#4A582C]/15 pt-4 text-xs">
            <div>
              <dt className="text-[#55613E]">نوع موم</dt>
              <dd className="mt-0.5 font-medium text-[#242D14]">{product.waxType}</dd>
            </div>
            <div>
              <dt className="text-[#55613E]">نوع فیتیله</dt>
              <dd className="mt-0.5 font-medium text-[#242D14]">{product.wickType}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-[#55613E]">
                <Flame className="h-3.5 w-3.5 text-[#C4A259]" aria-hidden="true" />
                <span>زمان سوخت تقریبی</span>
              </dt>
              <dd className="mt-0.5 font-medium tabular-nums text-[#242D14]">
                {product.burnTimeHours}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-[#55613E]">
                <Ruler className="h-3.5 w-3.5 text-[#C4A259]" aria-hidden="true" />
                <span>وزن / ابعاد</span>
              </dt>
              <dd className="mt-0.5 font-medium text-[#242D14]">{product.dimensions}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[#55613E]">رنگ‌بندی اصلی محصول</dt>
              <dd className="mt-0.5 font-medium text-[#242D14]">{product.colors}</dd>
            </div>
          </dl>
        </div>

        {/* Customization & Order Column */}
        <div className="flex flex-1 flex-col overflow-y-auto bg-white p-5 sm:p-7 lg:w-7/12">
          <div className="pl-10">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#55613E]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  product.availability === 'موجود'
                    ? 'font-semibold text-[#4A582C]'
                    : product.availability === 'قابل سفارش'
                      ? 'font-semibold text-[#9A7A34]'
                      : 'text-[#7A8466]'
                }
              >
                {product.availability}
              </span>
            </div>

            <h2
              id="product-modal-title"
              className="mt-1.5 font-editorial text-3xl font-bold leading-snug text-[#242D14]"
            >
              {product.name}
            </h2>

            <p className="mt-2 text-xl font-bold tabular-nums text-[#242D14]">
              {formatPrice(product.priceToman, currencyLabel)}
            </p>
          </div>

          {product.description && (
            <p className="mt-4 text-sm leading-7 text-[#55613E]">
              {product.description}
            </p>
          )}

          {product.availability === 'قابل سفارش' && (
            <p className="mt-3 rounded-lg border border-[#C4A259]/40 bg-[#F6F7F1] px-3.5 py-2.5 text-xs leading-6 text-[#55613E]">
              این شمع به‌صورت تازه و دست‌ساز پس از ثبت سفارش در کارگاه بهار کندل آماده می‌شود (امکان انتخاب رنگ و رایحه دلخواه).
            </p>
          )}

          {/* Customization Controls */}
          <div className="mt-5 space-y-5 border-t border-[#4A582C]/12 pt-5">
            {/* Color Selector */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#242D14]">انتخاب طیف رنگ دلخواه</span>
                <span className="text-[#55613E]">{activeColor.name}</span>
              </div>
              <div
                className="mt-2.5 flex flex-wrap items-center gap-2.5"
                role="radiogroup"
                aria-label="انتخاب رنگ شمع"
              >
                {colorList.map((swatch) => {
                  const isSelected = swatch.id === activeColor.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={swatch.name}
                      title={swatch.name}
                      onClick={() => setSelectedColorId(swatch.id)}
                      className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259] ${
                        isSelected
                          ? 'scale-105 border-[#2C3619] ring-2 ring-[#C4A259] ring-offset-2'
                          : 'border-[#4A582C]/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {isSelected && (
                        <Check
                          className={`h-4 w-4 ${
                            swatch.id === 'ocean-blue' || swatch.id === 'concrete-grey'
                              ? 'text-white'
                              : 'text-[#242D14]'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preferred Scent Selector */}
            <div>
              <label
                htmlFor="modal-scent-select"
                className="block text-xs font-semibold text-[#242D14]"
              >
                رایحه انتخابی
              </label>
              <select
                id="modal-scent-select"
                value={selectedScent}
                onChange={(e) => setSelectedScent(e.target.value)}
                className="mt-2 h-11 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3.5 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
              >
                {scentOptions.map((scent) => (
                  <option key={scent} value={scent}>
                    {scent}
                  </option>
                ))}
              </select>
            </div>

            {/* Sanitized Per-Item Custom Note */}
            <div>
              <label
                htmlFor="modal-custom-note"
                className="block text-xs font-semibold text-[#242D14]"
              >
                یادداشت سفارشی (اختیاری)
              </label>
              <input
                id="modal-custom-note"
                type="text"
                maxLength={160}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="مثلاً رنگ اختصاصی، بسته‌بندی هدیه یا متن لیبل..."
                className="mt-2 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3.5 text-xs text-[#242D14] placeholder:text-[#55613E]/65 focus:border-[#5E6E3B] focus:bg-white focus:outline-none sm:text-sm"
              />
            </div>

            {/* Quantity & Add CTA */}
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <div className="inline-flex h-11 items-center justify-between rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-1.5 sm:w-32">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="کاهش تعداد"
                  className="inline-flex h-9 w-9 items-center justify-center rounded text-[#242D14] hover:bg-white"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums text-[#242D14]">
                  {toPersianNumber(quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  aria-label="افزایش تعداد"
                  className="inline-flex h-9 w-9 items-center justify-center rounded text-[#242D14] hover:bg-white"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAdd}
                className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259] ${
                  isOutOfStock
                    ? 'cursor-not-allowed bg-[#DCE2CE] text-[#55613E]'
                    : justAdded
                      ? 'bg-[#4A582C] text-[#F6F7F1]'
                      : 'bg-[#2C3619] text-[#F6F7F1] hover:bg-[#4A582C]'
                }`}
              >
                {isOutOfStock ? (
                  <span>در حال حاضر ناموجود است</span>
                ) : justAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>به سبد خرید اضافه شد</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>
                      افزودن به سبد ·{' '}
                      {formatPrice(product.priceToman * quantity, currencyLabel)}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Care Tips */}
          {product.careTips.length > 0 && (
            <div className="mt-6 border-t border-[#4A582C]/12 pt-5">
              <h4 className="text-xs font-semibold text-[#242D14]">
                نکات نگهداری و سوخت تمیز شمع
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-6 text-[#55613E]">
                {product.careTips.map((tip) => (
                  <li key={tip} className="flex gap-2">
                    <span className="text-[#C4A259]" aria-hidden="true">
                      ·
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
