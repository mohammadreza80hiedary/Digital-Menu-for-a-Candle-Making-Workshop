import { Search, X } from 'lucide-react';
import { CATEGORY_FILTERS, toPersianNumber } from '../data/baharCatalog';
import type { FilterCategory } from '../types/candle';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeCategory: FilterCategory;
  onCategoryChange: (category: FilterCategory) => void;
  availableOnly: boolean;
  onToggleAvailableOnly: () => void;
  resultCount: number;
}

export function FilterBar({
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  availableOnly,
  onToggleAvailableOnly,
  resultCount,
}: FilterBarProps) {
  return (
    <div
      id="collection"
      className="sticky top-16 z-30 border-b border-[#4A582C]/14 bg-[#F6F7F1]/92 backdrop-blur-md"
    >
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          {/* Category Tabs */}
          <div
            role="tablist"
            aria-label="دسته‌بندی محصولات بهار کندل"
            className="flex items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {CATEGORY_FILTERS.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onCategoryChange(category)}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259] ${
                    isActive
                      ? 'bg-[#2C3619] text-[#F6F7F1]'
                      : 'text-[#55613E] hover:bg-[#EDF1E3] hover:text-[#242D14]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Live Search + Available Only Toggle + Result Count */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:w-60 sm:flex-none">
              <Search
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55613E]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="جستجو در نام، رایحه یا موم..."
                aria-label="جستجو در محصولات بهار کندل"
                className="h-9 w-full rounded-md border border-[#4A582C]/18 bg-white pr-9 pl-8 text-xs text-[#242D14] placeholder:text-[#55613E]/75 focus:border-[#5E6E3B] focus:outline-none sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="پاک کردن جستجو"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#55613E] hover:text-[#242D14]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleAvailableOnly}
              aria-pressed={availableOnly}
              className={`h-9 rounded-md border px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                availableOnly
                  ? 'border-[#4A582C] bg-[#4A582C] text-[#F6F7F1]'
                  : 'border-[#4A582C]/20 bg-white text-[#55613E] hover:bg-[#EDF1E3] hover:text-[#242D14]'
              }`}
            >
              فقط موجودها
            </button>

            <span className="hidden text-xs tabular-nums text-[#55613E] xl:inline whitespace-nowrap">
              {toPersianNumber(resultCount)} محصول
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
