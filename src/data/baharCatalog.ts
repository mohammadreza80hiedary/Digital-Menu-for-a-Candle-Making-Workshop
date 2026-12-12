import type {
  CandleCategory,
  CandleProduct,
  ColorSwatch,
  FilterCategory,
  StudioSettings,
} from '../types/candle';

export const BAHAR_LOGO_URL = '/src/assets/bahar/logo.webp';
export const BAHAR_HERO_IMAGE = '/src/assets/bahar/img_e69d032c0e88468f955a8f858b1b79d9.webp';

export const CATEGORY_FILTERS: FilterCategory[] = [
  'همه محصولات',
  'شمع‌های دکوری و ساحلی',
  'شمع‌های جار و لیوانی',
  'شمع‌های موم عسل طبیعی',
  'شمع‌های قالبی و استوانه‌ای',
  'شمع‌های ظروف خاص و دکوری',
];

export const CANDLE_CATEGORIES: CandleCategory[] = [
  'شمع‌های دکوری و ساحلی',
  'شمع‌های جار و لیوانی',
  'شمع‌های موم عسل طبیعی',
  'شمع‌های قالبی و استوانه‌ای',
  'شمع‌های ظروف خاص و دکوری',
];

export const DEFAULT_EITAA_PHONE = '09163168526';

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  brandName: 'بهار کندل',
  brandSubtitle: 'Bahār — Candle | bahar-candle.ir',
  logoUrl: BAHAR_LOGO_URL,
  studioStatus: 'کاتالوگ رسمی شمع‌های دست‌ساز بهار — پذیرش سفارش فعال است',
  heroHeadline: 'شمع‌های دست‌ساز بهار کندل، الهام‌گرفته از طراوت طبیعت و هنر ایرانی',
  heroTagline:
    'مجموعه واقعی محصولات استودیو شمع‌سازی بهار کندل (bahar-candle.ir)؛ شامل شمع‌های ساحلی و ژله‌ای، جارهای معطر موم سویا، موم عسل طبیعی کندویی، شمع‌های قالبی و باغچه‌های دکوری کاکتوس و گل.',
  websiteUrl: 'https://www.bahar-candle.ir',
  eitaaPhone: DEFAULT_EITAA_PHONE,
  instagramHandle: 'bahar.candle',
  currencyLabel: 'تومان',
};

export function formatPrice(amount: number, currencyLabel = 'تومان'): string {
  const formatted = new Intl.NumberFormat('fa-IR').format(Math.round(amount));
  return `${formatted} ${currencyLabel}`;
}

