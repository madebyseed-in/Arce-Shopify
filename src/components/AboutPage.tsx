import { useEffect, type CSSProperties } from 'react';
import { ABOUT_MEDIA } from '../data/account';
import { ResilientImage } from './ResilientImage';
import { EditorialSiteHeader, type AppRoute } from './EditorialSiteHeader';
import { EditorialSiteFooter } from './EditorialSiteFooter';
import { ArrowForward } from './Icons';

interface AboutPageProps {
  cartCount: number;
  cartPulse?: boolean;
  isSignedIn: boolean;
  onNavigate: (route: AppRoute, scrollTarget?: string) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu?: () => void;
}

const delayStyle = (ms: number): CSSProperties => ({ '--delay': `${ms}ms` } as CSSProperties);

export function AboutPage({
  cartCount,
  cartPulse = false,
  isSignedIn,
  onNavigate,
  onOpenSearch,
  onOpenCart,
  onOpenMobileMenu,
}: AboutPageProps) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-primary selection:text-light-on-primary">
      <EditorialSiteHeader
        theme="dark"
        activeRoute="about"
        cartCount={cartCount}
        cartPulse={cartPulse}
        isSignedIn={isSignedIn}
        onNavigate={onNavigate}
        onOpenSearch={onOpenSearch}
        onOpenCart={onOpenCart}
        onOpenMobileMenu={onOpenMobileMenu}
      />

      <main className="flex-1">
        {/* BAND 1: DARK HERO WITH OVERLAPPING CENTERED PORTRAIT */}
        <section className="relative bg-dark-surface text-dark-on-surface pt-14 sm:pt-20 pb-0">
          <div className="max-w-[1160px] mx-auto px-5 sm:px-page-margin text-center flex flex-col items-center">
            <h1
              className="hero-pose-1 font-display uppercase font-normal tracking-[0.04em] text-light-surface leading-[0.95] text-balance"
              style={{ fontSize: 'clamp(3.25rem, 8.5vw, 6.75rem)' }}
            >
              About Us
            </h1>
            <p className="hero-pose-2 mt-5 font-body text-body-sm sm:text-body-md tracking-[0.02em] text-dark-on-surface-variant">
              Meet the House Behind the Scents
            </p>
          </div>

          {/* Portrait intentionally straddles the dark -> cream boundary */}
          <div className="relative mt-10 sm:mt-14">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[36%] bg-light-surface"
            />
            <div className="relative z-10 max-w-[360px] sm:max-w-[400px] mx-auto px-5 sm:px-0">
              <div
                data-reveal="up"
                className="aspect-[3/4] w-full overflow-hidden bg-dark-surface-container"
              >
                <ResilientImage
                  src={ABOUT_MEDIA.heroPortrait.src}
                  alt={ABOUT_MEDIA.heroPortrait.alt}
                  fallbackTitle="ARCE Studio"
                  darkFallback
                  priority
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>

        {/* BAND 2: WARM CREAM EDITORIAL MANIFESTO, 2-COLUMN STORY & QUOTE */}
        <section className="bg-light-surface text-light-on-surface pt-14 sm:pt-20 pb-20 sm:pb-28">
          <div className="max-w-[920px] mx-auto px-5 sm:px-page-margin">
            {/* Centered Kicker + Playfair Manifesto with Italic Accents */}
            <div data-reveal="up" className="text-center flex flex-col items-center gap-6">
              <p className="font-body text-[12px] sm:text-[13px] tracking-[0.04em] text-light-on-surface-variant">
                Fragrance Shouldn&apos;t Feel Like a Guessing Game
              </p>

              <h2
                className="font-display font-normal text-light-on-surface leading-[1.08] tracking-[-0.015em] text-balance max-w-[780px]"
                style={{ fontSize: 'clamp(2.1rem, 4.4vw, 3.65rem)' }}
              >
                We want curious wearers to spend less time trying to{' '}
                <em className="italic font-normal">&ldquo;stand out&rdquo;</em> and more time
                wearing what they <em className="italic font-normal">truly</em> love
              </h2>
            </div>

            {/* Two-Column Story Prose */}
            <div
              data-reveal="up"
              style={delayStyle(80)}
              className="mt-14 sm:mt-16 max-w-[700px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 font-body text-[13.5px] sm:text-[14px] leading-[1.75] text-light-on-surface/85"
            >
              <div className="flex flex-col gap-5">
                <p>
                  ARCE began the way most lasting houses do: a late-night notebook, a quiet desk in
                  the Bronx, and a feeling that fine fragrance could be more intimate than a
                  department-store counter.
                </p>
                <p>
                  The more we spoke with friends, artists, and collectors, the clearer it became
                  that people wanted scents grounded in memory rather than fleeting trends. We set
                  out to compose small-batch Eau de Parfums that feel clear, calm, and unmistakably
                  personal from the very first spray.
                </p>
              </div>
              <div className="flex flex-col gap-5">
                <p>
                  Every accord is formulated with cruelty-free, vegan-friendly botanicals and
                  macerated slowly in New York City—giving crisp citrus, dark forest woods, and
                  warm resins space to settle naturally on skin.
                </p>
                <p>
                  What started as a three-scent study has grown into a dedicated studio of
                  formulators, designers, and storytellers. We believe great fragrance starts with
                  intention—and when a bottle feels like you, everything else follows.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* BAND 3: DARK "MEET YOUR NEW TEAM" SECTION */}
        <section className="bg-dark-surface text-dark-on-surface py-20 sm:py-28 border-t border-dark-outline-variant/30">
          <div className="max-w-[1160px] mx-auto px-5 sm:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
            {/* Left Intro Column */}
            <div data-reveal="left" className="lg:col-span-4 flex flex-col items-start gap-6 lg:sticky lg:top-28">
              <h2
                className="font-display font-normal text-light-surface leading-[1.06] tracking-[-0.01em] text-balance"
                style={{ fontSize: 'clamp(2.35rem, 3.8vw, 3.25rem)' }}
              >
                Meet Your New Team
              </h2>
              <p className="font-body text-[13.5px] leading-[1.7] text-dark-on-surface-variant max-w-[34ch]">
                A close-knit studio of noses, tactile designers, and scent archivists crafting
                every ARCE release in small runs from our Bronx workshop.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="mailto:service@arce.nyc"
                  className="btn-snappy inline-flex items-center gap-3 border border-dark-on-surface/50 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-light-surface hover:bg-light-surface hover:text-dark-surface transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Work With Us</span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'worlds')}
                  className="btn-snappy inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-dark-on-surface-variant hover:text-light-surface cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Explore Scents</span>
                  <ArrowForward className="w-3.5 h-3.5 arrow-kick" />
                </button>
              </div>
            </div>

            {/* Right Staggered Portrait Grid */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {ABOUT_MEDIA.team.map((member, index) => (
                <article
                  key={member.id}
                  data-reveal="up"
                  style={delayStyle(index * 90)}
                  className={`flex flex-col gap-3 ${index === 1 ? 'sm:mt-10' : ''} ${
                    index === 2 ? 'lg:mt-4' : ''
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-dark-surface-container">
                    <ResilientImage
                      src={member.image}
                      alt={member.alt}
                      fallbackTitle={member.name}
                      darkFallback
                      className="w-full h-full object-cover object-top"
                    />
                    {/* Soft moody fade into dark canvas matching reference */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-dark-surface via-dark-surface/40 to-transparent"
                    />
                  </div>
                  <div className="flex flex-col gap-1 pt-1">
                    <h3 className="font-title text-[15px] font-medium text-light-surface tracking-[0.01em]">
                      {member.name}
                    </h3>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-dark-on-surface-variant">
                      {member.role}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <EditorialSiteFooter
        isSignedIn={isSignedIn}
        onNavigate={onNavigate}
        onOpenCart={onOpenCart}
      />
    </div>
  );
}
