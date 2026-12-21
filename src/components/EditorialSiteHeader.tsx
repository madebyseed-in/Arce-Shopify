import { Menu, Search, ShoppingBag, User } from './Icons';

export type AppRoute = 'home' | 'about' | 'order-process' | 'login' | 'account' | 'product';

interface EditorialSiteHeaderProps {
  theme?: 'dark' | 'light';
  activeRoute: AppRoute;
  cartCount: number;
  cartPulse?: boolean;
  isSignedIn: boolean;
  onNavigate: (route: AppRoute, scrollTarget?: string) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu?: () => void;
}

export function EditorialSiteHeader({
  theme = 'light',
  activeRoute,
  cartCount,
  cartPulse = false,
  isSignedIn,
  onNavigate,
  onOpenSearch,
  onOpenCart,
  onOpenMobileMenu,
}: EditorialSiteHeaderProps) {
  const isDark = theme === 'dark';

  return (
    <header
      className={`sticky top-0 z-30 w-full border-b hero-header-drop ${
        isDark
          ? 'bg-dark-surface text-dark-on-surface border-dark-outline-variant/40'
          : 'bg-light-surface text-light-on-surface border-light-outline-variant/70'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 hover:opacity-75 transition-opacity cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="btn-snappy font-title text-title-lg uppercase tracking-widest whitespace-nowrap shrink-0 cursor-pointer"
          >
            ARCE
          </button>
        </div>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center justify-center gap-6 lg:gap-8"
        >
          <button
            type="button"
            onClick={() => onNavigate('home', 'worlds')}
            className={`nav-link-snappy font-mono text-mono-sm uppercase tracking-widest whitespace-nowrap shrink-0 cursor-pointer ${
              isDark ? 'text-dark-on-surface-variant hover:text-dark-on-surface' : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Scents
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            aria-current={activeRoute === 'about' ? 'page' : undefined}
            className={`nav-link-snappy font-mono text-mono-sm uppercase tracking-widest whitespace-nowrap shrink-0 cursor-pointer ${
              activeRoute === 'about'
                ? isDark
                  ? 'text-dark-on-surface underline underline-offset-8'
                  : 'text-light-on-surface underline underline-offset-8'
                : isDark
                  ? 'text-dark-on-surface-variant hover:text-dark-on-surface'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => onNavigate('order-process')}
            aria-current={activeRoute === 'order-process' ? 'page' : undefined}
            className={`nav-link-snappy font-mono text-mono-sm uppercase tracking-widest whitespace-nowrap shrink-0 cursor-pointer ${
              activeRoute === 'order-process'
                ? isDark
                  ? 'text-dark-on-surface underline underline-offset-8'
                  : 'text-light-on-surface underline underline-offset-8'
                : isDark
                  ? 'text-dark-on-surface-variant hover:text-dark-on-surface'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Checkout
          </button>
          <button
            type="button"
            onClick={() => onNavigate(isSignedIn ? 'account' : 'login')}
            aria-current={activeRoute === 'account' || activeRoute === 'login' ? 'page' : undefined}
            className={`nav-link-snappy font-mono text-mono-sm uppercase tracking-widest whitespace-nowrap shrink-0 cursor-pointer ${
              activeRoute === 'account' || activeRoute === 'login'
                ? isDark
                  ? 'text-dark-on-surface underline underline-offset-8'
                  : 'text-light-on-surface underline underline-offset-8'
                : isDark
                  ? 'text-dark-on-surface-variant hover:text-dark-on-surface'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            {isSignedIn ? 'Profile' : 'Sign In'}
          </button>
        </nav>

        {/* Zone 3: Utility actions */}
        <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search fragrances"
            className="btn-snappy inline-flex items-center justify-center w-10 h-10 hover:opacity-80 cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate(isSignedIn ? 'account' : 'login')}
            aria-label={isSignedIn ? 'Open customer profile' : 'Sign in'}
            className="btn-snappy inline-flex items-center justify-center w-10 h-10 hover:opacity-80 cursor-pointer"
          >
            <User className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open shopping bag"
            className={`btn-snappy cart-trigger inline-flex items-center justify-center gap-gutter-xs px-2 sm:px-gutter-sm h-10 hover:opacity-85 cursor-pointer ${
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
  );
}
