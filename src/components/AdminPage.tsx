import {
  ArrowRight,
  Check,
  Download,
  ImagePlus,
  KeyRound,
  Link2,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  CANDLE_CATEGORIES,
  COLOR_SWATCHES,
  DEFAULT_EITAA_PHONE,
  STUDIO_SCENTS,
  formatPrice,
  normalizePersianSearchText,
  toPersianNumber,
} from '../data/baharCatalog';
import { catalogApi, createBackupPayload } from '../services/api';
import type {
  AuthSessionState,
  AvailabilityStatus,
  CandleCategory,
  CandleProduct,
  StudioSettings,
} from '../types/candle';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import { toEitaaInternationalPhone } from '../utils/orderFormat';
import {
  parsePositivePrice,
  sanitizeImageUrl,
  sanitizeIranMobileNumber,
  sanitizeMultilineText,
  sanitizePlainText,
} from '../utils/sanitize';
import { CandleArtwork } from './CandleArtwork';
import { PersianBotehDivider } from './PersianOrnaments';

interface AdminPageProps {
  products: CandleProduct[];
  settings: StudioSettings;
  onBackToStore: () => void;
  onProductsChange: (next: CandleProduct[]) => void;
  onSettingsChange: (next: StudioSettings) => void;
}

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'موجود',
  'قابل سفارش',
  'ناموجود',
];

type AdminTab = 'inventory' | 'editor' | 'settings';

interface ProductFormState {
  id: string | null;
  name: string;
  category: CandleCategory;
  priceToman: string;
  availability: AvailabilityStatus;
  scent: string;
  waxType: string;
  wickType: string;
  dimensions: string;
  colors: string;
  burnTimeHours: string;
  description: string;
  images: string[];
}

function createEmptyForm(): ProductFormState {
  return {
    id: null,
    name: '',
    category: 'شمع‌های جار و لیوانی',
    priceToman: '280000',
    availability: 'موجود',
    scent: 'وانیل و چای سبز',
    waxType: 'موم سویا طبیعی',
    wickType: 'فیتیله چوبی',
    dimensions: 'وزن حدود ۲۰۰ گرم',
    colors: 'کرم شیری (قابل سفارش در رنگ دلخواه)',
    burnTimeHours: '۳۵ تا ۴۵ ساعت',
    description: '',
    images: [],
  };
}

function productToForm(product: CandleProduct): ProductFormState {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    priceToman: String(product.priceToman),
    availability: product.availability,
    scent: product.scent,
    waxType: product.waxType,
    wickType: product.wickType,
    dimensions: product.dimensions,
    colors: product.colors,
    burnTimeHours: product.burnTimeHours,
    description: product.description,
    images: [...(product.images || [])],
  };
}

