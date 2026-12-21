import { useEffect, useState } from 'react';
import { ABOUT_MEDIA } from '../data/account';
import { ResilientImage } from './ResilientImage';
import { EditorialSiteHeader, type AppRoute } from './EditorialSiteHeader';
import { EditorialSiteFooter } from './EditorialSiteFooter';
import { ArrowForward, Check, Eye, EyeOff } from './Icons';

interface LoginPageProps {
  cartCount: number;
  cartPulse?: boolean;
  isSignedIn: boolean;
  onNavigate: (route: AppRoute, scrollTarget?: string) => void;
  onSignIn: (email: string, firstName?: string, lastName?: string) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu?: () => void;
}

type AuthMode = 'login' | 'register' | 'forgot';

export function LoginPage({
  cartCount,
  cartPulse = false,
  isSignedIn,
  onNavigate,
  onSignIn,
  onOpenSearch,
  onOpenCart,
  onOpenMobileMenu,
}: LoginPageProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
    setResetSent(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setResetSent(true);
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register' && !firstName.trim()) {
      setErrorMsg('Please enter your first name to create your profile.');
      return;
    }

    onSignIn(
      email.trim(),
      mode === 'register' ? firstName.trim() : undefined,
      mode === 'register' ? lastName.trim() : undefined
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-primary selection:text-light-on-primary">
      <EditorialSiteHeader
        theme="dark"
        activeRoute="login"
        cartCount={cartCount}
        cartPulse={cartPulse}
        isSignedIn={isSignedIn}
        onNavigate={onNavigate}
        onOpenSearch={onOpenSearch}
        onOpenCart={onOpenCart}
        onOpenMobileMenu={onOpenMobileMenu}
      />

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Editorial Campaign Panel */}
        <div className="relative lg:col-span-6 min-h-[340px] lg:min-h-[680px] bg-dark-surface overflow-hidden flex flex-col justify-end">
          <ResilientImage
            src={ABOUT_MEDIA.team[1].image}
            alt="ARCE sunlit studio curtains"
            fallbackTitle="ARCE House"
            darkFallback
            priority
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-dark-surface/90 via-dark-surface/40 to-dark-surface/20"
          />
          <div className="relative z-10 p-8 sm:p-12 lg:p-16 text-light-surface flex flex-col gap-4 max-w-lg">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-dark-on-surface-variant">
              ARCE Member House
            </span>
            <h2
              className="font-display italic font-normal leading-[1.1] text-balance"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}
            >
              Your scents, orders, and refills kept in one quiet place.
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant leading-relaxed">
              Track shipments, save shipping addresses, revisit past purchases, and manage your
              fragrance wishlist effortlessly.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 bg-light-surface flex items-center justify-center px-5 sm:px-12 lg:px-16 py-14 sm:py-20">
          <div className="w-full max-w-[440px] flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h1
                className="font-display font-normal text-light-on-surface leading-[1.05]"
                style={{ fontSize: 'clamp(2.15rem, 3.5vw, 2.85rem)' }}
              >
                {mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Reset Password'}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {mode === 'login'
                  ? 'Access your ARCE profile, order history, and saved scents.'
                  : mode === 'register'
                    ? 'Join ARCE to track orders and save your preferred fragrances.'
                    : 'Enter your email and we’ll send a secure reset link.'}
              </p>
            </div>

            {/* Clean Underline Mode Tabs */}
            {mode !== 'forgot' && (
              <div className="flex items-center gap-6 border-b border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`pb-3 font-mono text-mono-sm uppercase tracking-widest border-b-2 -mb-px transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'login'
                      ? 'border-light-primary text-light-on-surface'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`pb-3 font-mono text-mono-sm uppercase tracking-widest border-b-2 -mb-px transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'register'
                      ? 'border-light-primary text-light-on-surface'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
              {mode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                      First Name
                    </span>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                      className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                      Last Name
                    </span>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                      className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                    />
                  </label>
                </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                  Email Address
                </span>
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                />
              </label>

              {mode !== 'forgot' && (
                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                      Password
                    </span>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="font-mono text-[11px] text-light-on-surface-variant underline underline-offset-4 hover:text-light-on-surface cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full bg-light-surface-container-lowest border border-light-outline-variant pl-3.5 pr-11 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-0 top-0 h-full w-11 inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>
              )}

              {errorMsg && (
                <p role="alert" className="font-body text-[13px] text-light-error">
                  {errorMsg}
                </p>
              )}

              {resetSent && (
                <div className="bg-of-our-own-tint border border-of-our-own/25 p-4 flex items-center gap-2.5 text-of-our-own">
                  <Check className="w-4 h-4 shrink-0" />
                  <p className="font-body text-[13px]">
                    If an account exists for {email}, a reset link has been sent.
                  </p>
                </div>
              )}

              <button
                type="submit"
                className="btn-snappy w-full bg-light-primary text-light-on-primary py-4 px-6 uppercase tracking-widest font-label text-label-lg inline-flex items-center justify-center gap-3 hover:bg-light-primary-container cursor-pointer"
              >
                <span>
                  {mode === 'login'
                    ? 'Sign In'
                    : mode === 'register'
                      ? 'Create Profile'
                      : 'Send Reset Link'}
                </span>
                <ArrowForward className="w-4 h-4 arrow-kick" />
              </button>

              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface underline underline-offset-4 cursor-pointer self-start"
                >
                  Return to Sign In
                </button>
              )}
            </form>
          </div>
        </div>
      </main>

      <EditorialSiteFooter
        isSignedIn={isSignedIn}
        onNavigate={onNavigate}
        onOpenCart={onOpenCart}
      />
    </div>
  );
}
