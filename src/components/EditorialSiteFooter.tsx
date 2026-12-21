import type { AppRoute } from './EditorialSiteHeader';

interface EditorialSiteFooterProps {
  isSignedIn: boolean;
  onNavigate: (route: AppRoute, scrollTarget?: string) => void;
  onOpenCart: () => void;
}

export function EditorialSiteFooter({
  isSignedIn,
  onNavigate,
  onOpenCart,
}: EditorialSiteFooterProps) {
  return (
    <footer className="bg-dark-surface text-dark-on-surface border-t border-dark-outline-variant/40 pt-14 pb-10">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin flex flex-col gap-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="flex flex-col gap-3">
            <span className="font-title text-title-lg uppercase tracking-widest text-dark-on-surface">
              ARCE
            </span>
            <p className="font-body text-body-sm text-dark-on-surface-variant max-w-xs leading-relaxed">
              Fine fragrances crafted in small batches in the Bronx, New York.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5">
            <span className="font-mono text-mono-sm uppercase tracking-widest text-dark-on-surface-variant mb-1">
              Explore
            </span>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', 'worlds')}
              className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 cursor-pointer"
            >
              Signature Scents
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 cursor-pointer"
            >
              About Us
            </button>
          </div>

          <div className="flex flex-col items-start gap-2.5">
            <span className="font-mono text-mono-sm uppercase tracking-widest text-dark-on-surface-variant mb-1">
              Account &amp; Orders
            </span>
            <button
              type="button"
              onClick={() => onNavigate('order-process')}
              className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 cursor-pointer"
            >
              Order Process
            </button>
            <button
              type="button"
              onClick={() => onNavigate(isSignedIn ? 'account' : 'login')}
              className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 cursor-pointer"
            >
              {isSignedIn ? 'Customer Profile' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4 cursor-pointer"
            >
              Shopping Bag
            </button>
          </div>

          <div className="flex flex-col items-start gap-2.5">
            <span className="font-mono text-mono-sm uppercase tracking-widest text-dark-on-surface-variant mb-1">
              Studio
            </span>
            <a
              href="mailto:service@arce.nyc"
              className="font-mono text-mono-sm uppercase tracking-wider hover:underline underline-offset-4"
            >
              service@arce.nyc
            </a>
            <span className="font-mono text-mono-sm uppercase tracking-wider text-dark-on-surface-variant">
              Bronx, NY 10451
            </span>
          </div>
        </div>

        <div className="border-t border-dark-outline-variant/40 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-mono text-mono-sm uppercase tracking-wider text-dark-on-surface-variant">
            © 2026 ARCE · All rights reserved
          </p>
          <p className="font-mono text-mono-sm uppercase tracking-wider text-dark-on-surface-variant">
            Cruelty-Free · Vegan-Friendly · Made in NYC
          </p>
        </div>
      </div>
    </footer>
  );
}
