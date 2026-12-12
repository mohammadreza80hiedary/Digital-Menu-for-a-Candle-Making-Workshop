import { ArrowUpLeft } from 'lucide-react';
import { memo } from 'react';
import { formatPrice, toPersianNumber } from '../data/baharCatalog';
import type { AvailabilityStatus, CandleProduct } from '../types/candle';
import { CandleArtwork } from './CandleArtwork';

interface ProductCardProps {
  product: CandleProduct;
  currencyLabel: string;
  onSelect: (product: CandleProduct) => void;
}

function getAvailabilityClass(status: AvailabilityStatus): string {
  switch (status) {
    case 'موجود':
      return 'text-[#4A582C] font-semibold';
    case 'قابل سفارش':
      return 'text-[#9A7A34] font-semibold';
    case 'ناموجود':
      return 'text-[#7A8466] line-through';
  }
}

export const ProductCard = memo(function ProductCard({
  product,
  currencyLabel,
  onSelect,
}: ProductCardProps) {
  const isOutOfStock = product.availability === 'ناموجود';
  const primaryImage = product.images[0];
  const hasMultipleAngles = product.images.length > 1;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#4A582C]/14 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4A582C]/28 hover:shadow-[0_14px_34px_rgba(44,54,25,0.09)]">
      {/* Real Product Photo */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        aria-label={`مشاهده جزئیات و سفارش ${product.name}`}
        className="relative block w-full text-right focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C4A259]"
      >
        <CandleArtwork
          image={primaryImage}
          alt={product.name}
          title={product.name}
          subtitle={product.waxType}
          enableHoverZoom
          className="aspect-[4/3] w-full"
        />
        {hasMultipleAngles && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded bg-[#2C3619]/82 px-2 py-0.5 text-[11px] font-medium text-[#F6F7F1] backdrop-blur-xs">
            {toPersianNumber(product.images.length)} نما
          </span>
        )}
      </button>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#55613E]">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className={getAvailabilityClass(product.availability)}>
            {product.availability}
          </span>
        </div>

        <h3 className="mt-2 font-editorial text-2xl font-bold leading-snug text-[#242D14]">
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="text-right transition-colors hover:text-[#4A582C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259]"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-7 text-[#55613E]">
          {product.description || `${product.waxType} · ${product.dimensions}`}
        </p>

        <p className="mt-3 truncate text-xs text-[#55613E]">
          {product.scent ? (
            <>
              رایحه: <span className="text-[#242D14]/90">{product.scent}</span>
            </>
          ) : (
            <>
              رنگ‌بندی: <span className="text-[#242D14]/90">{product.colors}</span>
            </>
          )}
        </p>

        {/* Baseline Price & Action */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#4A582C]/12 pt-4">
          <div>
            <span className="block text-base font-bold tabular-nums text-[#242D14]">
              {formatPrice(product.priceToman, currencyLabel)}
            </span>
            <span className="text-[11px] text-[#55613E]">
              {product.dimensions}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(product)}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259] ${
              isOutOfStock
                ? 'border border-[#4A582C]/20 bg-[#F6F7F1] text-[#55613E] hover:bg-[#EDF1E3]'
                : 'bg-[#2C3619] text-[#F6F7F1] hover:bg-[#4A582C]'
            }`}
          >
            <span>{isOutOfStock ? 'مشاهده جزئیات' : 'سفارشی‌سازی و خرید'}</span>
            <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
});
