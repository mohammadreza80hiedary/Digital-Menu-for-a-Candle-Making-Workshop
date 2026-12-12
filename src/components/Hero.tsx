import { ArrowDownLeft } from 'lucide-react';
import { memo } from 'react';
import { BAHAR_HERO_IMAGE, toPersianNumber } from '../data/baharCatalog';
import type { StudioSettings } from '../types/candle';
import { sanitizeImageUrl } from '../utils/sanitize';
import { CandleArtwork } from './CandleArtwork';
import { PersianBotehDivider, PersianCornerOrnament } from './PersianOrnaments';

interface HeroProps {
  settings: StudioSettings;
  productCount: number;
  onBrowseCollection: () => void;
  onRequestCustomOrder: () => void;
}

export const Hero = memo(function Hero({
  settings,
  productCount,
  onBrowseCollection,
  onRequestCustomOrder,
}: HeroProps) {
  const safeLogoUrl = sanitizeImageUrl(settings.logoUrl);
  return (
    <section
      id="top"
      className="persian-boteh-bg relative overflow-hidden border-b border-[#4A582C]/14 py-10 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Intro Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            {/* Real Bahar Logo & Unboxed Kicker */}
            <div className="mb-5 flex items-center gap-3.5">
              {safeLogoUrl && (
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#4A582C]/30 bg-white p-0.5 shadow-xs">
                  <img
                    src={safeLogoUrl}
                    alt={settings.brandName}
                    width={56}
                    height={56}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#2C3619]">
                  {settings.brandSubtitle}
                </p>
                <p className="mt-0.5 text-xs text-[#5E6E3B]">
                  {settings.studioStatus}
                </p>
              </div>
            </div>

            <h1 className="font-editorial text-balance text-4xl font-bold leading-[1.32] text-[#242D14] sm:text-5xl lg:text-[3.2rem]">
              {settings.heroHeadline}
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-8 text-[#55613E] sm:text-base">
              {settings.heroTagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onBrowseCollection}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#4A582C] px-6 py-2.5 text-sm font-semibold text-[#F6F7F1] whitespace-nowrap transition-colors duration-200 hover:bg-[#3B4822] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259]"
              >
                <span>مشاهده محصولات ({toPersianNumber(productCount)})</span>
                <ArrowDownLeft className="h-4 w-4 text-[#DFC280]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onRequestCustomOrder}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#4A582C]/28 bg-white/90 px-5 py-2.5 text-sm font-medium text-[#2C3619] whitespace-nowrap transition-colors duration-200 hover:border-[#4A582C]/55 hover:bg-[#EDF1E3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259]"
              >
                ثبت سفارش اختصاصی
              </button>
            </div>

            <div className="mt-8 max-w-md">
              <PersianBotehDivider label="هنر دست‌ساز ایرانی" />
            </div>

            {/* Quiet Craft Highlights Strip */}
            <dl className="mt-5 grid grid-cols-3 gap-4 pt-1">
              <div>
                <dt className="text-xs text-[#5E6E3B]">موم‌های منتخب</dt>
                <dd className="mt-1 text-sm font-semibold text-[#242D14]">
                  سویا، موم عسل و ژل وکس
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5E6E3B]">رایحه ماندگار</dt>
                <dd className="mt-1 text-sm font-semibold text-[#242D14]">
                  فیتیله چوبی و نخی
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5E6E3B]">هدیه و گیفت</dt>
                <dd className="mt-1 text-sm font-semibold text-[#242D14]">
                  بسته‌بندی اختصاصی
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Authentic Bahar Candle Studio Photo with Persian Corner Motifs */}
          <div className="lg:col-span-6">
            <div className="relative h-full overflow-hidden rounded-2xl border border-[#4A582C]/16 bg-white p-2.5 shadow-[0_14px_40px_rgba(44,54,25,0.09)]">
              <PersianCornerOrnament className="absolute right-2 top-2 z-10 h-12 w-12 text-[#4A582C]" />
              <PersianCornerOrnament className="absolute bottom-2 left-2 z-10 h-12 w-12 rotate-180 text-[#C4A259]" />
              <CandleArtwork
                image={BAHAR_HERO_IMAGE}
                alt="شمع دست‌ساز کاکتوس قایقی از مجموعه واقعی بهار کندل"
                title={settings.brandName}
                subtitle="bahar-candle.ir"
                priority
                className="aspect-[4/3] w-full rounded-xl lg:aspect-auto lg:h-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
