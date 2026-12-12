/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { OrderBagDrawer } from './components/OrderBagDrawer';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { StudioCraftSection } from './components/StudioCraftSection';
import {
  DEFAULT_STUDIO_SETTINGS,
  INITIAL_BAHAR_PRODUCTS,
  normalizePersianSearchText,
  toPersianNumber,
} from './data/baharCatalog';
import { catalogApi, loadLocalCart, saveLocalCart } from './services/api';
import type {
  CandleProduct,
  CartItem,
  ColorSwatch,
  FilterCategory,
  StudioSettings,
} from './types/candle';
import {
  type AppRoute,
  navigateToRoute,
  resolveCurrentRoute,
} from './utils/router';

// Code-split the admin workspace so customer storefront visitors never download admin JS
const AdminPage = lazy(() =>
  import('./components/AdminPage').then((mod) => ({ default: mod.AdminPage }))
);

interface ToastState {
  message: string;
  showBagAction: boolean;
}

const MAX_ITEM_QUANTITY = 50;

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => resolveCurrentRoute());
  const [products, setProducts] = useState<CandleProduct[]>(
    INITIAL_BAHAR_PRODUCTS
  );
  const [settings, setSettings] = useState<StudioSettings>(
    DEFAULT_STUDIO_SETTINGS
  );
  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadLocalCart());

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] =
    useState<FilterCategory>('همه محصولات');
  const [availableOnly, setAvailableOnly] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<CandleProduct | null>(
    null
  );
  const [bagOpen, setBagOpen] = useState(false);
  const [customNotePrefill, setCustomNotePrefill] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const syncRoute = () => {
      const next = resolveCurrentRoute();
      setRoute(next);
      setSelectedProduct(null);
      setBagOpen(false);
    };

    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    let active = true;
    catalogApi.fetchCatalog().then((res) => {
      if (!active) return;
      setProducts(res.products);
      setSettings(res.settings);
    });
    return () => {
      active = false;
    };
  }, []);

  // Keep cart item prices, titles, and primary thumbnails synced when catalog changes
  useEffect(() => {
    if (products.length === 0) return;
    const productMap = new Map(products.map((p) => [p.id, p]));
    setCartItems((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        const latest = productMap.get(item.productId);
        if (!latest) return item;
        const latestThumb = latest.images[0];
        if (
          item.unitPriceToman !== latest.priceToman ||
          item.productName !== latest.name ||
          item.category !== latest.category ||
          item.image !== latestThumb
        ) {
          changed = true;
          return {
            ...item,
            productName: latest.name,
            category: latest.category,
            unitPriceToman: latest.priceToman,
            image: latestThumb,
          };
        }
        return item;
      });
      return changed ? next : prev;
    });
  }, [products]);

  useEffect(() => {
    saveLocalCart(cartItems);
  }, [cartItems]);

  // Centralize body scroll lock across all overlays and routes
  useEffect(() => {
    const shouldLock =
      route === 'storefront' && (Boolean(selectedProduct) || bagOpen);
    document.body.style.overflow = shouldLock ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [route, selectedProduct, bagOpen]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback(
    (message: string, showBagAction = true, durationMs = 3800) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ message, showBagAction });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, durationMs);
    },
    []
  );

  // Pre-build normalized Persian/Arabic search index once per product list change
  const searchIndex = useMemo(
    () =>
      products.map((product) => ({
        product,
        searchableText: normalizePersianSearchText(
          [
            product.name,
            product.category,
            product.description,
            product.scent,
            product.waxType,
            product.wickType,
            product.colors,
            product.dimensions,
            product.availability,
            ...(product.availableScents || []),
          ].join(' ')
        ),
      })),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizePersianSearchText(searchQuery);
    const result: CandleProduct[] = [];
    for (const entry of searchIndex) {
      const { product, searchableText } = entry;
      if (
        activeCategory !== 'همه محصولات' &&
        product.category !== activeCategory
      ) {
        continue;
      }
      if (availableOnly && product.availability !== 'موجود') continue;
      if (normalizedQuery && !searchableText.includes(normalizedQuery)) {
        continue;
      }
      result.push(product);
    }
    return result;
  }, [searchIndex, activeCategory, availableOnly, searchQuery]);

  const totalBagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleSelectProduct = useCallback((product: CandleProduct) => {
    setSelectedProduct(product);
  }, []);

  const handleCloseProduct = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  const handleOpenBag = useCallback(() => {
    setBagOpen(true);
  }, []);

  const handleCloseBag = useCallback(() => {
    setBagOpen(false);
    setCustomNotePrefill('');
  }, []);

  const handleToggleAvailableOnly = useCallback(() => {
    setAvailableOnly((prev) => !prev);
  }, []);

  const handleAddToBag = useCallback(
    ({
      product,
      color,
      scent,
      customNote,
      quantity,
    }: {
      product: CandleProduct;
      color: ColorSwatch;
      scent: string;
      customNote: string;
      quantity: number;
    }) => {
      const safeQuantity = Math.max(
        1,
        Math.min(MAX_ITEM_QUANTITY, Math.round(quantity || 1))
      );
      const cartItemId = `${product.id}__${color.id}__${scent}__${customNote}`;
      setCartItems((prev) => {
        const existing = prev.find((item) => item.cartItemId === cartItemId);
        if (existing) {
          return prev.map((item) =>
            item.cartItemId === cartItemId
              ? {
                  ...item,
                  quantity: Math.min(
                    MAX_ITEM_QUANTITY,
                    item.quantity + safeQuantity
                  ),
                }
              : item
          );
        }
        return [
          ...prev,
          {
            cartItemId,
            productId: product.id,
            productName: product.name,
            category: product.category,
            unitPriceToman: product.priceToman,
            selectedColor: color,
            selectedScent: scent,
            customNote,
            quantity: safeQuantity,
            image: product.images[0],
          },
        ];
      });
      showToast(
        `${toPersianNumber(safeQuantity)} عدد «${product.name}» به سبد خرید اضافه شد.`,
        true
      );
    },
    [showToast]
  );

  const handleUpdateQuantity = useCallback(
    (cartItemId: string, nextQty: number) => {
      const clamped = Math.round(nextQty);
      if (clamped <= 0) {
        setCartItems((prev) =>
          prev.filter((item) => item.cartItemId !== cartItemId)
        );
        return;
      }
      setCartItems((prev) =>
        prev.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: Math.min(MAX_ITEM_QUANTITY, clamped) }
            : item
        )
      );
    },
    []
  );

  const handleRemoveItem = useCallback((cartItemId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.cartItemId !== cartItemId)
    );
  }, []);

  const handleClearBag = useCallback(() => {
    setCartItems([]);
    saveLocalCart([]);
  }, []);

  const handleOrderSent = useCallback(
    (orderRef: string, eitaaPhone: string) => {
      setCartItems([]);
      saveLocalCart([]);
      setCustomNotePrefill('');
      setBagOpen(false);

      showToast(
        `سفارش ${orderRef} برای ارسال در ایتا (${toPersianNumber(eitaaPhone)}) آماده و متن آن کپی شد؛ سبد خرید بسته شد.`,
        false,
        5200
      );
    },
    [showToast]
  );

  const handleBrowseCollection = useCallback(() => {
    const el = document.getElementById('collection');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleRequestCustomOrder = useCallback(() => {
    setCustomNotePrefill(
      'درخواست سفارش اختصاصی از کاتالوگ بهار کندل: تمایل به سفارش با رنگ یا رایحه دلخواه دارم.'
    );
    setBagOpen(true);
  }, []);

  const handleBackToStore = useCallback(() => {
    navigateToRoute('storefront');
    setRoute('storefront');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (route === 'admin') {
    return (
      <Suspense
        fallback={
          <div
            dir="rtl"
            className="persian-boteh-bg flex min-h-screen items-center justify-center px-4 text-sm text-[#55613E]"
          >
            در حال بارگذاری پنل مدیریت بهار کندل...
          </div>
        }
      >
        <AdminPage
          products={products}
          settings={settings}
          onBackToStore={handleBackToStore}
          onProductsChange={setProducts}
          onSettingsChange={setSettings}
        />
      </Suspense>
    );
  }

  return (
    <div dir="rtl" className="persian-boteh-bg min-h-screen text-[#242D14]">
      <Header
        brandName={settings.brandName}
        bagCount={totalBagCount}
        onOpenBag={handleOpenBag}
        onJumpToCustom={handleRequestCustomOrder}
      />

      <main>
        <Hero
          settings={settings}
          productCount={products.length}
          onBrowseCollection={handleBrowseCollection}
          onRequestCustomOrder={handleRequestCustomOrder}
        />

        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          availableOnly={availableOnly}
          onToggleAvailableOnly={handleToggleAvailableOnly}
          resultCount={filteredProducts.length}
        />

        {/* Product Showcase Grid */}
        <section
          aria-label="کاتالوگ محصولات بهار کندل"
          className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#4A582C]">
                کاتالوگ رسمی شمع‌های دست‌ساز بهار کندل
              </p>
              <h2 className="mt-1 font-editorial text-3xl font-bold text-[#242D14] sm:text-4xl">
                {activeCategory}
              </h2>
            </div>
            <p className="text-xs text-[#55613E]">
              روی هر شمع کلیک کنید تا تصاویر، مشخصات موم و فیتیله و گزینه‌های سفارش را ببینید.
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#4A582C]/14 bg-white px-6 py-14 text-center">
              <h3 className="font-editorial text-2xl font-bold text-[#242D14]">
                محصولی با این فیلتر پیدا نشد
              </h3>
              <p className="mt-2 text-sm text-[#55613E]">
                جستجو را تغییر دهید یا فیلتر «فقط موجودها» را غیرفعال کنید تا همه محصولات بهار کندل نمایش داده شوند.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('همه محصولات');
                  setAvailableOnly(false);
                }}
                className="mt-5 inline-flex min-h-[42px] items-center rounded-md bg-[#2C3619] px-5 py-2 text-xs font-semibold text-[#F6F7F1] transition-colors hover:bg-[#4A582C]"
              >
                نمایش همه محصولات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currencyLabel={settings.currencyLabel}
                  onSelect={handleSelectProduct}
                />
              ))}
            </div>
          )}
        </section>

        <StudioCraftSection
          brandSubtitle={settings.brandSubtitle}
          onOpenCustomOrder={handleRequestCustomOrder}
        />
      </main>

      <Footer settings={settings} onOpenBag={handleOpenBag} />

      <ProductModal
        product={selectedProduct}
        currencyLabel={settings.currencyLabel}
        onClose={handleCloseProduct}
        onAddToBag={handleAddToBag}
      />

      <OrderBagDrawer
        isOpen={bagOpen}
        items={cartItems}
        settings={settings}
        initialGiftNote={customNotePrefill}
        onClose={handleCloseBag}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearBag={handleClearBag}
        onOrderSent={handleOrderSent}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-40 flex items-center gap-3 rounded-lg border border-[#C4A259]/35 bg-[#2C3619] px-4 py-3 text-xs font-medium text-[#F6F7F1] shadow-lg"
        >
          <span>{toast.message}</span>
          {toast.showBagAction && (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                setBagOpen(true);
              }}
              className="font-semibold text-[#DFC280] underline underline-offset-4 hover:text-[#F6F7F1]"
            >
              مشاهده سبد
            </button>
          )}
        </div>
      )}
    </div>
  );
}
