import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { toPersianNumber } from '../data/baharCatalog';

interface HeaderProps {
  brandName: string;
  bagCount: number;
  onOpenBag: () => void;
  onJumpToCustom: () => void;
}

export function Header({
  brandName,
  bagCount,
  onOpenBag,
  onJumpToCustom,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#4A582C]/14 bg-[#F6F7F1]/86 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-editorial text-2xl font-bold tracking-tight text-[#2C3619] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 sm:text-[1.7rem]"
        >
          {brandName}
        </a>

        {/* Zone 2: 4 Clean Single-Line Customer Navigation Links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#55613E]"
        >
          <a
            href="#collection"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#2C3619] underline-offset-8 hover:underline"
          >
            محصولات
          </a>
          <a
            href="#scent-guide"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#2C3619] underline-offset-8 hover:underline"
          >
            راهنمای رایحه‌ها
          </a>
          <button
            type="button"
            onClick={onJumpToCustom}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#2C3619] underline-offset-8 hover:underline"
          >
            سفارش اختصاصی
          </button>
          <a
            href="#studio-footer"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#2C3619] underline-offset-8 hover:underline"
          >
            تماس و نگهداری
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`باز کردن سبد خرید (${toPersianNumber(bagCount)} قلم)`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#2C3619] px-4 py-2 text-sm font-medium text-[#F6F7F1] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#3B4822] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259]"
          >
            <ShoppingBag className="h-4 w-4 text-[#DFC280]" aria-hidden="true" />
            <span>سبد خرید</span>
            <span className="tabular-nums text-[#DFC280]">
              ({toPersianNumber(bagCount)})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#2C3619] hover:bg-[#4A582C]/10 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="منوی موبایل"
          className="border-t border-[#4A582C]/12 bg-[#F6F7F1]/96 px-4 py-3 backdrop-blur-md md:hidden"
        >
          <div className="flex flex-col gap-1 text-sm font-medium text-[#2C3619]">
            <a
              href="#collection"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2.5 hover:bg-[#EDF1E3]"
            >
              محصولات
            </a>
            <a
              href="#scent-guide"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2.5 hover:bg-[#EDF1E3]"
            >
              راهنمای رایحه‌ها
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onJumpToCustom();
              }}
              className="rounded-md px-3 py-2.5 text-right hover:bg-[#EDF1E3]"
            >
              سفارش اختصاصی
            </button>
            <a
              href="#studio-footer"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2.5 hover:bg-[#EDF1E3]"
            >
              تماس و نگهداری
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
