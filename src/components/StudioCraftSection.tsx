import { memo } from 'react';
import { PersianBotehDivider, PersianCornerOrnament } from './PersianOrnaments';

interface StudioCraftSectionProps {
  brandSubtitle: string;
  onOpenCustomOrder: () => void;
}

const SCENT_FAMILIES = [
  {
    index: '۰۱.',
    name: 'گرم و چوبی',
    notes: 'وانیل ماداگاسکار، چوب صندل، زعفران، عود دودی و کهربای طلایی',
    mood: 'انتخابی دنج و عمیق برای شب‌های آرام، فضاهای مطالعه و پاییز و زمستان.',
  },
  {
    index: '۰۲.',
    name: 'گلی و بهاری',
    notes: 'گل محمدی، پیونی تازه، چای سفید و شکوفه گلابی',
    mood: 'رایحه‌هایی سبک، لطیف و روشن که فضا را بدون سنگینی معطر می‌کنند.',
  },
  {
    index: '۰۳.',
    name: 'طبیعی و جنگلی',
    notes: 'برگ انجیر، چوب سدر اطلس، موم عسل طبیعی و اکالیپتوس تازه',
    mood: 'حس طراوت و پاکیزگی همراه با موم‌های طبیعی سویا و موم عسل خام.',
  },
];

export const StudioCraftSection = memo(function StudioCraftSection({
  brandSubtitle,
  onOpenCustomOrder,
}: StudioCraftSectionProps) {
  return (
    <section
      id="scent-guide"
      className="persian-girih-bg border-t border-[#4A582C]/15 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <PersianBotehDivider label="کتابخانه رایحه‌های بهار کندل" />
        </div>

        <div className="max-w-2xl">
          <h2 className="font-editorial text-balance text-3xl font-bold text-[#242D14] sm:text-4xl">
            راهنمای انتخاب رایحه و موم‌های گیاهی
          </h2>
          <p className="mt-3 text-sm leading-8 text-[#55613E] sm:text-base">
            تمامی اسانس‌های ما بدون فتالات و مناسب فضای داخلی انتخاب می‌شوند. در صفحه هر شمع می‌توانید رنگ و رایحه دلخواه خود را با توجه به سلیقه یا مناسبت انتخاب کنید.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#4A582C]/14 pt-8 md:grid-cols-3">
          {SCENT_FAMILIES.map((family) => (
            <div
              key={family.name}
              className="space-y-2.5 rounded-xl border border-[#4A582C]/12 bg-white/88 p-5 backdrop-blur-[2px]"
            >
              <h3 className="font-editorial text-2xl font-bold text-[#242D14]">
                <span className="ml-1.5 text-[#C4A259]">{family.index}</span>
                {family.name}
              </h3>
              <p className="text-xs font-medium leading-6 text-[#4A582C]">
                {family.notes}
              </p>
              <p className="text-sm leading-7 text-[#55613E]">{family.mood}</p>
            </div>
          ))}
        </div>

        {/* Deep Olive Boteh Jegheh Custom Orders Band */}
        <div
          id="custom-orders"
          className="persian-olive-dark-bg relative mt-14 grid grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl border border-[#C4A259]/30 p-6 shadow-[0_20px_50px_rgba(30,38,16,0.18)] sm:p-10 lg:grid-cols-12"
        >
          <PersianCornerOrnament className="absolute right-2 top-2 h-14 w-14 text-[#DFC280]" />
          <PersianCornerOrnament className="absolute bottom-2 left-2 h-14 w-14 rotate-180 text-[#DFC280]" />

          <div className="relative lg:col-span-8">
            <p className="text-xs font-medium text-[#DFC280]">
              سفارش‌های اختصاصی · {brandSubtitle}
            </p>
            <h3 className="mt-2 font-editorial text-balance text-3xl font-bold leading-snug text-[#F6F7F1]">
              سفارش گیفت مراسم، پک‌های سازمانی یا رنگ‌بندی اختصاصی دارید؟
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-8 text-[#DCE2CE]">
              امکان تولید دسته‌های سفارشی از ۱۰ تا ۲۵۰ عدد با رنگ، رایحه، بسته‌بندی و لیبل اختصاصی نام یا تاریخ مراسم شما وجود دارد. کافی است شمع‌های مورد نظر را به سبد اضافه کنید یا مستقیم درخواست اختصاصی ثبت نمایید.
            </p>
          </div>
          <div className="relative flex flex-col gap-2.5 lg:col-span-4 lg:items-end">
            <button
              type="button"
              onClick={onOpenCustomOrder}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#DFC280] px-6 py-2.5 text-sm font-semibold text-[#1E2610] whitespace-nowrap transition-colors hover:bg-[#EAD49E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F7F1] lg:w-auto"
            >
              ثبت درخواست سفارش اختصاصی
            </button>
            <span className="text-xs text-[#DCE2CE]/85">
              زمان آماده‌سازی سفارش‌های اختصاصی: ۳ تا ۵ روز کاری
            </span>
          </div>
        </div>
      </div>
    </section>
  );
});