export function toPersianNumber(value: number | string): string {
  return String(value).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

export function normalizePersianSearchText(input: string): string {
  return input
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .toLowerCase()
    .trim();
}

export const COLOR_SWATCHES: ColorSwatch[] = [
  { id: 'alabaster', name: 'کرم شیری / سفید', hex: '#F4EFE6' },
  { id: 'olive-sage', name: 'سبز زیتونی / کاکتوسی', hex: '#7D8C75' },
  { id: 'ocean-blue', name: 'آبی لاجوردی و فیروزه‌ای', hex: '#4F88A8' },
  { id: 'lilac-soft', name: 'یاسی ملایم', hex: '#B9A6C9' },
  { id: 'honey-gold', name: 'زرد عسلی و لیمویی', hex: '#D8A842' },
  { id: 'blush-pink', name: 'صورتی و قرمز گلی', hex: '#D88D89' },
  { id: 'caramel-amber', name: 'کاراملی و کهربایی', hex: '#C89D6C' },
  { id: 'concrete-grey', name: 'طوسی بتنی و قهوه‌ای', hex: '#8A8178' },
];

export const STUDIO_SCENTS: string[] = [
  'وانیل و چای سبز',
  'اسطوخودوس (لوندر) و وانیل',
  'بابونه و عسل',
  'نسیم دریا و اقیانوس',
  'چوب صندل و نسیم دریا',
  'عطر طبیعی موم عسل',
  'قهوه کارامل و موکا',
  'لیمو و سیب سبز',
  'چمن تازه و آلوئه‌ورا',
  'وانیل شیرین',
  'بدون اسانس (طبیعی)',
];

const JAR_CARE_TIPS = [
  'پیش از هر بار روشن کردن، فتیله را تا حدود ۵ میلی‌متر کوتاه کنید تا شعله‌ای آرام و بدون دود داشته باشید.',
  'در اولین روشن کردن اجازه دهید سطح شمع به‌طور یکنواخت ذوب شود تا دیواره شمع نسوزد.',
  'شمع را روی سطح صاف و مقاوم به حرارت و دور از جریان مستقیم باد قرار دهید.',
];

const DECOR_CARE_TIPS = [
  'شمع‌های دکوراتیو، قالبی و ساحلی را روی سینی یا زیرلیوانی سرامیکی قرار دهید.',
  'برای ماندگاری بیشتر طرح و رنگ، دور از تابش مستقیم آفتاب نگهداری شود.',
  'در هر نوبت روشن کردن، شمع را بیش از ۲ تا ۳ ساعت پیوسته روشن نگذارید.',
];

/**
 * Exact real product catalog fetched from https://www.bahar-candle.ir/api/catalog
 * with all 23 authentic .webp studio photos bundled in /src/assets/bahar/
 */
export const INITIAL_BAHAR_PRODUCTS: CandleProduct[] = [
  {
    id: 'bahar-13',
    name: 'کاکتوس قایقی',
    category: 'شمع‌های ظروف خاص و دکوری',
    priceToman: 650000,
    availability: 'موجود',
    scent: 'چمن تازه و آلوئه‌ورا (قابل تغییر)',
    waxType: 'پارافین ۱ درصد + پارافین ۳ درصد',
    wickType: 'فیتیله نخی',
    dimensions: 'وزن حدود ۴۰۰ گرم',
    colors: 'سبز و قهوه‌ای',
    burnTimeHours: '۳۵ تا ۴۵ ساعت',
    description:
      'شمع دکوری خاص با چیدمان کاکتوس‌های ظریف در ظرف قایقی دست‌ساز؛ انتخابی متفاوت برای میز نشیمن، دفتر کار و هدیه‌های ماندگار.',
    images: [
      '/src/assets/bahar/img_e69d032c0e88468f955a8f858b1b79d9.webp',
      '/src/assets/bahar/img_6085a066420643f4ac758bd7c1a77225.webp',
      '/src/assets/bahar/img_f502496754b9499b97e9f71d33ea0872.webp',
      '/src/assets/bahar/img_31c3e6aa7f0d48d09aafa7a24b9f4dd7.webp',
    ],
    availableColorIds: ['olive-sage', 'concrete-grey', 'alabaster'],
    availableScents: ['چمن تازه و آلوئه‌ورا', 'وانیل و چای سبز', 'بدون اسانس (طبیعی)'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 1,
  },
  {
    id: 'bahar-14',
    name: 'باغچه قایقی',
    category: 'شمع‌های ظروف خاص و دکوری',
    priceToman: 650000,
    availability: 'موجود',
    scent: 'وانیل و گل‌های بهاری (قابل تغییر)',
    waxType: 'پارافین ۱ درصد + پارافین ۳ درصد',
    wickType: 'فیتیله نخی',
    dimensions: 'وزن حدود ۴۰۰ گرم',
    colors: 'قرمز + سفید',
    burnTimeHours: '۳۵ تا ۴۵ ساعت',
    description:
      'باغچه شمعی دست‌ساز در ظرف قایقی با ترکیب رنگی قرمز و سفید؛ گزینه‌ای چشم‌نواز برای هدیه و دیزاین میز.',
    images: [
      '/src/assets/bahar/img_4e54d3a70148470691c9e6648df7cd1e.webp',
      '/src/assets/bahar/img_e76a48c524fb41209100bfb18ecdbd52.webp',
      '/src/assets/bahar/img_a630dad9cf6e41aea69f755260dee8a5.webp',
    ],
    availableColorIds: ['blush-pink', 'alabaster', 'lilac-soft'],
    availableScents: ['وانیل شیرین', 'اسطوخودوس (لوندر) و وانیل', 'بدون اسانس (طبیعی)'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 2,
  },
  {
    id: 'bahar-15',
    name: 'باغچه کاکتوس',
    category: 'شمع‌های ظروف خاص و دکوری',
    priceToman: 450000,
    availability: 'موجود',
    scent: 'چمن تازه و آلوئه‌ورا',
    waxType: 'پارافین ۱ درصد + پارافین ۳ درصد',
    wickType: 'فیتیله نخی',
    dimensions: 'وزن حدود ۳۰۰ گرم',
    colors: 'سبز و سفید',
    burnTimeHours: '۳۰ تا ۳۵ ساعت',
    description:
      'مینی‌باغچه شمعی کاکتوس با رنگ‌بندی سبز و سفید، ساخته‌شده با دقت بالا در کارگاه شمع‌سازی بهار.',
    images: ['/src/assets/bahar/img_0703975dda6a41849da9ce25fddee316.webp'],
    availableColorIds: ['olive-sage', 'alabaster'],
    availableScents: ['چمن تازه و آلوئه‌ورا', 'وانیل و چای سبز', 'بدون اسانس (طبیعی)'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 3,
  },
  {
    id: 'bahar-16',
    name: 'باغچه گل',
    category: 'شمع‌های دکوری و ساحلی',
    priceToman: 350000,
    availability: 'موجود',
    scent: 'بابونه و بهارنارنج',
    waxType: 'پارافین ۱ درصد + پارافین ۳ درصد',
    wickType: 'فیتیله نخی',
    dimensions: 'وزن حدود ۳۰۰ گرم',
    colors: 'سبز و سفید',
    burnTimeHours: '۲۵ تا ۳۵ ساعت',
    description:
      'شمع دکوری طرح باغچه گل با ترکیب رنگ سبز و سفید؛ لطیف، بهاری و مناسب هدیه و میزآرایی.',
    images: ['/src/assets/bahar/img_c28437b122d1454faf09334bc29490a8.webp'],
    availableColorIds: ['olive-sage', 'alabaster', 'blush-pink'],
    availableScents: ['بابونه و عسل', 'وانیل و چای سبز', 'بدون اسانس (طبیعی)'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 4,
  },
  {
    id: 'bahar-3',
    name: 'کاسه بتنی ساحلی',
    category: 'شمع‌های دکوری و ساحلی',
    priceToman: 350000,
    availability: 'موجود',
    scent: 'چوب صندل و نسیم دریا',
    waxType: 'ژل وکس و پارافین',
    wickType: 'فیتیله چوبی',
    dimensions: 'قطر ۱۰ سانتی‌متر',
    colors: 'طوسی بتنی و آبی دریایی',
    burnTimeHours: '۳۰ تا ۴۰ ساعت',
    description:
      'ظرف دست‌ساز بتنی با بافت لوزی برجسته و چیدمان ساحلی دوگانه آب و صدف.',
    images: ['/src/assets/bahar/prod_concrete_beach.webp'],
    availableColorIds: ['concrete-grey', 'ocean-blue', 'alabaster'],
    availableScents: ['چوب صندل و نسیم دریا', 'نسیم دریا و اقیانوس'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 5,
  },
  {
    id: 'bahar-5',
    name: 'جار دو رنگ سبز زیتونی و کرم',
    category: 'شمع‌های جار و لیوانی',
    priceToman: 265000,
    availability: 'موجود',
    scent: 'وانیل و چای سبز',
    waxType: 'موم سویا طبیعی',
    wickType: 'فیتیله چوبی',
    dimensions: 'وزن حدود ۲۰۰ گرم',
    colors: 'سبز زیتونی و کرم شیری',
    burnTimeHours: '۳۵ تا ۴۵ ساعت',
    description:
      'شمع دو لایه داخل شیشه جار، تزیین‌شده با نخ کنفی طبیعی و گل‌های ظریف.',
    images: ['/src/assets/bahar/prod_jar_green_cream.webp'],
    availableColorIds: ['olive-sage', 'alabaster', 'caramel-amber'],
    availableScents: ['وانیل و چای سبز', 'اسطوخودوس (لوندر) و وانیل', 'بابونه و عسل'],
    careTips: JAR_CARE_TIPS,
    sortOrder: 6,
  },
  {
    id: 'bahar-6',
    name: 'جار دو رنگ یاسی و کرم',
    category: 'شمع‌های جار و لیوانی',
    priceToman: 265000,
    availability: 'موجود',
    scent: 'اسطوخودوس (لوندر) و وانیل',
    waxType: 'موم سویا طبیعی',
    wickType: 'فیتیله چوبی',
    dimensions: 'وزن حدود ۲۰۰ گرم',
    colors: 'یاسی ملایم و کرم',
    burnTimeHours: '۳۵ تا ۴۵ ساعت',
    description:
      'رایحه آرامش‌بخش لوندر در شیشه جار با دیزاین دست‌ساز کنف و گل خشک.',
    images: ['/src/assets/bahar/prod_jar_lilac_cream.webp'],
    availableColorIds: ['lilac-soft', 'alabaster'],
    availableScents: ['اسطوخودوس (لوندر) و وانیل', 'وانیل و چای سبز'],
    careTips: JAR_CARE_TIPS,
    sortOrder: 7,
  },
  {
    id: 'bahar-7',
    name: 'شمع لیوانی گل بابونه',
    category: 'شمع‌های جار و لیوانی',
    priceToman: 245000,
    availability: 'موجود',
    scent: 'بابونه و عسل',
    waxType: 'موم سویا و پارافین',
    wickType: 'فیتیله چوبی',
    dimensions: 'وزن حدود ۱۸۰ گرم',
    colors: 'کرم و زرد آفتابی',
    burnTimeHours: '۳۰ تا ۳۸ ساعت',
    description:
      'شمع لیوانی با طرح برجسته گل بابونه روی سطح شمع، تزیین‌شده با کنف و گل خشک.',
    images: ['/src/assets/bahar/prod_jar_daisy.webp'],
    availableColorIds: ['alabaster', 'honey-gold'],
    availableScents: ['بابونه و عسل', 'وانیل شیرین'],
    careTips: JAR_CARE_TIPS,
    sortOrder: 8,
  },
  {
    id: 'bahar-9',
    name: 'شمع موم عسل دست‌پیچ (کندویی)',
    category: 'شمع‌های موم عسل طبیعی',
    priceToman: 110000,
    availability: 'موجود',
    scent: 'عطر طبیعی موم عسل',
    waxType: '۱۰۰٪ موم طبیعی زنبور عسل',
    wickType: 'فیتیله نخی کتان',
    dimensions: 'ارتفاع ۲۰ سانتی‌متر',
    colors: 'کرم طبیعی و زرد عسلی',
    burnTimeHours: '۱۴ تا ۱۸ ساعت',
    description:
      'پیچیده‌شده با دست از ورق موم عسل خالص با بافت شانه‌عسلی، تزیین‌شده با کنف و گل خشک.',
    images: ['/src/assets/bahar/prod_beeswax_rolled.webp'],
    availableColorIds: ['honey-gold', 'alabaster'],
    availableScents: ['عطر طبیعی موم عسل', 'بدون اسانس (طبیعی)'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 9,
  },
  {
    id: 'bahar-17',
    name: 'استوانه‌ای با قالب خشک',
    category: 'شمع‌های قالبی و استوانه‌ای',
    priceToman: 175000,
    availability: 'موجود',
    scent: 'وانیل ملایم (قابل تغییر)',
    waxType: 'پارافین ۳ درصد',
    wickType: 'فیتیله نخی',
    dimensions: 'وزن ۱۷۵ گرم',
    colors: 'صورتی + (قابل سفارش در رنگ دلخواه)',
    burnTimeHours: '۲۰ تا ۲۵ ساعت',
    description:
      'شمع استوانه‌ای بافت‌دار با رنگ صورتی لطیف و قابلیت سفارش در طیف رنگ دلخواه شما.',
    images: ['/src/assets/bahar/img_b9bed575940d42b8b902206b2cd155ac.webp'],
    availableColorIds: ['blush-pink', 'alabaster', 'lilac-soft', 'olive-sage'],
    availableScents: ['وانیل شیرین', 'اسطوخودوس (لوندر) و وانیل', 'بدون اسانس (طبیعی)'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 10,
  },
  {
    id: 'bahar-10',
    name: 'شمع قالبی خرس بافتنی',
    category: 'شمع‌های قالبی و استوانه‌ای',
    priceToman: 50000,
    availability: 'موجود',
    scent: 'وانیل شیرین',
    waxType: 'پارافین مرغوب و موم سویا',
    wickType: 'فیتیله نخی',
    dimensions: 'ارتفاع حدود ۳ سانتی‌متر',
    colors: 'زرد لیمویی (قابل سفارش در رنگ دلخواه)',
    burnTimeHours: '۴ تا ۶ ساعت',
    description:
      'شمع فانتزی و دکوری با بافت ظریف شبیه عروسک بافتنی، انتخابی دوست‌داشتنی برای هدیه و گیفت.',
    images: ['/src/assets/bahar/prod_bear_knit.webp'],
    availableColorIds: ['honey-gold', 'blush-pink', 'alabaster', 'caramel-amber'],
    availableScents: ['وانیل شیرین', 'بابونه و عسل', 'بدون اسانس (طبیعی)'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 11,
  },
  {
    id: 'bahar-1',
    name: 'سینی ستاره دریایی ژله‌ای',
    category: 'شمع‌های دکوری و ساحلی',
    priceToman: 360000,
    availability: 'قابل سفارش',
    scent: 'نسیم دریا و اقیانوس',
    waxType: 'ژل وکس شفاف',
    wickType: 'فیتیله چوبی',
    dimensions: 'قطر تقریبی ۱۴ سانتی‌متر',
    colors: 'آبی لاجوردی، ظرف سفید',
    burnTimeHours: '۳۰ تا ۴۰ ساعت',
    description:
      'شمع دست‌ساز با تزیین ستاره دریایی طبیعی و سنگ‌ریزه‌های ساحلی درون ظرف سرامیکی سفید.',
    images: ['/src/assets/bahar/prod_starfish_tray.webp'],
    availableColorIds: ['ocean-blue', 'alabaster'],
    availableScents: ['نسیم دریا و اقیانوس', 'چوب صندل و نسیم دریا'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 12,
  },
  {
    id: 'bahar-2',
    name: 'سینی ساحلی طرح موج و صدف',
    category: 'شمع‌های دکوری و ساحلی',
    priceToman: 500000,
    availability: 'قابل سفارش',
    scent: 'اقیانوس خنک',
    waxType: 'ژل وکس شفاف',
    wickType: 'فیتیله چوبی',
    dimensions: '۱۵ × ۱۲ سانتی‌متر',
    colors: 'آبی فیروزه‌ای و سفید',
    burnTimeHours: '۳۵ تا ۴۵ ساعت',
    description:
      'طراحی الهام‌گرفته از ساحل و امواج دریا با شن، صدف طبیعی و ستاره دریایی در ظرف فرم‌دار سفید.',
    images: ['/src/assets/bahar/prod_beach_wave_tray.webp'],
    availableColorIds: ['ocean-blue', 'alabaster'],
    availableScents: ['نسیم دریا و اقیانوس', 'چوب صندل و نسیم دریا'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 13,
  },
  {
    id: 'bahar-11',
    name: 'شمع استوانه‌ای شیاردار دو رنگ',
    category: 'شمع‌های قالبی و استوانه‌ای',
    priceToman: 200000,
    availability: 'قابل سفارش',
    scent: 'لیمو و سیب سبز',
    waxType: 'موم سویا و پارافین',
    wickType: 'فیتیله نخی',
    dimensions: 'قطر ۷ × ارتفاع ۸ سانتی‌متر',
    colors: 'زرد و سبز بهاری',
    burnTimeHours: '۲۰ تا ۲۸ ساعت',
    description:
      'شمع مدرن ستونی با بافت شیاردار و ترکیب رنگ شاد و بهاری.',
    images: ['/src/assets/bahar/prod_ribbed_two_tone.webp'],
    availableColorIds: ['honey-gold', 'olive-sage', 'alabaster', 'caramel-amber'],
    availableScents: ['لیمو و سیب سبز', 'وانیل و چای سبز', 'بدون اسانس (طبیعی)'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 14,
  },
  {
    id: 'bahar-12',
    name: 'شمع دکوری کاکتوس و ساکولنت',
    category: 'شمع‌های ظروف خاص و دکوری',
    priceToman: 290000,
    availability: 'قابل سفارش',
    scent: 'چمن تازه و آلوئه‌ورا',
    waxType: 'موم سویا و پارافین',
    wickType: 'فیتیله چوبی',
    dimensions: 'ظرف بیضی حدود ۱۴ سانتی‌متر',
    colors: 'سبز کاکتوسی و ظرف سفید مات',
    burnTimeHours: '۲۵ تا ۳۲ ساعت',
    description:
      'مینی‌باغچه دست‌ساز با مجسمه شمعی کاکتوس و ساکولنت و بافت شن تزئینی در ظرف سفید مینیمال.',
    images: ['/src/assets/bahar/prod_cactus_oval.webp'],
    availableColorIds: ['olive-sage', 'alabaster'],
    availableScents: ['چمن تازه و آلوئه‌ورا', 'وانیل و چای سبز'],
    careTips: DECOR_CARE_TIPS,
    sortOrder: 15,
  },
  {
    id: 'bahar-4',
    name: 'شمع لیوانی ژله‌ای اقیانوسی',
    category: 'شمع‌های دکوری و ساحلی',
    priceToman: 300000,
    availability: 'ناموجود',
    scent: 'نسیم اقیانوس',
    waxType: 'ژل وکس شفاف',
    wickType: 'فیتیله چوبی',
    dimensions: 'ارتفاع ۷ سانتی‌متر',
    colors: 'آبی شفاف با صدف و گل خشک',
    burnTimeHours: '۲۵ تا ۳۰ ساعت',
    description:
      'شمع‌های لیوانی شفاف با حس‌وحال اعماق دریا، تزیین‌شده با سنگ‌ریزه، صدف و گیاهان خشک.',
    images: ['/src/assets/bahar/prod_ocean_gel_cups.webp'],
    availableColorIds: ['ocean-blue', 'alabaster'],
    availableScents: ['نسیم دریا و اقیانوس'],
    careTips: JAR_CARE_TIPS,
    sortOrder: 16,
  },
  {
    id: 'bahar-8',
    name: 'جار کهربایی طرح کافه',
    category: 'شمع‌های جار و لیوانی',
    priceToman: 280000,
    availability: 'ناموجود',
    scent: 'قهوه کارامل و موکا',
    waxType: 'موم سویا طبیعی',
    wickType: 'فیتیله نخی بدون دود',
    dimensions: 'وزن حدود ۲۲۰ گرم',
    colors: 'شیشه کهربایی با درب مشکی',
    burnTimeHours: '۴۰ تا ۴۵ ساعت',
    description:
      'شمع معطر با رایحه گرم قهوه در شیشه دارویی کهربایی درب‌دار، مناسب میز کار و هدیه.',
    images: ['/src/assets/bahar/prod_jar_amber_coffee.webp'],
    availableColorIds: ['caramel-amber', 'concrete-grey'],
    availableScents: ['قهوه کارامل و موکا', 'وانیل شیرین'],
    careTips: JAR_CARE_TIPS,
    sortOrder: 17,
  },
];
