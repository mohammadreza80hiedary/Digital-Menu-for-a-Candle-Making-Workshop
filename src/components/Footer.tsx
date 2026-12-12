import { memo } from 'react';
import { toPersianNumber } from '../data/baharCatalog';
import type { StudioSettings } from '../types/candle';
import { buildEitaaOrderUrl, resolveEitaaPhone } from '../utils/orderFormat';
import { sanitizeHttpUrl, sanitizeImageUrl } from '../utils/sanitize';
import { PersianBotehDivider } from './PersianOrnaments';

interface FooterProps {
  settings: StudioSettings;
  onOpenBag: () => void;
}

export const Footer = memo(function Footer({
  settings,
  onOpenBag,
}: FooterProps) {
  const safeLogoUrl = sanitizeImageUrl(settings.logoUrl);
  const safeWebsiteUrl = sanitizeHttpUrl(settings.websiteUrl);
  const eitaaPhone = resolveEitaaPhone(settings.eitaaPhone);
  const eitaaDirectUrl = buildEitaaOrderUrl(eitaaPhone);

  return (
    <footer
      id="studio-footer"
      className="persian-boteh-bg border-t border-[#4A582C]/15 py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-3">
              {safeLogoUrl && (
                <img
                  src={safeLogoUrl}
                  alt={settings.brandName}
                  width={40}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border border-[#C4A259]/50 object-cover"
                />
              )}
              <div>
                <p className="font-editorial text-2xl font-bold text-[#242D14]">
                  {settings.brandName}
                </p>
                <p className="text-xs font-medium text-[#4A582C]">
                  {settings.brandSubtitle}
                </p>
              </div>
            </div>
            <p className="mt-3 max-w-md text-xs leading-6 text-[#55613E]">
              کاتالوگ رسمی شمع‌های دست‌ساز بهار کندل شامل شمع‌های ساحلی و ژله‌ای، جارهای معطر موم سویا، موم عسل کندویی و باغچه‌های دکوری کاکتوس و گل.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#55613E]">
              <a
                href={eitaaDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#2C3619] underline-offset-4 hover:underline"
              >
                ثبت سفارش در ایتا: {toPersianNumber(eitaaPhone)}
              </a>
              {safeWebsiteUrl && (
                <a
                  href={safeWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="font-medium text-[#242D14] underline-offset-4 hover:underline"
                >
                  bahar-candle.ir
                </a>
              )}
              {settings.instagramHandle && (
                <span dir="ltr" className="text-[#55613E]">
                  @{settings.instagramHandle.replace(/^@/, '')}
                </span>
              )}
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#242D14]">دسترسی سریع</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#55613E]">
              <li>
                <a href="#collection" className="hover:text-[#242D14]">
                  محصولات بهار کندل
                </a>
              </li>
              <li>
                <a href="#scent-guide" className="hover:text-[#242D14]">
                  راهنمای رایحه‌ها
                </a>
              </li>
              <li>
                <a href="#custom-orders" className="hover:text-[#242D14]">
                  سفارش اختصاصی و گیفت
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="hover:text-[#242D14]"
                >
                  مشاهده سبد خرید
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#242D14]">نکته نگهداری شمع</h3>
            <p className="mt-3 text-xs leading-6 text-[#55613E]">
              پیش از هر بار روشن کردن، فتیله را تا ۵ میلی‌متر کوتاه کنید و شمع‌های دکوراتیو و ساحلی را روی سینی مقاوم به حرارت قرار دهید.
            </p>
          </div>
        </div>

        <div className="mt-8">
          <PersianBotehDivider />
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-2 text-xs text-[#55613E] sm:flex-row sm:items-center">
          <p>
            تمامی حقوق برای {settings.brandName} ({settings.brandSubtitle}) محفوظ است.
          </p>
          <p className="text-[#55613E]/80">ساخته‌شده با عشق و موم‌های منتخب کارگاه بهار</p>
        </div>
      </div>
    </footer>
  );
});