export function AdminPage({
  products,
  settings,
  onBackToStore,
  onProductsChange,
  onSettingsChange,
}: AdminPageProps) {
  const [session, setSession] = useState<AuthSessionState>({
    authenticated: false,
    configured: true,
    authSource: 'env',
    backendConnected: true,
  });
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('inventory');
  const [adminSearch, setAdminSearch] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const [formState, setFormState] = useState<ProductFormState>(() =>
    createEmptyForm()
  );
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [draftSettings, setDraftSettings] = useState<StudioSettings>(settings);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    let active = true;
    setCheckingAuth(true);
    setAuthError('');
    catalogApi.checkAuthSession().then((state) => {
      if (!active) return;
      setSession(state);
      setCheckingAuth(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const inventoryStats = useMemo(() => {
    let available = 0;
    let orderable = 0;
    let unavailable = 0;
    for (const p of products) {
      if (p.availability === 'موجود') available += 1;
      else if (p.availability === 'قابل سفارش') orderable += 1;
      else unavailable += 1;
    }
    return { total: products.length, available, orderable, unavailable };
  }, [products]);

  const filteredAdminProducts = useMemo(() => {
    const q = normalizePersianSearchText(adminSearch);
    if (!q) return products;
    return products.filter((p) =>
      normalizePersianSearchText(
        [p.name, p.category, p.scent, p.availability, p.waxType].join(' ')
      ).includes(q)
    );
  }, [products, adminSearch]);

  const flashNotice = (msg: string) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setErrorMessage('');
    setStatusMessage(msg);
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusMessage('');
      noticeTimerRef.current = null;
    }, 3600);
  };

  const flashError = (msg: string) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setStatusMessage('');
    setErrorMessage(msg);
    noticeTimerRef.current = window.setTimeout(() => {
      setErrorMessage('');
      noticeTimerRef.current = null;
    }, 4500);
  };

  const handleFirstRunSetup = async (e: FormEvent) => {
    e.preventDefault();
    const cleanPass = passwordInput.trim();
    if (cleanPass.length < 6) {
      setAuthError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }
    if (cleanPass !== confirmPasswordInput.trim()) {
      setAuthError('رمز عبور و تکرار آن یکسان نیستند.');
      return;
    }

    setSubmittingAuth(true);
    setAuthError('');
    try {
      await catalogApi.setupAdminPassword(cleanPass);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setSession((prev) => ({
        ...prev,
        authenticated: true,
        configured: true,
        authSource: prev.backendConnected ? 'claimed' : 'static-demo',
      }));
      flashNotice('رمز مدیریت با موفقیت ثبت شد.');
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'خطا در تنظیم رمز اولیه.'
      );
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    const cleanPass = passwordInput.trim();
    if (!cleanPass) {
      setAuthError('لطفاً رمز مدیریت را وارد کنید.');
      return;
    }

    setSubmittingAuth(true);
    setAuthError('');
    try {
      await catalogApi.loginAdmin(cleanPass);
      setPasswordInput('');
      setSession((prev) => ({ ...prev, authenticated: true }));
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'احراز هویت ناموفق بود.'
      );
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    await catalogApi.logoutAdmin();
    setSession((prev) => ({
      ...prev,
      authenticated: false,
    }));
    setPasswordInput('');
    setConfirmPasswordInput('');
    setStatusMessage('');
    setErrorMessage('');
  };

  const handleInlinePriceBlur = async (
    product: CandleProduct,
    inputEl: HTMLInputElement
  ) => {
    const parsed = parsePositivePrice(inputEl.value);
    if (parsed <= 0) {
      inputEl.value = String(product.priceToman);
      flashError('قیمت واردشده نامعتبر بود و به مقدار قبلی بازگردانده شد.');
      return;
    }
    if (parsed === product.priceToman) {
      inputEl.value = String(product.priceToman);
      return;
    }
    setBusy(true);
    try {
      const next = await catalogApi.updateProduct(
        { ...product, priceToman: parsed },
        products
      );
      onProductsChange(next);
      flashNotice(`قیمت «${product.name}» به‌روزرسانی شد.`);
    } catch (err) {
      inputEl.value = String(product.priceToman);
      flashError(err instanceof Error ? err.message : 'خطا در ذخیره قیمت.');
    } finally {
      setBusy(false);
    }
  };

  const handleInlineAvailability = async (
    product: CandleProduct,
    availability: AvailabilityStatus
  ) => {
    setBusy(true);
    try {
      const next = await catalogApi.updateProduct(
        { ...product, availability },
        products
      );
      onProductsChange(next);
      flashNotice(`وضعیت «${product.name}» به «${availability}» تغییر یافت.`);
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'خطا در تغییر وضعیت.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (product: CandleProduct) => {
    setBusy(true);
    try {
      const next = await catalogApi.deleteProduct(product.id, products);
      onProductsChange(next);
      setConfirmDeleteId(null);
      flashNotice(`«${product.name}» حذف شد.`);
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'خطا در حذف محصول.');
    } finally {
      setBusy(false);
    }
  };

  const openAddTab = () => {
    setFormState(createEmptyForm());
    setImageUrlInput('');
    setActiveTab('editor');
  };

  const openEditTab = (product: CandleProduct) => {
    setFormState(productToForm(product));
    setImageUrlInput('');
    setActiveTab('editor');
  };

  const handleUploadProductFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files).slice(0, 6)) {
        const compressed = await compressImageFileToDataUrl(file, 900, 0.8);
        const safeUrl = sanitizeImageUrl(compressed);
        if (safeUrl) uploadedUrls.push(safeUrl);
      }
      if (uploadedUrls.length > 0) {
        setFormState((prev) => ({
          ...prev,
          images: [...prev.images, ...uploadedUrls].slice(0, 8),
        }));
        flashNotice(`${toPersianNumber(uploadedUrls.length)} تصویر اضافه شد.`);
      }
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'خطا در بارگذاری تصویر.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const safeUrl = sanitizeImageUrl(imageUrlInput);
    if (!safeUrl) {
      flashError(
        'آدرس تصویر معتبر نیست. فقط لینک‌های http/https یا مسیرهای مجاز داخلی پذیرفته می‌شوند.'
      );
      return;
    }
    setFormState((prev) => ({
      ...prev,
      images: [...prev.images, safeUrl].slice(0, 8),
    }));
    setImageUrlInput('');
    flashNotice('لینک تصویر به گالری اضافه شد.');
  };

  const handleSetPrimaryImage = (index: number) => {
    setFormState((prev) => {
      if (index <= 0 || index >= prev.images.length) return prev;
      const next = [...prev.images];
      const [chosen] = next.splice(index, 1);
      next.unshift(chosen);
      return { ...prev, images: next };
    });
  };

  const handleRemoveImage = (index: number) => {
    setFormState((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSaveProductForm = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizePlainText(formState.name, 120);
    const parsedPrice = parsePositivePrice(formState.priceToman);
    if (!cleanName || parsedPrice <= 0) {
      flashError('لطفاً نام محصول و قیمت معتبر وارد کنید.');
      return;
    }

    const existing = formState.id
      ? products.find((p) => p.id === formState.id)
      : undefined;

    const payload: CandleProduct = {
      id:
        existing?.id ||
        `bahar-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      category: formState.category,
      priceToman: parsedPrice,
      availability: formState.availability,
      scent: sanitizePlainText(formState.scent, 100),
      waxType: sanitizePlainText(formState.waxType, 100) || 'موم سویا طبیعی',
      wickType: sanitizePlainText(formState.wickType, 80) || 'فیتیله نخی',
      dimensions: sanitizePlainText(formState.dimensions, 100) || 'استاندارد',
      colors:
        sanitizePlainText(formState.colors, 120) || 'قابل سفارش در رنگ دلخواه',
      burnTimeHours:
        sanitizePlainText(formState.burnTimeHours, 40) || '۳۰ تا ۴۰ ساعت',
      description: sanitizeMultilineText(formState.description, 800),
      images: formState.images,
      availableColorIds:
        existing?.availableColorIds ||
        COLOR_SWATCHES.slice(0, 4).map((s) => s.id),
      availableScents: existing?.availableScents || STUDIO_SCENTS.slice(0, 5),
      careTips: existing?.careTips || [
        'پیش از هر بار روشن کردن فتیله را تا ۵ میلی‌متر کوتاه کنید.',
        'روی سطح مقاوم به حرارت و دور از جریان مستقیم باد قرار دهید.',
      ],
      sortOrder: existing?.sortOrder ?? 0,
    };

    setBusy(true);
    try {
      const next = existing
        ? await catalogApi.updateProduct(payload, products)
        : await catalogApi.addProduct(payload, products);
      onProductsChange(next);
      setFormState(createEmptyForm());
      setActiveTab('inventory');
      flashNotice(
        existing
          ? `تغییرات «${payload.name}» ذخیره شد.`
          : `محصول جدید «${payload.name}» اضافه شد.`
      );
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'خطا در ذخیره محصول.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    const validEitaaPhone = sanitizeIranMobileNumber(draftSettings.eitaaPhone);
    if (!validEitaaPhone) {
      flashError(
        `شماره ایتا معتبر نیست. لطفاً یک شماره موبایل ۱۱ رقمی معتبر وارد کنید (مثلاً ${DEFAULT_EITAA_PHONE}).`
      );
      return;
    }

    setBusy(true);
    try {
      const saved = await catalogApi.updateSettings(
        { ...draftSettings, eitaaPhone: validEitaaPhone },
        settings
      );
      onSettingsChange(saved);
      setDraftSettings(saved);
      flashNotice(
        `تنظیمات برند و شماره ایتا (${toPersianNumber(saved.eitaaPhone)}) ذخیره شد.`
      );
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'خطا در ذخیره تنظیمات.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportJson = () => {
    const payload = createBackupPayload(products, settings);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `bahar-candle-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    flashNotice('فایل پشتیبان JSON با موفقیت دانلود شد.');
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const text = await file.text();
      const restored = await catalogApi.importBackup(text, settings);
      onProductsChange(restored.products);
      onSettingsChange(restored.settings);
      flashNotice(
        `${toPersianNumber(restored.products.length)} محصول از فایل پشتیبان بازیابی شد.`
      );
      setActiveTab('inventory');
    } catch (err) {
      flashError(
        err instanceof Error ? err.message : 'فایل JSON معتبر نیست.'
      );
    } finally {
      setBusy(false);
      if (jsonInputRef.current) jsonInputRef.current.value = '';
    }
  };

  const handleReset = async () => {
    setBusy(true);
    try {
      const defaults = await catalogApi.resetCatalog();
      onProductsChange(defaults);
      setConfirmReset(false);
      flashNotice('کاتالوگ به داده‌های اصلی bahar-candle.ir بازگردانی شد.');
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'خطا در بازگردانی.');
    } finally {
      setBusy(false);
    }
  };

  const needsInitialSetup =
    !session.authenticated &&
    (session.authSource === 'setup-required' || !session.configured);

  return (
    <div dir="rtl" className="persian-boteh-bg min-h-screen text-[#242D14]">
      {/* Dedicated Admin Header */}
      <header className="sticky top-0 z-40 border-b border-[#4A582C]/14 bg-[#F6F7F1]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="truncate font-editorial text-xl font-bold text-[#2C3619] sm:text-2xl">
              پنل مدیریت {settings.brandName}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#4A582C]/22 bg-white px-3.5 py-2 text-xs font-medium text-[#242D14] whitespace-nowrap transition-colors hover:bg-[#EDF1E3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259]"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>بازگشت به منوی فروشگاه</span>
            </button>

            {session.authenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#2C3619] px-3.5 py-2 text-xs font-medium text-[#F6F7F1] whitespace-nowrap transition-colors hover:bg-[#4A582C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4A259]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#DFC280]" aria-hidden="true" />
                <span>خروج</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {checkingAuth ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#4A582C]/14 bg-white p-12 text-center text-sm text-[#55613E]">
            در حال بررسی نشست امن مدیریت...
          </div>
        ) : needsInitialSetup ? (
          <form
            onSubmit={handleFirstRunSetup}
            className="mx-auto max-w-md rounded-2xl border border-[#4A582C]/15 bg-white p-7 shadow-sm sm:p-8"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF1E3] text-[#2C3619]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-editorial text-2xl font-bold text-[#242D14]">
              تنظیم رمز اولیه پنل مدیریت
            </h2>
            <p className="mt-2 text-xs leading-6 text-[#55613E]">
              برای حفظ امنیت، هیچ رمز ثابتی در کد مرورگر قرار نگرفته است. برای اولین ورود، رمز عبور دلخواه خود را تعیین کنید تا به‌صورت رمزنگاری‌شده ذخیره شود. در سرور لیارا می‌توانید متغیر محیطی{' '}
              <code dir="ltr" className="rounded bg-[#EDF1E3] px-1.5 py-0.5 text-[#242D14]">
                ADMIN_PASSWORD
              </code>{' '}
              را نیز تنظیم نمایید.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-setup-pass"
                  className="block text-xs font-medium text-[#242D14]"
                >
                  رمز عبور جدید مدیر (حداقل ۶ کاراکتر) *
                </label>
                <input
                  id="admin-setup-pass"
                  type="password"
                  dir="ltr"
                  minLength={6}
                  maxLength={72}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoFocus
                  className="mt-1.5 h-11 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3.5 text-left text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-setup-confirm"
                  className="block text-xs font-medium text-[#242D14]"
                >
                  تکرار رمز عبور *
                </label>
                <input
                  id="admin-setup-confirm"
                  type="password"
                  dir="ltr"
                  minLength={6}
                  maxLength={72}
                  required
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3.5 text-left text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {authError && (
              <p className="mt-3 text-xs font-medium text-[#9A4A35]" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={submittingAuth}
              className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-md bg-[#2C3619] px-5 text-sm font-semibold text-[#F6F7F1] transition-colors hover:bg-[#4A582C] disabled:opacity-60"
            >
              {submittingAuth ? 'در حال ثبت امن...' : 'ثبت رمز و ورود به پنل'}
            </button>
          </form>
        ) : !session.authenticated ? (
          <form
            onSubmit={handleLogin}
            className="mx-auto max-w-md rounded-2xl border border-[#4A582C]/15 bg-white p-7 shadow-sm sm:p-8"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF1E3] text-[#2C3619]">
              <KeyRound className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-editorial text-2xl font-bold text-[#242D14]">
              ورود به بخش مدیریت {settings.brandName}
            </h2>
            <p className="mt-2 text-xs leading-6 text-[#55613E]">
              این بخش صرفاً برای مدیریت محصولات، قیمت‌ها و تنظیمات کارگاه است. لطفاً رمز مدیریت را وارد کنید.
            </p>

            <label
              htmlFor="admin-login-password"
              className="mt-5 block text-xs font-medium text-[#242D14]"
            >
              رمز عبور مدیریت
            </label>
            <input
              id="admin-login-password"
              type="password"
              dir="ltr"
              maxLength={72}
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              autoFocus
              className="mt-1.5 h-11 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3.5 text-left text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
            />

            {authError && (
              <p className="mt-2.5 text-xs font-medium text-[#9A4A35]" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={submittingAuth}
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-md bg-[#2C3619] px-5 text-sm font-semibold text-[#F6F7F1] transition-colors hover:bg-[#4A582C] disabled:opacity-60"
            >
              {submittingAuth ? 'در حال بررسی...' : 'ورود به پنل مدیریت'}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            {/* Summary Strip */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-[#4A582C]/14 bg-white p-4">
                <p className="text-xs text-[#55613E]">کل محصولات</p>
                <p className="mt-1 font-editorial text-2xl font-bold tabular-nums text-[#242D14]">
                  {toPersianNumber(inventoryStats.total)}
                </p>
              </div>
              <div className="rounded-xl border border-[#4A582C]/14 bg-white p-4">
                <p className="text-xs text-[#55613E]">موجود برای ارسال فوری</p>
                <p className="mt-1 font-editorial text-2xl font-bold tabular-nums text-[#4A582C]">
                  {toPersianNumber(inventoryStats.available)}
                </p>
              </div>
              <div className="rounded-xl border border-[#4A582C]/14 bg-white p-4">
                <p className="text-xs text-[#55613E]">قابل سفارش</p>
                <p className="mt-1 font-editorial text-2xl font-bold tabular-nums text-[#9A7A34]">
                  {toPersianNumber(inventoryStats.orderable)}
                </p>
              </div>
              <div className="rounded-xl border border-[#4A582C]/14 bg-white p-4">
                <p className="text-xs text-[#55613E]">ناموجود</p>
                <p className="mt-1 font-editorial text-2xl font-bold tabular-nums text-[#7A8466]">
                  {toPersianNumber(inventoryStats.unavailable)}
                </p>
              </div>
            </div>

            {/* Workspace Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#4A582C]/14 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="بخش‌های پنل مدیریت">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'inventory'}
                  onClick={() => setActiveTab('inventory')}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeTab === 'inventory'
                      ? 'bg-[#2C3619] text-[#F6F7F1]'
                      : 'text-[#55613E] hover:bg-[#EDF1E3] hover:text-[#242D14]'
                  }`}
                >
                  لیست محصولات ({toPersianNumber(products.length)})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'editor'}
                  onClick={openAddTab}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeTab === 'editor'
                      ? 'bg-[#2C3619] text-[#F6F7F1]'
                      : 'text-[#55613E] hover:bg-[#EDF1E3] hover:text-[#242D14]'
                  }`}
                >
                  {formState.id ? 'ویرایش محصول' : 'افزودن محصول جدید'}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'settings'}
                  onClick={() => setActiveTab('settings')}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeTab === 'settings'
                      ? 'bg-[#2C3619] text-[#F6F7F1]'
                      : 'text-[#55613E] hover:bg-[#EDF1E3] hover:text-[#242D14]'
                  }`}
                >
                  تنظیمات و پشتیبان JSON
                </button>
              </div>

              <div className="text-xs">
                {statusMessage && (
                  <span className="font-medium text-[#4A582C]" role="status">
                    {statusMessage}
                  </span>
                )}
                {errorMessage && (
                  <span className="font-medium text-[#9A4A35]" role="alert">
                    {errorMessage}
                  </span>
                )}
                {!statusMessage && !errorMessage && (
                  <span className="text-[#55613E]">
                    {session.backendConnected
                      ? 'ذخیره‌سازی مستقیم روی سرور فعال است'
                      : 'حالت پیش‌نمایش محلی مرورگر'}
                  </span>
                )}
              </div>
            </div>

            {/* TAB 1: INVENTORY */}
            {activeTab === 'inventory' && (
              <div className="space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 sm:max-w-sm">
                    <Search
                      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55613E]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                      placeholder="جستجو در محصولات پنل..."
                      aria-label="جستجو در محصولات پنل مدیریت"
                      className="h-10 w-full rounded-md border border-[#4A582C]/20 bg-white pr-9 pl-3 text-xs text-[#242D14] placeholder:text-[#55613E]/70 focus:border-[#5E6E3B] focus:outline-none sm:text-sm"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={openAddTab}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[#4A582C] px-4 text-xs font-semibold text-[#F6F7F1] whitespace-nowrap transition-colors hover:bg-[#3B4822]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>افزودن شمع جدید</span>
                  </button>
                </div>

                {filteredAdminProducts.length === 0 ? (
                  <div className="rounded-xl border border-[#4A582C]/14 bg-white p-10 text-center text-sm text-[#55613E]">
                    محصولی مطابق جستجوی شما یافت نشد.
                  </div>
                ) : (
                  filteredAdminProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex flex-col gap-3 rounded-xl border border-[#4A582C]/14 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3.5">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#EDF1E3]">
                          <CandleArtwork
                            image={product.images[0]}
                            alt={product.name}
                            title={product.name}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] text-[#55613E]">
                            {product.category} ·{' '}
                            {toPersianNumber(product.images.length)} تصویر
                          </p>
                          <h3 className="truncate font-editorial text-lg font-bold text-[#242D14]">
                            {product.name}
                          </h3>
                          <p className="text-xs tabular-nums text-[#55613E]">
                            {formatPrice(product.priceToman, settings.currencyLabel)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1 text-xs text-[#55613E]">
                          <span className="sr-only">قیمت {product.name}</span>
                          <input
                            key={`${product.id}-${product.priceToman}`}
                            type="text"
                            dir="ltr"
                            disabled={busy}
                            defaultValue={product.priceToman}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.currentTarget.blur();
                              }
                            }}
                            onBlur={(e) =>
                              handleInlinePriceBlur(product, e.currentTarget)
                            }
                            aria-label={`ویرایش قیمت ${product.name}`}
                            className="h-9 w-24 rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-2 text-left text-xs font-semibold tabular-nums text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                          />
                          <span>{settings.currencyLabel}</span>
                        </label>

                        <select
                          aria-label={`وضعیت موجودی ${product.name}`}
                          disabled={busy}
                          value={product.availability}
                          onChange={(e) =>
                            handleInlineAvailability(
                              product,
                              e.target.value as AvailabilityStatus
                            )
                          }
                          className="h-9 rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-2.5 text-xs font-medium text-[#242D14] focus:border-[#5E6E3B] focus:outline-none"
                        >
                          {AVAILABILITY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => openEditTab(product)}
                          className="inline-flex h-9 items-center gap-1 rounded-md border border-[#4A582C]/20 bg-[#F6F7F1] px-3 text-xs font-medium text-[#242D14] hover:bg-[#EDF1E3]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>ویرایش</span>
                        </button>

                        {confirmDeleteId === product.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDelete(product)}
                              className="h-9 rounded-md bg-[#9A4A35] px-2.5 text-xs font-semibold text-white hover:bg-[#803C2A]"
                            >
                              تأیید حذف
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-9 rounded-md border border-[#4A582C]/20 px-2 text-xs text-[#55613E]"
                            >
                              انصراف
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            aria-label={`حذف ${product.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#4A582C]/16 text-[#55613E] hover:border-[#9A4A35]/40 hover:text-[#9A4A35]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 2: ADD / EDIT PRODUCT */}
            {activeTab === 'editor' && (
              <form
                onSubmit={handleSaveProductForm}
                className="space-y-5 rounded-2xl border border-[#4A582C]/14 bg-white p-5 sm:p-6"
              >
                <div className="flex items-center justify-between border-b border-[#4A582C]/12 pb-3">
                  <h2 className="font-editorial text-2xl font-bold text-[#242D14]">
                    {formState.id
                      ? `ویرایش: ${formState.name}`
                      : 'افزودن محصول جدید به کاتالوگ'}
                  </h2>
                  {formState.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormState(createEmptyForm());
                        setActiveTab('inventory');
                      }}
                      className="text-xs text-[#55613E] underline underline-offset-4 hover:text-[#242D14]"
                    >
                      بازگشت به لیست
                    </button>
                  )}
                </div>

                {/* Multi-Angle Image Manager */}
                <div className="rounded-xl border border-[#4A582C]/14 bg-[#F6F7F1] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-semibold text-[#242D14]">
                        تصاویر محصول (چند زاویه + بررسی امن لینک)
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#55613E]">
                        تصویر را مستقیم از دستگاه بارگذاری کنید یا لینک معتبر https وارد نمایید.
                      </p>
                    </div>

                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleUploadProductFiles}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingImage}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#2C3619] px-3.5 text-xs font-semibold text-[#F6F7F1] hover:bg-[#4A582C] disabled:opacity-60"
                      >
                        <ImagePlus className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {uploadingImage ? 'در حال پردازش...' : 'انتخاب عکس از دستگاه'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <Link2
                        className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#55613E]"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        placeholder="https://... یا /src/assets/bahar/..."
                        aria-label="آدرس تصویر محصول"
                        className="h-9 w-full rounded-md border border-[#4A582C]/22 bg-white pr-9 pl-3 text-left text-xs text-[#242D14] focus:border-[#5E6E3B] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="inline-flex h-9 items-center justify-center rounded-md border border-[#4A582C]/22 bg-white px-3.5 text-xs font-semibold text-[#242D14] hover:bg-[#EDF1E3]"
                    >
                      افزودن لینک عکس
                    </button>
                  </div>

                  {formState.images.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {formState.images.map((src, index) => (
                        <div
                          key={`${src.slice(0, 28)}-${index}`}
                          className="overflow-hidden rounded-lg border border-[#4A582C]/16 bg-white"
                        >
                          <div className="relative aspect-[4/3] bg-[#EDF1E3]">
                            <img
                              src={src}
                              alt={`نمای ${index + 1}`}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                            {index === 0 && (
                              <span className="absolute right-1.5 top-1.5 rounded bg-[#2C3619]/85 px-1.5 py-0.5 text-[10px] font-medium text-[#F6F7F1]">
                                اصلی
                              </span>
                            )}
                          </div>
                          <div className="flex items-center justify-between gap-1 p-1.5">
                            {index > 0 ? (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryImage(index)}
                                className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[10px] font-medium text-[#242D14] hover:bg-[#EDF1E3]"
                              >
                                <Star className="h-3 w-3 text-[#C4A259]" aria-hidden="true" />
                                <span>اصلی شود</span>
                              </button>
                            ) : (
                              <span className="px-1.5 text-[10px] text-[#4A582C]">
                                نمای اول
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(index)}
                              aria-label={`حذف تصویر ${index + 1}`}
                              className="rounded p-1 text-[#55613E] hover:text-[#9A4A35]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Product Fields */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="ed-name" className="block text-xs font-medium text-[#242D14]">
                      نام محصول *
                    </label>
                    <input
                      id="ed-name"
                      type="text"
                      maxLength={120}
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, name: e.target.value }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="ed-category" className="block text-xs font-medium text-[#242D14]">
                      دسته‌بندی
                    </label>
                    <select
                      id="ed-category"
                      value={formState.category}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          category: e.target.value as CandleCategory,
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:outline-none"
                    >
                      {CANDLE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ed-price" className="block text-xs font-medium text-[#242D14]">
                      قیمت ({settings.currencyLabel}) *
                    </label>
                    <input
                      id="ed-price"
                      type="text"
                      dir="ltr"
                      required
                      value={formState.priceToman}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, priceToman: e.target.value }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-left text-sm tabular-nums text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="ed-status" className="block text-xs font-medium text-[#242D14]">
                      وضعیت موجودی
                    </label>
                    <select
                      id="ed-status"
                      value={formState.availability}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          availability: e.target.value as AvailabilityStatus,
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:outline-none"
                    >
                      {AVAILABILITY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ed-scent" className="block text-xs font-medium text-[#242D14]">
                      رایحه اصلی
                    </label>
                    <input
                      id="ed-scent"
                      type="text"
                      maxLength={100}
                      value={formState.scent}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, scent: e.target.value }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="ed-wax" className="block text-xs font-medium text-[#242D14]">
                      نوع موم
                    </label>
                    <input
                      id="ed-wax"
                      type="text"
                      maxLength={100}
                      value={formState.waxType}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, waxType: e.target.value }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="ed-wick" className="block text-xs font-medium text-[#242D14]">
                      نوع فیتیله
                    </label>
                    <input
                      id="ed-wick"
                      type="text"
                      maxLength={80}
                      value={formState.wickType}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, wickType: e.target.value }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="ed-dim" className="block text-xs font-medium text-[#242D14]">
                      وزن / ابعاد
                    </label>
                    <input
                      id="ed-dim"
                      type="text"
                      maxLength={100}
                      value={formState.dimensions}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          dimensions: e.target.value,
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="ed-burn" className="block text-xs font-medium text-[#242D14]">
                      زمان سوخت تقریبی
                    </label>
                    <input
                      id="ed-burn"
                      type="text"
                      maxLength={40}
                      value={formState.burnTimeHours}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          burnTimeHours: e.target.value,
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="ed-colors" className="block text-xs font-medium text-[#242D14]">
                      رنگ‌بندی
                    </label>
                    <input
                      id="ed-colors"
                      type="text"
                      maxLength={120}
                      value={formState.colors}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, colors: e.target.value }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="ed-desc" className="block text-xs font-medium text-[#242D14]">
                      توضیحات محصول
                    </label>
                    <textarea
                      id="ed-desc"
                      rows={3}
                      maxLength={800}
                      value={formState.description}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          description: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] p-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex h-11 items-center gap-2 rounded-md bg-[#2C3619] px-6 text-sm font-semibold text-[#F6F7F1] transition-colors hover:bg-[#4A582C] disabled:opacity-60"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {formState.id ? 'ذخیره تغییرات محصول' : 'افزودن محصول'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormState(createEmptyForm());
                      setActiveTab('inventory');
                    }}
                    className="inline-flex h-11 items-center rounded-md border border-[#4A582C]/22 px-5 text-xs font-semibold text-[#55613E] hover:bg-[#EDF1E3]"
                  >
                    انصراف
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: SETTINGS & JSON BACKUP */}
            {activeTab === 'settings' && (
              <div className="space-y-5">
                <form
                  onSubmit={handleSaveSettings}
                  className="grid grid-cols-1 gap-4 rounded-2xl border border-[#4A582C]/14 bg-white p-5 sm:grid-cols-2 sm:p-6"
                >
                  <div className="sm:col-span-2">
                    <h2 className="font-editorial text-xl font-bold text-[#242D14]">
                      اطلاعات برند و راه‌های ارتباطی
                    </h2>
                  </div>

                  <div>
                    <label htmlFor="set-brand" className="block text-xs font-medium text-[#242D14]">
                      نام برند
                    </label>
                    <input
                      id="set-brand"
                      type="text"
                      maxLength={80}
                      value={draftSettings.brandName}
                      onChange={(e) =>
                        setDraftSettings((s) => ({
                          ...s,
                          brandName: e.target.value,
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="set-sub" className="block text-xs font-medium text-[#242D14]">
                      زیرعنوان برند
                    </label>
                    <input
                      id="set-sub"
                      type="text"
                      maxLength={100}
                      value={draftSettings.brandSubtitle}
                      onChange={(e) =>
                        setDraftSettings((s) => ({
                          ...s,
                          brandSubtitle: e.target.value,
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2 rounded-xl border border-[#4A582C]/18 bg-[#F6F7F1] p-4">
                    <label
                      htmlFor="set-eitaa"
                      className="block text-xs font-semibold text-[#242D14]"
                    >
                      شماره ایتا (مقصد ثبت سفارش مشتریان) *
                    </label>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        id="set-eitaa"
                        type="tel"
                        dir="ltr"
                        maxLength={18}
                        required
                        placeholder={DEFAULT_EITAA_PHONE}
                        value={draftSettings.eitaaPhone}
                        onChange={(e) =>
                          setDraftSettings((s) => ({
                            ...s,
                            eitaaPhone: e.target.value,
                          }))
                        }
                        className="h-10 w-full rounded-md border border-[#4A582C]/24 bg-white px-3 text-left text-sm font-semibold tabular-nums text-[#242D14] focus:border-[#5E6E3B] focus:outline-none sm:max-w-xs"
                      />
                      <span
                        dir="ltr"
                        className="text-xs tabular-nums text-[#55613E]"
                      >
                        {sanitizeIranMobileNumber(draftSettings.eitaaPhone)
                          ? `eitaa.com/${toEitaaInternationalPhone(draftSettings.eitaaPhone)}`
                          : 'فرمت مجاز: 09163168526'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-5 text-[#55613E]">
                      پس از ذخیره، تمام سفارش‌های سبد خرید به‌صورت آنی به همین شماره ایتا هدایت می‌شوند (پیش‌فرض: {toPersianNumber(DEFAULT_EITAA_PHONE)}).
                    </p>
                  </div>

                  <div>
                    <label htmlFor="set-ig" className="block text-xs font-medium text-[#242D14]">
                      صفحه اینستاگرام
                    </label>
                    <input
                      id="set-ig"
                      type="text"
                      dir="ltr"
                      maxLength={60}
                      value={draftSettings.instagramHandle}
                      onChange={(e) =>
                        setDraftSettings((s) => ({
                          ...s,
                          instagramHandle: e.target.value,
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-left text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="set-curr" className="block text-xs font-medium text-[#242D14]">
                      واحد پول
                    </label>
                    <input
                      id="set-curr"
                      type="text"
                      maxLength={24}
                      value={draftSettings.currencyLabel}
                      onChange={(e) =>
                        setDraftSettings((s) => ({
                          ...s,
                          currencyLabel: e.target.value,
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-3 text-sm text-[#242D14] focus:border-[#5E6E3B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-1">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex h-10 items-center gap-2 rounded-md bg-[#2C3619] px-5 text-xs font-semibold text-[#F6F7F1] hover:bg-[#4A582C] disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>ذخیره تنظیمات برند</span>
                    </button>
                  </div>
                </form>

                {/* JSON Backup */}
                <div className="rounded-2xl border border-[#4A582C]/14 bg-white p-5 sm:p-6">
                  <h3 className="font-editorial text-xl font-bold text-[#242D14]">
                    پشتیبان‌گیری و بازیابی (Export / Import JSON)
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-[#55613E]">
                    از تمامی محصولات، قیمت‌ها، تصاویر و تنظیمات یک فایل JSON دانلود کنید یا نسخه پشتیبان قبلی را بارگذاری نمایید.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex h-10 items-center gap-2 rounded-md bg-[#4A582C] px-4 text-xs font-semibold text-[#F6F7F1] hover:bg-[#3B4822]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>خروجی گرفتن (Export JSON)</span>
                    </button>

                    <input
                      ref={jsonInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleImportJson}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => jsonInputRef.current?.click()}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-4 text-xs font-semibold text-[#242D14] hover:bg-[#EDF1E3]"
                    >
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      <span>بازیابی فایل (Import JSON)</span>
                    </button>
                  </div>
                </div>

                {/* Reset */}
                <div className="rounded-2xl border border-[#4A582C]/14 bg-white p-5 sm:p-6">
                  <h3 className="font-editorial text-xl font-bold text-[#242D14]">
                    بازگردانی کاتالوگ اصلی bahar-candle.ir
                  </h3>
                  <p className="mt-1 text-xs text-[#55613E]">
                    محصولات به نسخه کامل و اولیه ۱۷ محصولی بهار کندل بازگردانده می‌شوند.
                  </p>
                  {confirmReset ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleReset}
                        className="inline-flex h-10 items-center rounded-md bg-[#9A4A35] px-4 text-xs font-semibold text-white hover:bg-[#803C2A]"
                      >
                        تأیید بازگردانی
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="inline-flex h-10 items-center rounded-md border border-[#4A582C]/20 px-4 text-xs text-[#55613E]"
                      >
                        انصراف
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="mt-3 inline-flex h-10 items-center gap-2 rounded-md border border-[#4A582C]/22 bg-[#F6F7F1] px-4 text-xs font-semibold text-[#242D14] hover:bg-[#EDF1E3]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>بازگردانی به حالت اولیه</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="pt-4">
              <PersianBotehDivider label={settings.brandSubtitle} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
