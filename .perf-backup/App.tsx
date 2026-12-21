import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowBack,
  ArrowForward,
  Check,
  ChevronRight,
  Menu,
  Search,
  ShoppingBag,
  Star,
  StarHalf,
  User,
  Videocam,
  Collections,
  X,
} from './components/Icons';
import {
  ALL_CATALOG_PRODUCTS,
  COMMUNITY_TILES,
  CUSTOMER_REVIEWS,
  DISCOVERY_KIT_IMAGE,
  FEATURED_SETS,
  FOUNDER_IMAGE,
  GIFT_PACK_IMAGE,
  HERO_IMAGE,
  Product,
  SIGNATURE_SCENTS,
} from './data/catalog';
import { ResilientImage } from './components/ResilientImage';
import type { CartItem } from './components/CartDrawer';
import type { EditorialTopic } from './components/EditorialModal';
import { CartToast } from './components/CartToast';
import { GooeyPreloader } from './components/GooeyPreloader';
import { useScrollChoreography, useScrollReveals } from './hooks/useMotion';
import type { AppRoute } from './components/EditorialSiteHeader';
import {
  type CustomerProfile,
  type OrderRecord,
} from './data/account';

const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const SearchOverlay = lazy(() =>
  import('./components/SearchOverlay').then((m) => ({ default: m.SearchOverlay }))
);
const ScentQuizModal = lazy(() =>
  import('./components/ScentQuizModal').then((m) => ({ default: m.ScentQuizModal }))
);
const EditorialModal = lazy(() =>
  import('./components/EditorialModal').then((m) => ({ default: m.EditorialModal }))
);
const ProductPage = lazy(() =>
  import('./components/ProductPage').then((m) => ({ default: m.ProductPage }))
);
const AboutPage = lazy(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const OrderProcessPage = lazy(() =>
  import('./components/OrderProcessPage').then((m) => ({ default: m.OrderProcessPage }))
);
const LoginPage = lazy(() =>
  import('./components/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const AccountPage = lazy(() =>
  import('./components/AccountPage').then((m) => ({ default: m.AccountPage }))
);

const CART_STORAGE_KEY = 'arce_bag_items_v1';
const CUSTOMER_STORAGE_KEY = 'arce_customer_session_v1';
const ORDERS_STORAGE_KEY = 'arce_orders_v1';
const delayStyle = (ms: number): CSSProperties => ({ '--delay': `${ms}ms` } as CSSProperties);

function getProductFromHash(): Product | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#\/product\/([a-z0-9-]+)$/i);
  if (!match) return null;
  return ALL_CATALOG_PRODUCTS.find((p) => p.id === match[1]) || null;
}

function getRouteFromHash(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash;
  if (hash === '#/about') return 'about';
  if (hash === '#/order-process') return 'order-process';
  if (hash === '#/login') return 'login';
  if (hash === '#/account') return 'account';
  if (hash.startsWith('#/product/')) return 'product';
  return 'home';
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [activeRoute, setActiveRoute] = useState<AppRoute>('home');
  const [activeProductPage, setActiveProductPage] = useState<Product | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile | null>(() => {
    try {
      const saved = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CustomerProfile) : null;
    } catch {
      return null;
    }
  });
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [editorialTopic, setEditorialTopic] = useState<EditorialTopic>(null);
  const [activeReviewIndex, setActiveReviewIndex] = useState(0);
  const [reviewDirection, setReviewDirection] = useState<'next' | 'prev'>('next');
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'form-01' | 'form-02' | 'form-03' | 'sets'>('all');
  const [cartPulse, setCartPulse] = useState(false);
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const socialStripRef = useRef<HTMLDivElement>(null);
  const scentsTrackRef = useRef<HTMLDivElement>(null);
  const categoriesTrackRef = useRef<HTMLDivElement>(null);
  const [canScrollScentsPrev, setCanScrollScentsPrev] = useState(false);
  const [canScrollScentsNext, setCanScrollScentsNext] = useState(true);
  const [canScrollCategoriesPrev, setCanScrollCategoriesPrev] = useState(false);
  const [canScrollCategoriesNext, setCanScrollCategoriesNext] = useState(true);
  const toastTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const addedTimerRef = useRef<number | null>(null);

  const motionKey =
    activeRoute === 'product' && activeProductPage
      ? `pdp-${activeProductPage.id}`
      : activeRoute === 'home'
        ? 'flagship-home'
        : `route-${activeRoute}`;

  useScrollChoreography(motionKey);
  useScrollReveals(motionKey);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (customer) {
        localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customer));
      } else {
        localStorage.removeItem(CUSTOMER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [customer]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    // Always land on the Home page when the app first opens (clear stale preview hash)
    if (window.location.hash.startsWith('#/')) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    const handleHashChange = () => {
      const nextRoute = getRouteFromHash();
      if (nextRoute === 'product') {
        const prod = getProductFromHash();
        if (prod) {
          setActiveProductPage(prod);
          setActiveRoute('product');
          return;
        }
      }
      setActiveProductPage(null);
      setActiveRoute(nextRoute);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateToRoute = (route: AppRoute, scrollTargetId?: string) => {
    setIsMobileMenuOpen(false);
    if (route === 'account' && !customer) {
      setActiveProductPage(null);
      setActiveRoute('login');
      window.location.hash = '#/login';
      return;
    }
    if (route === 'home') {
      navigateHome(scrollTargetId);
      return;
    }
    if (route === 'product') {
      if (activeProductPage) {
        setActiveRoute('product');
        window.location.hash = `#/product/${activeProductPage.id}`;
      }
      return;
    }
    setActiveProductPage(null);
    setActiveRoute(route);
    window.location.hash = `#/${route}`;
    window.scrollTo({ top: 0 });
  };

  const navigateToProduct = (product: Product) => {
    setActiveProductPage(product);
    setActiveRoute('product');
    window.location.hash = `#/product/${product.id}`;
  };

  const navigateHome = (scrollTargetId?: string) => {
    setActiveProductPage(null);
    setActiveRoute('home');
    if (window.location.hash.startsWith('#/')) {
      history.pushState(null, '', window.location.pathname + window.location.search);
    }
    if (scrollTargetId) {
      setTimeout(() => {
        document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSignIn = (email: string, firstName?: string, lastName?: string) => {
    const derivedFirst =
      firstName || email.split('@')[0].replace(/[._-]/g, ' ').split(' ')[0] || 'Member';
    const capitalizedFirst = derivedFirst.charAt(0).toUpperCase() + derivedFirst.slice(1);
    const memberSince = new Date().toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
    setCustomer({
      firstName: capitalizedFirst,
      lastName: lastName || '',
      email,
      phone: '',
      memberSince,
      scentPreference: 'Fresh & Citrusy',
      newsletterSubscribed: false,
      addresses: [],
      wishlistIds: [],
    });
    setToastMessage(`Welcome, ${capitalizedFirst}`);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
    navigateToRoute('account');
  };

  const handleSignOut = () => {
    setCustomer(null);
    setToastMessage('Signed out');
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2400);
    navigateToRoute('login');
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setToastMessage(`Order ${order.orderNumber} confirmed`);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  };

  const handleReorder = (order: OrderRecord) => {
    setCart((prev) => {
      const next = [...prev];
      order.items.forEach((orderItem) => {
        const key = `${orderItem.id}-${orderItem.variant}`;
        const existing = next.find((c) => c.key === key);
        if (existing) {
          existing.qty += orderItem.qty;
        } else {
          next.push({
            key,
            id: orderItem.id,
            name: orderItem.name,
            price: orderItem.price,
            variant: orderItem.variant,
            qty: orderItem.qty,
          });
        }
      });
      return next;
    });
    setToastMessage(`${order.orderNumber} items added to bag`);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2800);
    setIsCartOpen(true);
  };

  const addToCart = (
    id: string,
    name: string,
    price: number,
    variant: string,
    qtyToAdd = 1
  ) => {
    const key = `${id}-${variant}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + qtyToAdd } : item
        );
      }
      return [...prev, { key, id, name, price, variant, qty: qtyToAdd }];
    });

    // Exaggerated feedback: replay bag boing + ring burst + floating toast
    setCartPulse(false);
    window.requestAnimationFrame(() => {
      setCartPulse(true);
    });
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => setCartPulse(false), 580);

    setAddedKey(id);
    if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setAddedKey(null), 950);

    setToastMessage(`+${qtyToAdd} ${name} (${variant}) added`);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);

    setIsCartOpen(true);
  };

  const quickAddProduct = (product: Product) => {
    const firstVariant = product.variants[0];
    addToCart(
      product.id,
      product.shortName,
      firstVariant.price,
      firstVariant.size
    );
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const hasReviews = CUSTOMER_REVIEWS.length > 0;
  const activeReview = hasReviews ? CUSTOMER_REVIEWS[activeReviewIndex] : undefined;
  const averageRating = hasReviews
    ? (CUSTOMER_REVIEWS.reduce((sum, r) => sum + r.rating, 0) / CUSTOMER_REVIEWS.length).toFixed(2)
    : '0.00';
  const filteredReviews =
    reviewFilter === 'all'
      ? CUSTOMER_REVIEWS
      : CUSTOMER_REVIEWS.filter((r) => r.productGroup === reviewFilter);
  const giftPackProduct = FEATURED_SETS.find((p) => p.id === 'gift-pack')!;
  const discoveryKitProduct = FEATURED_SETS.find((p) => p.id === 'discovery-kit')!;

  const shopCategories = [
    {
      id: 'cat-edp',
      title: 'Eau de Parfum',
      subtitle: 'Woody Floral · Fresh Green · Amber Woody · 100 ml',
      priceLabel: 'From $89.00',
      actionLabel: 'Explore Scents',
      image: SIGNATURE_SCENTS[0].image,
      alt: 'ARCE Eau de Parfum 100 ml collection',
      secondaryImage: SIGNATURE_SCENTS[1].image,
      secondaryAlt: 'ARCE FORM 02 — Fig & Mineral 100 ml Eau de Parfum bottle',
      fallbackTitle: 'Eau de Parfum',
      onOpen: () => {
        const el = document.getElementById('worlds');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      },
      onAction: () => {
        const el = document.getElementById('worlds');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      id: discoveryKitProduct.id,
      title: 'Discovery Set',
      subtitle: '3 × 2 ml testers · Sample all three Forms',
      priceLabel: `$${discoveryKitProduct.price.toFixed(2)}`,
      actionLabel: 'Quick Add',
      image: discoveryKitProduct.image,
      alt: discoveryKitProduct.alt,
      secondaryImage: discoveryKitProduct.secondaryImage,
      secondaryAlt: discoveryKitProduct.secondaryAlt,
      fallbackTitle: discoveryKitProduct.shortName,
      onOpen: () => navigateToProduct(discoveryKitProduct),
      onAction: () => quickAddProduct(discoveryKitProduct),
    },
    {
      id: giftPackProduct.id,
      title: 'Gift Set',
      subtitle: '3 × 100 ml perfumes · Premium gift packaging',
      priceLabel: `$${giftPackProduct.price.toFixed(2)}`,
      actionLabel: 'View Gift Set',
      image: giftPackProduct.image,
      alt: giftPackProduct.alt,
      secondaryImage: giftPackProduct.secondaryImage,
      secondaryAlt: giftPackProduct.secondaryAlt,
      fallbackTitle: giftPackProduct.shortName,
      onOpen: () => navigateToProduct(giftPackProduct),
      onAction: () => navigateToProduct(giftPackProduct),
    },
    // Adding a 4th+ item here automatically switches Shop by Category into a horizontal scroll carousel.
  ];

  const selectReview = (idx: number, direction?: 'next' | 'prev') => {
    if (CUSTOMER_REVIEWS.length === 0) return;
    const nextIdx = (idx + CUSTOMER_REVIEWS.length) % CUSTOMER_REVIEWS.length;
    if (direction) {
      setReviewDirection(direction);
    } else if (nextIdx !== activeReviewIndex) {
      setReviewDirection(nextIdx > activeReviewIndex ? 'next' : 'prev');
    }
    setActiveReviewIndex(nextIdx);
  };

  const scrollSocialRight = () => {
    socialStripRef.current?.scrollBy({ left: 320, behavior: 'smooth' });
  };

  useEffect(() => {
    const track = scentsTrackRef.current;
    if (!track || activeRoute !== 'home') return;

    const updateScentsArrows = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      setCanScrollScentsPrev(track.scrollLeft > 4);
      setCanScrollScentsNext(track.scrollLeft < maxScroll - 4);
    };

    updateScentsArrows();
    track.addEventListener('scroll', updateScentsArrows, { passive: true });
    window.addEventListener('resize', updateScentsArrows, { passive: true });
    return () => {
      track.removeEventListener('scroll', updateScentsArrows);
      window.removeEventListener('resize', updateScentsArrows);
    };
  }, [activeRoute]);

  useEffect(() => {
    const track = categoriesTrackRef.current;
    if (!track || activeRoute !== 'home') {
      setCanScrollCategoriesPrev(false);
      setCanScrollCategoriesNext(false);
      return;
    }

    const updateCategoriesArrows = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      setCanScrollCategoriesPrev(track.scrollLeft > 4);
      setCanScrollCategoriesNext(track.scrollLeft < maxScroll - 4);
    };

    updateCategoriesArrows();
    track.addEventListener('scroll', updateCategoriesArrows, { passive: true });
    window.addEventListener('resize', updateCategoriesArrows, { passive: true });
    return () => {
      track.removeEventListener('scroll', updateCategoriesArrows);
      window.removeEventListener('resize', updateCategoriesArrows);
    };
  }, [activeRoute, shopCategories.length]);

  const scrollTrackByCard = (track: HTMLDivElement | null, dir: -1 | 1) => {
    if (!track) return;
    const firstCard = track.querySelector<HTMLElement>('.scents-carousel-item, .stage-card');
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || '16') || 16;
    const step = firstCard
      ? firstCard.getBoundingClientRect().width + gap
      : Math.max(280, Math.round(track.clientWidth * 0.9));
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const scrollScents = (dir: -1 | 1) => scrollTrackByCard(scentsTrackRef.current, dir);
  const scrollCategories = (dir: -1 | 1) => scrollTrackByCard(categoriesTrackRef.current, dir);

  const accentHoverClass = (accent?: Product['accentColor']) => {
    if (accent === 'moon-dust') return 'hover:text-moon-dust';
    if (accent === 'of-our-own') return 'hover:text-of-our-own';
    if (accent === 'nostalgia') return 'hover:text-nostalgia';
    return 'hover:text-light-secondary';
  };

  return (
    <>
      <GooeyPreloader />
      <div className="scroll-progress-bar" aria-hidden="true" />
      {activeRoute === 'product' && activeProductPage ? (
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#F5F3EE] flex items-center justify-center">
              <span className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant">
                Loading ARCE...
              </span>
            </div>
          }
        >
          <ProductPage
            product={activeProductPage}
            cartCount={cartCount}
            cartPulse={cartPulse}
            onBackHome={navigateHome}
            onSelectProduct={navigateToProduct}
            onAddToCart={addToCart}
            onOpenCart={() => setIsCartOpen(true)}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenEditorial={(topic) => setEditorialTopic(topic)}
            onOpenAbout={() => navigateToRoute('about')}
          />
        </Suspense>
      ) : activeRoute === 'about' ? (
        <Suspense
          fallback={
            <div className="min-h-screen bg-dark-surface flex items-center justify-center">
              <span className="font-mono text-mono-sm uppercase tracking-widest text-dark-on-surface-variant">
                Loading ARCE...
              </span>
            </div>
          }
        >
          <AboutPage
            cartCount={cartCount}
            cartPulse={cartPulse}
            isSignedIn={Boolean(customer)}
            onNavigate={navigateToRoute}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenCart={() => setIsCartOpen(true)}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
        </Suspense>
      ) : activeRoute === 'order-process' ? (
        <Suspense
          fallback={
            <div className="min-h-screen bg-light-surface flex items-center justify-center">
              <span className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant">
                Loading Order Process...
              </span>
            </div>
          }
        >
          <OrderProcessPage
            items={cart}
            cartCount={cartCount}
            cartPulse={cartPulse}
            isSignedIn={Boolean(customer)}
            customer={customer}
            onNavigate={navigateToRoute}
            onUpdateQty={updateCartQty}
            onRemoveItem={removeFromCart}
            onQuickAddProduct={quickAddProduct}
            onPlaceOrder={handlePlaceOrder}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenCart={() => setIsCartOpen(true)}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
        </Suspense>
      ) : activeRoute === 'login' ? (
        <Suspense
          fallback={
            <div className="min-h-screen bg-light-surface flex items-center justify-center">
              <span className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant">
                Loading ARCE...
              </span>
            </div>
          }
        >
          <LoginPage
            cartCount={cartCount}
            cartPulse={cartPulse}
            isSignedIn={Boolean(customer)}
            onNavigate={navigateToRoute}
            onSignIn={handleSignIn}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenCart={() => setIsCartOpen(true)}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
        </Suspense>
      ) : activeRoute === 'account' && customer ? (
        <Suspense
          fallback={
            <div className="min-h-screen bg-dark-surface flex items-center justify-center">
              <span className="font-mono text-mono-sm uppercase tracking-widest text-dark-on-surface-variant">
                Loading Profile...
              </span>
            </div>
          }
        >
          <AccountPage
            profile={customer}
            orders={orders}
            cartCount={cartCount}
            cartPulse={cartPulse}
            onNavigate={navigateToRoute}
            onSelectProduct={navigateToProduct}
            onQuickAddProduct={quickAddProduct}
            onReorder={handleReorder}
            onUpdateProfile={(next) => setCustomer(next)}
            onSignOut={handleSignOut}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenCart={() => setIsCartOpen(true)}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
        </Suspense>
      ) : (
        <div className="min-h-screen flex flex-col overflow-x-hidden bg-light-surface-container-lowest text-light-on-surface font-body antialiased selection:bg-light-primary selection:text-light-on-primary">
          {/* SECTION 01 & 02: OVERLAID MINIMAL HEADER + FULL-BLEED HERO CAMPAIGN */}
          <section
            id="top"
            className="relative w-full min-h-[560px] sm:min-h-[680px] lg:min-h-[760px] flex flex-col justify-between bg-light-primary overflow-hidden"
          >
            <ResilientImage
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              fallbackTitle="ARCE"
              darkFallback
              priority
              className="absolute inset-0 w-full h-full object-cover object-center parallax-hero-media"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-light-primary/65 via-light-primary/25 to-light-primary/85"
              aria-hidden="true"
            />

            {/* Overlaid Minimal Navigation */}
            <header className="relative z-20 w-full hero-header-drop">
              <div className="bg-light-primary/90 text-light-on-primary px-3 sm:px-page-margin py-gutter-xs text-center border-b border-light-on-primary/15">
                <p className="font-mono text-[10px] sm:text-mono-sm uppercase tracking-wider sm:tracking-widest">
                  Complimentary US Shipping Over $75 · Made in the Bronx, NY
                </p>
              </div>

              <div className="max-w-[1440px] mx-auto px-4 sm:px-page-margin h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-8 text-light-on-primary">
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(true)}
                    aria-label="Open navigation menu"
                    className="md:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 text-light-on-primary hover:opacity-75 transition-opacity"
                  >
                    <Menu className="w-5 h-5" />
                  </button>
                  <a
                    href="#top"
                    className="font-title text-title-lg uppercase tracking-widest whitespace-nowrap shrink-0"
                  >
                    ARCE
                  </a>
                </div>

                <nav
                  aria-label="Primary"
                  className="hidden md:flex items-center justify-center gap-gutter-md"
                >
                  <span className="text-light-on-primary/40 font-mono text-mono-sm" aria-hidden="true">
                    |
                  </span>
                  <a
                    href="#worlds"
                    className="nav-link-snappy font-mono text-mono-sm uppercase tracking-widest hover:opacity-85 whitespace-nowrap shrink-0"
                  >
                    Scents
                  </a>
                  <span className="text-light-on-primary/40 font-mono text-mono-sm" aria-hidden="true">
                    |
                  </span>
                  <a
                    href="#discovery-kit"
                    className="nav-link-snappy font-mono text-mono-sm uppercase tracking-widest hover:opacity-85 whitespace-nowrap shrink-0"
                  >
                    Discover
                  </a>
                  <span className="text-light-on-primary/40 font-mono text-mono-sm" aria-hidden="true">
                    |
                  </span>
                  <button
                    type="button"
                    onClick={() => navigateToRoute('about')}
                    className="nav-link-snappy font-mono text-mono-sm uppercase tracking-widest hover:opacity-85 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    About Us
                  </button>
                  <span className="text-light-on-primary/40 font-mono text-mono-sm" aria-hidden="true">
                    |
                  </span>
                  <a
                    href="#community"
                    className="nav-link-snappy font-mono text-mono-sm uppercase tracking-widest hover:opacity-85 whitespace-nowrap shrink-0"
                  >
                    Journal
                  </a>
                  <span className="text-light-on-primary/40 font-mono text-mono-sm" aria-hidden="true">
                    |
                  </span>
                  <a
                    href="#best-sellers"
                    className="nav-link-snappy font-mono text-mono-sm uppercase tracking-widest hover:opacity-85 whitespace-nowrap shrink-0"
                  >
                    Shop
                  </a>
                  <span className="text-light-on-primary/40 font-mono text-mono-sm" aria-hidden="true">
                    |
                  </span>
                </nav>

                <div className="flex items-center justify-end gap-gutter-sm shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(true)}
                    aria-label="Search fragrances"
                    className="btn-snappy inline-flex items-center justify-center w-10 h-10 text-light-on-primary hover:opacity-85 cursor-pointer"
                  >
                    <Search className="w-[18px] h-[18px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToRoute(customer ? 'account' : 'login')}
                    aria-label={customer ? 'Open customer profile' : 'Sign in'}
                    className="btn-snappy inline-flex items-center justify-center w-10 h-10 text-light-on-primary hover:opacity-85 cursor-pointer"
                  >
                    <User className="w-[18px] h-[18px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    aria-label="Open shopping bag"
                    className={`btn-snappy cart-trigger inline-flex items-center justify-center gap-gutter-xs px-gutter-sm h-10 text-light-on-primary hover:opacity-90 cursor-pointer ${
                      cartPulse ? 'is-pulsing' : ''
                    }`}
                  >
                    <span className="cart-icon-wrap inline-flex items-center gap-gutter-xs">
                      <ShoppingBag className="w-[18px] h-[18px]" />
                      <span className="font-mono text-mono-sm tabular-nums">{cartCount}</span>
                    </span>
                  </button>
                </div>
              </div>
            </header>

            {/* Hero Bottom Editorial Lockup */}
            <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-page-margin pb-10 sm:pb-section-md pt-16 sm:pt-section-lg grid grid-cols-1 lg:grid-cols-12 items-end gap-gutter-lg text-light-on-primary">
              <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-gutter-md">
                <h1 className="hero-pose-1 font-display text-display-xl uppercase text-balance">
                  There&apos;s a world on the other side.
                </h1>
                <div className="hero-pose-2 flex flex-wrap items-center gap-2.5 sm:gap-gutter-md pt-gutter-xs">
                  <a
                    href="#worlds"
                    className="btn-snappy inline-flex items-center justify-center gap-2 sm:gap-gutter-sm bg-light-surface text-light-on-surface px-4 py-2.5 sm:px-gutter-xl sm:py-gutter-md rounded-none uppercase tracking-wider sm:tracking-widest hover:bg-light-surface-container-high whitespace-nowrap shrink-0"
                  >
                    <span className="font-label text-[11px] sm:text-label-lg">Explore Our Scents</span>
                    <ArrowForward className="w-3.5 h-3.5 sm:w-4 sm:h-4 arrow-kick" />
                  </a>
                  <button
                    type="button"
                    onClick={() => navigateToRoute('about')}
                    className="btn-snappy inline-flex items-center justify-center border border-light-on-primary bg-transparent text-light-on-primary px-4 py-2.5 sm:px-gutter-xl sm:py-gutter-md rounded-none uppercase tracking-wider sm:tracking-widest hover:bg-light-primary/60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="font-label text-[11px] sm:text-label-lg">About Us</span>
                  </button>
                </div>
              </div>
              <div className="hero-pose-3 hidden lg:block lg:col-span-4 lg:col-start-9 lg:text-right">
                <p className="font-mono text-mono-sm uppercase tracking-widest text-light-on-primary-container text-pretty">
                  Fragrance, Given Form. The Forms Collection — Eau de Parfum crafted with quiet precision.
                </p>
              </div>
            </div>
          </section>

          <main className="flex-1">
            {/* SECTION 04: MEET THE AWARD-WINNING SCENTS */}
            <section
              id="worlds"
              className="bg-light-surface-container-lowest py-12 sm:py-16 lg:py-section-lg border-b border-light-outline-variant"
            >
              <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin flex flex-col gap-6 sm:gap-gutter-xl">
                <div
                  className={`flex items-end gap-3 sm:gap-4 ${
                    SIGNATURE_SCENTS.length > 3
                      ? 'justify-between'
                      : 'justify-between md:justify-center md:text-center'
                  }`}
                  data-reveal="up"
                >
                  <h2 className="font-headline text-headline-md sm:text-headline-lg uppercase text-light-on-surface tracking-tight text-balance">
                    Meet the Award-Winning Scents
                  </h2>
                  <div
                    className={`flex items-center gap-2 shrink-0 ${
                      SIGNATURE_SCENTS.length > 3 ? '' : 'md:hidden'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => scrollScents(-1)}
                      disabled={!canScrollScentsPrev}
                      aria-label="Scroll scents left"
                      className="circle-snappy w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary cursor-pointer"
                    >
                      <ArrowBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollScents(1)}
                      disabled={!canScrollScentsNext}
                      aria-label="Scroll scents right"
                      className="circle-snappy w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary cursor-pointer"
                    >
                      <ArrowForward className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={scentsTrackRef}
                  className={`${
                    SIGNATURE_SCENTS.length > 3
                      ? 'scents-carousel'
                      : 'scents-mobile-carousel'
                  } stage-group`}
                >
                  {SIGNATURE_SCENTS.map((scent, idx) => {
                    const isAdded = addedKey === scent.id;
                    return (
                      <article
                        key={scent.id}
                        data-reveal="bottle"
                        style={delayStyle(Math.min(idx, 3) * 80)}
                        className={`${
                          SIGNATURE_SCENTS.length > 3 ? 'scents-carousel-item ' : ''
                        }stage-card flex flex-col items-center text-center group`}
                      >
                        <button
                          type="button"
                          onClick={() => navigateToProduct(scent)}
                          className="bottle-elastic-trigger py-gutter-sm sm:py-gutter-md flex items-center justify-center w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary"
                          aria-label={`View ${scent.name} product page`}
                        >
                          <div
                            className={`product-hover-swap w-48 h-48 sm:w-72 sm:h-72 lg:w-80 lg:h-80 ${
                              scent.secondaryImage ? 'has-secondary' : ''
                            }`}
                          >
                            <ResilientImage
                              src={scent.image}
                              alt={scent.alt}
                              fallbackTitle={scent.shortName}
                              className="w-full h-full object-contain bottle-elastic product-hover-swap__primary"
                            />
                            {scent.secondaryImage && (
                              <ResilientImage
                                src={scent.secondaryImage}
                                alt={scent.secondaryAlt || `${scent.name} alternate view`}
                                fallbackTitle={scent.shortName}
                                className="object-contain product-hover-swap__secondary"
                              />
                            )}
                          </div>
                        </button>
                        <div className="flex flex-col items-center gap-gutter-xs pt-gutter-md">
                          <button
                            type="button"
                            onClick={() => navigateToProduct(scent)}
                            className="follow-item follow-delay-1 font-title font-semibold text-title-md uppercase tracking-wider text-light-on-surface hover:underline underline-offset-4 cursor-pointer"
                          >
                            {scent.name}
                          </button>
                          <p className="follow-item follow-delay-2 font-mono text-mono-sm uppercase text-light-on-surface-variant">
                            {scent.subtitle}
                          </p>
                          <div className="follow-item follow-delay-3 flex items-center gap-gutter-md pt-gutter-xs">
                            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                              ${scent.price.toFixed(2)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                addToCart(scent.id, scent.shortName, scent.price, scent.defaultVariant)
                              }
                              className={`btn-snappy inline-flex items-center gap-1 font-mono text-mono-sm uppercase tracking-widest text-light-on-surface underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                                isAdded ? 'is-added text-of-our-own' : accentHoverClass(scent.accentColor)
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-3.5 h-3.5 check-burst-in" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <>
                                  <span>Quick Add {scent.defaultVariant}</span>
                                  <span className="arrow-kick inline-block">→</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* EDITORIAL MARQUEE BANNER */}
            <section
              aria-label="Brand ethos"
              className="relative z-20 py-gutter-xl bg-light-surface-container-low border-b border-light-outline-variant overflow-x-clip"
            >
              <div className="editorial-ribbon bg-dark-surface text-light-on-primary flex items-center overflow-hidden">
                <div className="marquee-track items-center">
                  <div className="flex items-center gap-gutter-xl pr-gutter-xl shrink-0">
                    <span className="font-display italic text-headline-sm md:text-headline-md uppercase tracking-wider whitespace-nowrap">
                      MADE WITH INTENTION ✳ WORN BY ALL ✳ SCENT WITHOUT BOUNDARIES ✳ MADE IN NYC ✳
                    </span>
                    <span className="font-display italic text-headline-sm md:text-headline-md uppercase tracking-wider whitespace-nowrap">
                      MADE WITH INTENTION ✳ WORN BY ALL ✳ SCENT WITHOUT BOUNDARIES ✳ MADE IN NYC ✳
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-gutter-xl pr-gutter-xl shrink-0"
                    aria-hidden="true"
                  >
                    <span className="font-display italic text-headline-sm md:text-headline-md uppercase tracking-wider whitespace-nowrap">
                      MADE WITH INTENTION ✳ WORN BY ALL ✳ SCENT WITHOUT BOUNDARIES ✳ MADE IN NYC ✳
                    </span>
                    <span className="font-display italic text-headline-sm md:text-headline-md uppercase tracking-wider whitespace-nowrap">
                      MADE WITH INTENTION ✳ WORN BY ALL ✳ SCENT WITHOUT BOUNDARIES ✳ MADE IN NYC ✳
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 03: GIFT PACK FEATURE (ASYMMETRIC SPLIT) */}
            <section
              id="gift-pack"
              className="cv-auto bg-light-surface-container-low border-b border-light-outline-variant"
            >
              <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 lg:min-h-[600px] items-stretch">
                <button
                  type="button"
                  onClick={() => navigateToProduct(giftPackProduct)}
                  aria-label="View ARCE — The Signature Gift Set product page"
                  className="lg:col-span-8 relative overflow-hidden bg-light-surface-container min-h-[260px] sm:min-h-[340px] lg:min-h-full block w-full text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-light-primary"
                  data-reveal="left"
                >
                  <ResilientImage
                    src={GIFT_PACK_IMAGE.src}
                    alt={GIFT_PACK_IMAGE.alt}
                    fallbackTitle="ARCE — The Signature Gift Set"
                    className="w-full h-full object-cover object-center parallax-drift-slow transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </button>
                <div
                  className="lg:col-span-4 p-5 sm:p-gutter-xl flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-light-outline-variant bg-light-surface-container-low"
                  data-reveal="right"
                  style={delayStyle(90)}
                >
                  <div className="flex flex-col gap-gutter-md">
                    <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                      005 · Gift Set · 3 × 100 ml
                    </span>
                    <h2 className="font-headline text-headline-md uppercase text-light-on-surface text-balance">
                      ARCE — The Signature Gift Set
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed text-pretty">
                      The complete ARCE fragrance experience, beautifully brought together in one
                      signature collection. Includes full-size FORM 01, FORM 02 and FORM 03 (100 ml
                      each) in premium gift packaging.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-end justify-between pt-gutter-lg sm:pt-gutter-xl gap-4">
                    <div className="flex items-end gap-gutter-sm">
                      <span className="writing-vertical font-display text-headline-lg sm:text-display-lg uppercase tracking-widest text-light-on-surface leading-none">
                        GIFT SET
                      </span>
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant pb-gutter-xs tabular-nums">
                        $249.00 · 3 × 100 ml
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateToProduct(giftPackProduct)}
                      className="btn-snappy inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary px-5 sm:px-gutter-lg py-3.5 sm:py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-primary-container whitespace-nowrap shrink-0 cursor-pointer w-full sm:w-auto"
                    >
                      <span className="font-mono text-mono-sm">Shop Gift Set</span>
                      <ArrowForward className="w-4 h-4 arrow-kick" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 05: DISCOVERY KIT (ARCHITECTURAL SPLIT) */}
            <section
              id="discovery-kit"
              className="cv-auto bg-light-surface-container-lowest border-b border-light-outline-variant"
            >
              <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div
                  data-reveal="left"
                  className="order-2 lg:order-1 lg:col-span-5 p-6 sm:p-page-margin flex flex-col justify-between gap-gutter-lg border-t lg:border-t-0 lg:border-r border-light-outline-variant"
                >
                  <div className="flex flex-col gap-gutter-md">
                    <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                      004 · ARCE — The Discovery Set · 3 × 2 ml
                    </span>
                    <h2 className="font-headline text-headline-lg uppercase text-light-on-surface text-balance">
                      Three fragrances. Three different expressions.
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      Find the one that feels like you. Experience FORM 01 (Cedar &amp; Iris),
                      FORM 02 (Fig &amp; Mineral), and FORM 03 (Amber &amp; Smoke) in 2 ml testers
                      before choosing your full-size favourite.
                    </p>
                  </div>
                  <div className="flex flex-col gap-gutter-md pt-gutter-lg border-t border-light-outline-variant">
                    <div className="flex items-baseline justify-between">
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                        3 × 2 ml Testers
                      </span>
                      <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                        $24.00
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => quickAddProduct(discoveryKitProduct)}
                      className="btn-snappy w-full bg-light-primary text-light-on-primary py-gutter-md px-gutter-xl rounded-none uppercase tracking-widest hover:bg-light-primary-container cursor-pointer"
                    >
                      <span className="font-label text-label-lg">Add Discovery Set — $24</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsQuizOpen(true)}
                      className="btn-snappy self-start inline-flex items-center gap-1 font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant underline underline-offset-4 hover:text-light-on-surface cursor-pointer"
                    >
                      <span>Or take the Scent Finder Quiz</span>
                      <span className="arrow-kick inline-block">→</span>
                    </button>
                  </div>
                </div>
                <div
                  data-reveal="bottle"
                  style={delayStyle(100)}
                  className="order-1 lg:order-2 lg:col-span-7 bg-light-surface-container-lowest p-6 sm:p-gutter-xl flex items-center justify-center"
                >
                  <button
                    type="button"
                    onClick={() => navigateToProduct(discoveryKitProduct)}
                    className="bottle-elastic-trigger w-full flex items-center justify-center cursor-pointer group"
                    aria-label="Inspect ARCE — The Discovery Set product page"
                  >
                    <ResilientImage
                      src={DISCOVERY_KIT_IMAGE.src}
                      alt={DISCOVERY_KIT_IMAGE.alt}
                      fallbackTitle="ARCE — The Discovery Set (3 × 2 ml)"
                      className="w-full max-h-[420px] object-contain bottle-elastic"
                    />
                  </button>
                </div>
              </div>
            </section>

            {/* SECTION 06: FOUNDER STORY */}
            <section
              id="founder"
              className="cv-auto relative border-b border-light-outline-variant bg-dark-surface overflow-hidden"
            >
              <div className="relative w-full lg:aspect-[22/10] min-h-[440px] sm:min-h-[520px] flex items-center justify-center">
                <ResilientImage
                  src={FOUNDER_IMAGE.src}
                  alt={FOUNDER_IMAGE.alt}
                  fallbackTitle="Keta Burke-Williams"
                  darkFallback
                  className="absolute inset-0 w-full h-full object-cover object-center parallax-drift-slow"
                />
                <div className="absolute inset-0 bg-dark-surface/50" aria-hidden="true" />
                <div
                  data-reveal="up"
                  className="relative z-10 h-full max-w-[1440px] mx-auto px-5 sm:px-page-margin py-16 flex flex-col items-center justify-center text-center gap-gutter-md"
                >
                  <h2 className="font-display text-display-lg uppercase text-light-surface text-balance">
                    Behind the bottle
                  </h2>
                  <p className="font-mono text-title-md uppercase tracking-widest text-light-surface text-balance">
                    A world we build for all of us
                  </p>
                  <div className="pt-gutter-sm">
                    <button
                      type="button"
                      onClick={() => navigateToRoute('about')}
                      className="btn-snappy inline-flex items-center gap-gutter-sm bg-light-surface text-light-on-surface px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-surface-container whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span className="font-label text-label-lg">About Us</span>
                      <ArrowForward className="w-4 h-4 arrow-kick" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 07: FOUR-PILLAR BRAND VALUES STRIP */}
            <section
              id="outside-perfumes-strip"
              className="cv-auto bg-light-surface-variant border-b border-light-outline-variant py-12 sm:py-section-md"
            >
              <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-gutter-xl text-center">
                <div
                  data-reveal="up"
                  style={delayStyle(0)}
                  className="pillar-item flex flex-col items-center gap-gutter-sm"
                >
                  <svg
                    className="pillar-icon w-8 h-8 text-light-on-surface"
                    viewBox="0 0 32 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path
                      d="M7 28V5M7 6h16v10H7M11 6v5h5V6M7 11h16M16 13.5h7"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                    />
                  </svg>
                  <h3 className="font-title text-title-md uppercase tracking-wider text-light-on-surface">
                    Made in the USA
                  </h3>
                  <p className="font-mono text-mono-sm uppercase text-light-on-surface-variant text-balance">
                    Crafted in New York City.
                  </p>
                </div>

                <div
                  data-reveal="up"
                  style={delayStyle(75)}
                  className="pillar-item flex flex-col items-center gap-gutter-sm"
                >
                  <svg
                    className="pillar-icon w-8 h-8 text-light-on-surface"
                    viewBox="0 0 32 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 15c-1.5-4-1-9 1-10s2.5 4 2.5 8M20 15c1.5-4 1-9-1-10s-2.5 4-2.5 8"
                      strokeLinecap="round"
                    />
                    <ellipse cx="16" cy="20" rx="5.5" ry="5" />
                    <circle cx="14" cy="19" r="0.8" fill="currentColor" stroke="none" />
                    <circle cx="18" cy="19" r="0.8" fill="currentColor" stroke="none" />
                    <path d="M15 21.5h2" strokeLinecap="round" />
                  </svg>
                  <h3 className="font-title text-title-md uppercase tracking-wider text-light-on-surface">
                    Cruelty-Free
                  </h3>
                  <p className="font-mono text-mono-sm uppercase text-light-on-surface-variant text-balance">
                    Never tested on animals.
                  </p>
                </div>

                <div
                  data-reveal="up"
                  style={delayStyle(150)}
                  className="pillar-item flex flex-col items-center gap-gutter-sm"
                >
                  <svg
                    className="pillar-icon w-8 h-8 text-light-on-surface"
                    viewBox="0 0 32 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M16 26c-5.5-2.5-8-7.5-8-13 0-4.5 3.5-7.5 8-9 4.5 1.5 8 4.5 8 9 0 5.5-2.5 10.5-8 13Z" />
                    <path
                      d="M16 4v24M16 12l4-3M16 17l-4-3M16 21l4-3"
                      strokeLinecap="round"
                    />
                  </svg>
                  <h3 className="font-title text-title-md uppercase tracking-wider text-light-on-surface">
                    Vegan-Friendly
                  </h3>
                  <p className="font-mono text-mono-sm uppercase text-light-on-surface-variant text-balance">
                    No animal ingredients.
                  </p>
                </div>

                <div
                  data-reveal="up"
                  style={delayStyle(225)}
                  className="pillar-item flex flex-col items-center gap-gutter-sm"
                >
                  <svg
                    className="pillar-icon w-8 h-8 text-light-on-surface"
                    viewBox="0 0 32 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M16 14.5c-1.8-2.2-5-1.5-5 1.3 0 2.5 5 5.2 5 5.2s5-2.7 5-5.2c0-2.8-3.2-3.5-5-1.3Z" />
                    <path
                      d="M6 19c0 4.5 4.5 7 10 7s10-2.5 10-7l-2.5-1.5c-1 2.5-4 4-7.5 4s-6.5-1.5-7.5-4L6 19Z"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <h3 className="font-title text-title-md uppercase tracking-wider text-light-on-surface">
                    Small Batch
                  </h3>
                  <p className="font-mono text-mono-sm uppercase text-light-on-surface-variant text-balance">
                    Hand-poured in limited runs.
                  </p>
                </div>
              </div>
            </section>

            {/* SECTION 08: SHOP BY CATEGORY (THE FORMS COLLECTION) */}
            <section
              id="best-sellers"
              className="cv-auto bg-light-surface-container-lowest py-12 sm:py-16 lg:py-section-lg border-b border-light-outline-variant"
            >
              <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin flex flex-col gap-6 sm:gap-gutter-xl">
                <div
                  data-reveal="up"
                  className="flex items-end justify-between gap-3 sm:gap-4 border-b border-light-outline-variant pb-gutter-md"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant block mb-gutter-xs">
                      The Forms Collection
                    </span>
                    <h2 className="font-headline text-headline-md sm:text-headline-lg uppercase text-light-on-surface">
                      Shop by Category
                    </h2>
                  </div>
                  <div
                    className={`flex items-center gap-2 shrink-0 ${
                      shopCategories.length > 3 ? '' : 'md:hidden'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => scrollCategories(-1)}
                      disabled={!canScrollCategoriesPrev}
                      aria-label="Scroll categories left"
                      className="circle-snappy w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary cursor-pointer"
                    >
                      <ArrowBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollCategories(1)}
                      disabled={!canScrollCategoriesNext}
                      aria-label="Scroll categories right"
                      className="circle-snappy w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary cursor-pointer"
                    >
                      <ArrowForward className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={categoriesTrackRef}
                  className={`${
                    shopCategories.length > 3
                      ? 'scents-carousel'
                      : 'scents-mobile-carousel'
                  } stage-group`}
                >
                  {shopCategories.map((cat, idx) => {
                    const isAdded = addedKey === cat.id;
                    return (
                      <article
                        key={cat.id}
                        data-reveal="bottle"
                        style={delayStyle(Math.min(idx, 3) * 95)}
                        className={`${
                          shopCategories.length > 3 ? 'scents-carousel-item ' : ''
                        }stage-card flex flex-col gap-gutter-sm sm:gap-gutter-md group`}
                      >
                        <button
                          type="button"
                          onClick={cat.onOpen}
                          className="bottle-elastic-trigger aspect-square max-h-[240px] sm:max-h-none flex items-center justify-center p-gutter-sm sm:p-gutter-md cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary"
                          aria-label={`View ${cat.title}`}
                        >
                          <div
                            className={`product-hover-swap w-48 h-48 sm:w-72 sm:h-72 lg:w-80 lg:h-80 ${
                              cat.secondaryImage ? 'has-secondary' : ''
                            }`}
                          >
                            <ResilientImage
                              src={cat.image}
                              alt={cat.alt}
                              fallbackTitle={cat.fallbackTitle}
                              className="w-full h-full object-contain bottle-elastic product-hover-swap__primary"
                            />
                            {cat.secondaryImage && (
                              <ResilientImage
                                src={cat.secondaryImage}
                                alt={cat.secondaryAlt || `${cat.title} alternate view`}
                                fallbackTitle={cat.fallbackTitle}
                                className="object-contain product-hover-swap__secondary"
                              />
                            )}
                          </div>
                        </button>
                        <div className="flex flex-col gap-gutter-xs text-center items-center">
                          <button
                            type="button"
                            onClick={cat.onOpen}
                            className="follow-item follow-delay-1 font-title text-title-lg uppercase text-light-on-surface hover:underline underline-offset-4 cursor-pointer"
                          >
                            {cat.title}
                          </button>
                          <p className="follow-item follow-delay-2 font-body text-body-sm text-light-on-surface-variant">
                            {cat.subtitle}
                          </p>
                          <div className="follow-item follow-delay-3 flex items-center gap-gutter-md pt-1">
                            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                              {cat.priceLabel}
                            </span>
                            <button
                              type="button"
                              onClick={cat.onAction}
                              className={`btn-snappy inline-flex items-center gap-1 font-mono text-mono-sm uppercase tracking-widest text-light-on-surface underline underline-offset-4 hover:text-light-secondary whitespace-nowrap shrink-0 cursor-pointer ${
                                isAdded ? 'is-added text-of-our-own' : ''
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-3.5 h-3.5 check-burst-in" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <>
                                  <span>{cat.actionLabel}</span>
                                  <span className="arrow-kick inline-block">→</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* CUSTOMER REVIEWS SECTION */}
            <section id="reviews" className="cv-auto border-b border-light-outline-variant overflow-hidden">
              <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[420px]">
                {/* Left Dark Panel */}
                <div
                  data-reveal="left"
                  className="lg:col-span-4 bg-dark-surface text-dark-on-surface p-6 sm:p-page-margin flex flex-col justify-between gap-gutter-xl overflow-hidden"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span
                      key={`mark-${activeReviewIndex}`}
                      className="review-quotemark-pop font-display text-display-xl leading-none text-dark-on-surface select-none"
                      aria-hidden="true"
                    >
                      “
                    </span>
                    {hasReviews && (
                      <span className="font-mono text-mono-sm uppercase tracking-widest text-dark-on-surface-variant tabular-nums pt-2">
                        {String(activeReviewIndex + 1).padStart(2, '0')} /{' '}
                        {String(CUSTOMER_REVIEWS.length).padStart(2, '0')}
                      </span>
                    )}
                  </div>

                  {activeReview ? (
                    <div key={`meta-${activeReviewIndex}`} className="flex flex-col gap-2 review-meta-swap border-t border-dark-outline-variant pt-gutter-md">
                      <div
                        className="flex items-center gap-0.5 text-dark-on-surface"
                        aria-label={`${activeReview.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((starNum) =>
                          activeReview.rating >= starNum ? (
                            <Star key={starNum} className="w-3.5 h-3.5 fill-current" />
                          ) : activeReview.rating >= starNum - 0.5 ? (
                            <StarHalf key={starNum} className="w-3.5 h-3.5 fill-current" />
                          ) : null
                        )}
                      </div>
                      <span className="font-title text-title-lg text-dark-on-surface">
                        {activeReview.author}
                      </span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant">
                        {activeReview.meta}
                      </span>
                    </div>
                  ) : (
                    <div className="border-t border-dark-outline-variant pt-gutter-md">
                      <span className="font-mono text-mono-sm uppercase tracking-widest text-dark-on-surface-variant">
                        Customer Voices
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Warm Editorial Panel */}
                <div
                  data-reveal="right"
                  style={delayStyle(80)}
                  className="lg:col-span-8 bg-light-surface-variant text-light-on-surface p-6 sm:p-page-margin flex flex-col justify-between gap-gutter-xl overflow-hidden"
                >
                  {activeReview ? (
                    <>
                      <div className="flex flex-col gap-gutter-lg">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-gutter-md">
                          <div className="flex flex-wrap items-center gap-gutter-md">
                            <div
                              className="flex items-center gap-gutter-xs text-light-on-surface"
                              aria-label={`${averageRating} out of 5 stars`}
                            >
                              <Star className="w-4 h-4 fill-current" />
                              <Star className="w-4 h-4 fill-current" />
                              <Star className="w-4 h-4 fill-current" />
                              <Star className="w-4 h-4 fill-current" />
                              <StarHalf className="w-4 h-4 fill-current" />
                            </div>
                            <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                              {averageRating} / 5
                            </span>
                            <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant tabular-nums">
                              {CUSTOMER_REVIEWS.length} Customer Reviews
                            </span>
                          </div>

                          <div className="flex items-center gap-gutter-sm">
                            <button
                              type="button"
                              aria-label="Previous customer review"
                              onClick={() => selectReview(activeReviewIndex - 1, 'prev')}
                              className="btn-snappy w-10 h-10 border border-light-outline-variant bg-transparent inline-flex items-center justify-center text-light-on-surface hover:border-light-primary cursor-pointer"
                            >
                              <ArrowBack className="w-4 h-4 arrow-kick-left" />
                            </button>
                            <button
                              type="button"
                              aria-label="Next customer review"
                              onClick={() => selectReview(activeReviewIndex + 1, 'next')}
                              className="btn-snappy inline-flex items-center gap-gutter-xs h-10 px-gutter-md border border-light-primary bg-light-primary text-light-on-primary uppercase tracking-widest hover:bg-light-primary-container whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span className="font-mono text-mono-sm">Next</span>
                              <ArrowForward className="w-4 h-4 arrow-kick" />
                            </button>
                          </div>
                        </div>

                        <blockquote
                          key={`quote-${activeReviewIndex}`}
                          className={`${
                            reviewDirection === 'next' ? 'review-swap-next' : 'review-swap-prev'
                          } font-headline text-headline-lg text-light-on-surface leading-snug text-pretty`}
                        >
                          {activeReview.quote}
                        </blockquote>
                      </div>

                      <div className="flex flex-col gap-gutter-md pt-gutter-lg">
                        <div
                          className="flex gap-gutter-lg overflow-x-auto pb-1"
                          role="tablist"
                          aria-label="Customer reviews"
                        >
                          {CUSTOMER_REVIEWS.map((review, idx) => {
                            const active = idx === activeReviewIndex;
                            return (
                              <button
                                key={review.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => selectReview(idx)}
                                className={`review-tab-btn text-left pt-gutter-sm border-t border-light-outline-variant transition-colors cursor-pointer shrink-0 min-w-[160px] ${
                                  active
                                    ? 'text-light-on-surface'
                                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                                }`}
                              >
                                <span className="font-mono text-mono-sm uppercase tracking-wider block whitespace-nowrap">
                                  {review.productLabel}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            aria-expanded={showAllReviews}
                            aria-controls="all-reviews-panel"
                            onClick={() => setShowAllReviews((prev) => !prev)}
                            className="btn-snappy font-mono text-mono-sm uppercase tracking-widest text-light-on-surface underline underline-offset-4 hover:text-light-secondary cursor-pointer"
                          >
                            {showAllReviews
                              ? 'Hide All Reviews'
                              : `View All ${CUSTOMER_REVIEWS.length} Reviews`}
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col justify-center gap-3 min-h-[220px]">
                      <h2 className="font-headline text-headline-lg text-light-on-surface leading-snug text-pretty">
                        No customer reviews yet.
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant max-w-[46ch]">
                        Genuine customer reviews will appear here once published.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {hasReviews && showAllReviews && (
                <div
                  id="all-reviews-panel"
                  className="bg-light-surface-container-low border-t border-light-outline-variant"
                >
                  <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-gutter-md">
                      <span className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant">
                        Showing {filteredReviews.length} of {CUSTOMER_REVIEWS.length} Reviews
                      </span>
                      <div className="flex flex-wrap items-center gap-gutter-md" role="group" aria-label="Filter reviews by fragrance">
                        {(
                          [
                            ['all', 'All'],
                            ['form-01', 'FORM 01'],
                            ['form-02', 'FORM 02'],
                            ['form-03', 'FORM 03'],
                            ['sets', 'Sets'],
                          ] as const
                        ).map(([value, label]) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setReviewFilter(value)}
                            className={`font-mono text-mono-sm uppercase tracking-wider pb-1 border-b-2 transition-colors cursor-pointer ${
                              reviewFilter === value
                                ? 'border-light-primary text-light-on-surface'
                                : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                      {filteredReviews.map((review) => (
                        <article
                          key={review.id}
                          className="bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md"
                        >
                          <div className="flex flex-col gap-gutter-sm">
                            <div
                              className="flex items-center gap-0.5 text-light-on-surface"
                              aria-label={`${review.rating} out of 5 stars`}
                            >
                              {[1, 2, 3, 4, 5].map((starNum) =>
                                review.rating >= starNum ? (
                                  <Star key={starNum} className="w-3.5 h-3.5 fill-current" />
                                ) : review.rating >= starNum - 0.5 ? (
                                  <StarHalf key={starNum} className="w-3.5 h-3.5 fill-current" />
                                ) : null
                              )}
                            </div>
                            <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                              {review.quote}
                            </p>
                          </div>
                          <div className="flex flex-col gap-0.5 border-t border-light-outline-variant pt-gutter-sm">
                            <span className="font-title text-title-md text-light-on-surface">
                              {review.author}
                            </span>
                            <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                              {review.meta}
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION 09: FOLLOW ALONG — @ARCE.NYC */}
            <section
              id="community"
              className="cv-auto relative bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden"
            >
              <div
                ref={socialStripRef}
                className="grid grid-flow-col auto-cols-[50%] md:auto-cols-[16.666667%] overflow-x-auto scroll-smooth"
              >
                {COMMUNITY_TILES.map((tile) => {
                  if (tile.type === 'cta') {
                    return (
                      <a
                        key={tile.id}
                        href={tile.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aspect-square bg-of-our-own text-on-of-our-own p-gutter-lg flex items-center justify-center text-center hover:opacity-95 transition-opacity"
                      >
                        <span className="font-title font-semibold text-title-md uppercase tracking-wider leading-snug">
                          Follow Along —
                          <br />
                          @arce.nyc
                        </span>
                      </a>
                    );
                  }

                  if (tile.type === 'press') {
                    return (
                      <a
                        key={tile.id}
                        href={tile.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative aspect-square overflow-hidden bg-dark-surface group"
                      >
                        <ResilientImage
                          src={tile.image!}
                          alt={tile.alt!}
                          fallbackTitle={tile.kicker}
                          darkFallback
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-dark-surface/40" aria-hidden="true" />
                        <Collections className="w-4 h-4 absolute top-gutter-sm right-gutter-sm text-light-on-primary" />
                        <div className="absolute inset-4 flex flex-col items-center justify-center text-center">
                          <div className="bg-light-surface-container-lowest text-light-on-surface p-gutter-sm shadow-sm">
                            <span className="font-mono text-mono-sm uppercase font-semibold block mb-gutter-xs">
                              {tile.kicker}
                            </span>
                            <p className="font-body text-body-sm leading-tight">{tile.caption}</p>
                          </div>
                        </div>
                      </a>
                    );
                  }

                  if (tile.type === 'video') {
                    return (
                      <a
                        key={tile.id}
                        href={tile.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative aspect-square overflow-hidden bg-dark-surface group"
                      >
                        <ResilientImage
                          src={tile.image!}
                          alt={tile.alt!}
                          fallbackTitle="ARCE Story"
                          darkFallback
                          className={`w-full h-full object-cover ${
                            tile.objectPosition || ''
                          } group-hover:scale-105 transition-transform duration-300`}
                        />
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-dark-surface/75 via-transparent to-transparent"
                          aria-hidden="true"
                        />
                        <Videocam className="w-4 h-4 absolute top-gutter-sm right-gutter-sm text-light-on-primary" />
                        <span className="absolute bottom-gutter-md inset-x-gutter-sm text-center font-body text-body-sm font-medium text-light-on-primary">
                          {tile.caption}
                        </span>
                      </a>
                    );
                  }

                  if (tile.type === 'editorial') {
                    return (
                      <a
                        key={tile.id}
                        href={tile.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative aspect-square overflow-hidden bg-dark-surface group"
                      >
                        <ResilientImage
                          src={tile.image!}
                          alt={tile.alt!}
                          fallbackTitle={tile.title}
                          darkFallback
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-dark-surface/65" aria-hidden="true" />
                        <Videocam className="w-4 h-4 absolute top-gutter-sm right-gutter-sm text-light-on-primary" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-gutter-sm text-light-on-primary">
                          <span className="font-mono text-mono-sm uppercase tracking-wider">
                            {tile.kicker}
                          </span>
                          <span className="font-title font-semibold text-title-md uppercase leading-tight">
                            {tile.title}
                          </span>
                        </div>
                      </a>
                    );
                  }

                  return (
                    <a
                      key={tile.id}
                      href={tile.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative aspect-square overflow-hidden bg-dark-surface group"
                    >
                      <ResilientImage
                        src={tile.image!}
                        alt={tile.alt!}
                        fallbackTitle="ARCE"
                        darkFallback
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-dark-surface/20" aria-hidden="true" />
                      <Collections className="w-4 h-4 absolute top-gutter-sm right-gutter-sm text-light-on-primary" />
                    </a>
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Scroll social gallery right"
                onClick={scrollSocialRight}
                className="circle-snappy absolute right-gutter-sm top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-dark-surface/80 text-light-on-primary inline-flex items-center justify-center hover:bg-dark-surface cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </section>
          </main>

          {/* SECTION 10: ORIGINAL ARCE FOOTER */}
          <footer className="cv-auto bg-dark-surface text-light-on-primary pt-section-md pb-0">
            <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin flex flex-col gap-section-md">
              {/* Top Row: FB / 10% OFF / IG */}
              <div className="flex items-center justify-between">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-title font-semibold text-headline-md uppercase tracking-tight hover:opacity-75 transition-opacity"
                >
                  FB
                </a>
                <button
                  type="button"
                  onClick={() => setEditorialTopic('offer')}
                  className="font-title font-semibold text-headline-md uppercase tracking-tight hover:opacity-75 transition-opacity cursor-pointer"
                >
                  10% OFF
                </button>
                <a
                  href="https://instagram.com/arce.nyc"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-title font-semibold text-headline-md uppercase tracking-tight hover:opacity-75 transition-opacity"
                >
                  IG
                </a>
              </div>

              {/* 4-Column Monospace Links */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-gutter-xl">
                <div className="flex flex-col gap-gutter-sm items-start min-w-0 break-words">
                  <a
                    href="#worlds"
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4"
                  >
                    Eau De Parfum
                  </a>
                  <button
                    type="button"
                    onClick={() => navigateToProduct(giftPackProduct)}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    Signature Gift Set
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsQuizOpen(true)}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    Scent Finder Quiz
                  </button>
                </div>

                <div className="flex flex-col gap-gutter-sm items-start min-w-0 break-words">
                  <button
                    type="button"
                    onClick={() => setEditorialTopic('story')}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    About Us
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorialTopic('sustainability')}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left break-all sm:break-normal cursor-pointer"
                  >
                    Responsibility/Sustainability
                  </button>
                  <a
                    href="#community"
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4"
                  >
                    Press
                  </a>
                  <button
                    type="button"
                    onClick={() => setEditorialTopic('journal')}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    Our Words [Blog]
                  </button>
                </div>

                <div className="flex flex-col gap-gutter-sm items-start min-w-0 break-words">
                  <button
                    type="button"
                    onClick={() => setEditorialTopic('offer')}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    ARCE Family
                  </button>
                  <a
                    href="#gift-pack"
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4"
                  >
                    Corporate Gifting
                  </a>
                  <a
                    href="#community"
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4"
                  >
                    Stockists
                  </a>
                  <a
                    href="#gift-pack"
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4"
                  >
                    Hotel Amenity Program
                  </a>
                  <a
                    href="#best-sellers"
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4"
                  >
                    Request ARCE via Faire
                  </a>
                </div>

                <div className="flex flex-col gap-gutter-sm items-start min-w-0 break-words">
                  <button
                    type="button"
                    onClick={() => setEditorialTopic('faq')}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    FAQs
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorialTopic('faq')}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    Shipping &amp; Returns
                  </button>
                  <a
                    href="mailto:service@arce.nyc"
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4"
                  >
                    Contact Us
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    My Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToRoute('order-process')}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    Order Process
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToRoute(customer ? 'account' : 'login')}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    {customer ? 'Customer Profile' : 'Sign In / Account'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorialTopic('sustainability')}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    Accessibility
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorialTopic('faq')}
                    className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    Terms &amp; Privacy
                  </button>
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="pt-gutter-md text-left">
                <p className="font-mono text-mono-sm uppercase tracking-wider text-dark-on-surface-variant">
                  &copy; ARCE |{' '}
                  <a
                    href="#top"
                    className="underline underline-offset-4 hover:text-light-on-primary"
                  >
                    SITE BY BASIS
                  </a>
                </p>
              </div>
            </div>

            {/* Monumental Full-Width Footer Wordmark */}
            <div data-reveal="wordmark" className="w-full px-5 sm:px-page-margin pt-gutter-lg overflow-hidden">
              <svg
                viewBox="0 0 1000 180"
                className="w-full h-auto block text-light-surface/90 select-none"
                aria-hidden="true"
              >
                <text
                  x="500"
                  y="165"
                  textAnchor="middle"
                  fill="currentColor"
                  fontFamily="Poppins, sans-serif"
                  fontWeight="600"
                  fontSize="205"
                  letterSpacing="-6"
                >
                  ARCE
                </text>
              </svg>
            </div>
          </footer>

          {/* MOBILE NAVIGATION DRAWER */}
          {isMobileMenuOpen && (
            <div
              className="overlay-backdrop-anim fixed inset-0 z-50 bg-light-primary/60 flex md:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <div
                className="drawer-panel-left-anim bg-dark-surface text-dark-on-surface w-72 h-full p-6 flex flex-col justify-between"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex flex-col gap-8">
                  <div className="flex items-center justify-between border-b border-dark-outline-variant pb-4">
                    <span className="font-title text-title-lg uppercase tracking-widest">
                      ARCE
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsMobileMenuOpen(false)}
                      aria-label="Close navigation menu"
                      className="w-10 h-10 inline-flex items-center justify-center"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <nav className="flex flex-col gap-5">
                    <a
                      href="#worlds"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="font-mono text-mono-sm uppercase tracking-widest"
                    >
                      Scents
                    </a>
                    <a
                      href="#discovery-kit"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="font-mono text-mono-sm uppercase tracking-widest"
                    >
                      Discover
                    </a>
                    <button
                      type="button"
                      onClick={() => navigateToRoute('about')}
                      className="font-mono text-mono-sm uppercase tracking-widest text-left cursor-pointer"
                    >
                      About Us
                    </button>
                    <a
                      href="#community"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="font-mono text-mono-sm uppercase tracking-widest"
                    >
                      Journal
                    </a>
                    <a
                      href="#best-sellers"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="font-mono text-mono-sm uppercase tracking-widest"
                    >
                      Shop
                    </a>
                    <button
                      type="button"
                      onClick={() => navigateToRoute('order-process')}
                      className="font-mono text-mono-sm uppercase tracking-widest text-left cursor-pointer"
                    >
                      Order Process
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToRoute(customer ? 'account' : 'login')}
                      className="font-mono text-mono-sm uppercase tracking-widest text-left cursor-pointer"
                    >
                      {customer ? 'Customer Profile' : 'Sign In'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setIsQuizOpen(true);
                      }}
                      className="font-mono text-mono-sm uppercase tracking-widest text-left pt-2 border-t border-dark-outline-variant"
                    >
                      Scent Finder Quiz
                    </button>
                  </nav>
                </div>
                <p className="font-mono text-mono-sm uppercase text-dark-on-surface-variant">
                  Made in the Bronx, NY
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SHARED INTERACTIVE OVERLAYS & DRAWERS */}
      <Suspense fallback={null}>
        {isSearchOpen && (
          <SearchOverlay
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectProduct={navigateToProduct}
            onQuickAdd={quickAddProduct}
          />
        )}

        {isCartOpen && (
          <CartDrawer
            isOpen={isCartOpen}
            items={cart}
            onClose={() => setIsCartOpen(false)}
            onUpdateQty={updateCartQty}
            onClearCart={clearCart}
            onOpenOrderProcess={() => navigateToRoute('order-process')}
          />
        )}

        {isQuizOpen && (
          <ScentQuizModal
            isOpen={isQuizOpen}
            onClose={() => setIsQuizOpen(false)}
            onAddToCart={addToCart}
            onOpenProduct={navigateToProduct}
          />
        )}

        {editorialTopic && (
          <EditorialModal
            topic={editorialTopic}
            onClose={() => setEditorialTopic(null)}
          />
        )}
      </Suspense>

      <CartToast
        message={toastMessage}
        onOpenCart={() => setIsCartOpen(true)}
        onDismiss={() => setToastMessage(null)}
      />
    </>
  );
}
