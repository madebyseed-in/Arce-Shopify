import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ALL_CATALOG_PRODUCTS,
  DISCOVERY_KIT_IMAGE,
  FOUNDER_IMAGE,
  GIFT_PACK_IMAGE,
  Product,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';
import { NumberFlowPrice } from './NumberFlowPrice';
import { ArrowBack, ArrowForward, Search, ShoppingBag, Check } from './Icons';

interface ProductPageProps {
  product: Product;
  cartCount: number;
  cartPulse?: boolean;
  onBackHome: (scrollTarget?: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (id: string, name: string, price: number, variant: string, qty?: number) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenEditorial: (topic: 'story' | 'offer' | 'journal' | 'sustainability' | 'faq') => void;
  onOpenAbout?: () => void;
}

const delayStyle = (ms: number): CSSProperties => ({ '--delay': `${ms}ms` } as CSSProperties);

export function ProductPage({
  product,
  cartCount,
  cartPulse = false,
  onBackHome,
  onSelectProduct,
  onAddToCart,
  onOpenCart,
  onOpenSearch,
  onOpenEditorial,
  onOpenAbout,
}: ProductPageProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [qtyDirection, setQtyDirection] = useState<'up' | 'down' | null>(null);
  const [qtyBumpId, setQtyBumpId] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSaved, setNewsletterSaved] = useState(false);

  const relatedTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setQuantity(1);
    window.scrollTo(0, 0);
  }, [product.id]);

  const activeVariant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const relatedProducts = ALL_CATALOG_PRODUCTS.filter((p) => p.id !== product.id);

  const collectionEyebrow =
    product.category === 'parfum'
      ? `THE FORMS COLLECTION${product.productCategory ? ` · ${product.productCategory.toUpperCase()}` : ''}`
      : product.productCategory
        ? `THE FORMS COLLECTION · ${product.productCategory.toUpperCase()}`
        : 'THE FORMS COLLECTION';

  const scrollRelated = (direction: number) => {
    relatedTrackRef.current?.scrollBy({ left: direction * 340, behavior: 'smooth' });
  };

  const handleFooterSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSaved(true);
    setNewsletterEmail('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3EE] text-light-on-surface font-body antialiased selection:bg-light-primary selection:text-light-on-primary">
      {/* Minimal Light Editorial Header */}
      <header className="w-full bg-[#F5F3EE] border-b border-light-outline-variant/60 sticky top-0 z-30 hero-header-drop">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin h-20 flex items-center justify-between gap-8">
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onBackHome()}
              className="btn-snappy font-display text-headline-sm uppercase tracking-widest text-light-on-surface hover:opacity-75 cursor-pointer"
            >
              ARCE
            </button>
          </div>

          <nav
            aria-label="Product page navigation"
            className="hidden md:flex items-center justify-center gap-8"
          >
            <button
              type="button"
              onClick={() => onBackHome('worlds')}
              className="nav-link-snappy font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => (onOpenAbout ? onOpenAbout() : onOpenEditorial('story'))}
              className="nav-link-snappy font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => onOpenEditorial('faq')}
              className="nav-link-snappy font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="btn-snappy inline-flex items-center gap-2 font-mono text-mono-sm uppercase tracking-widest text-light-on-surface hover:opacity-75 cursor-pointer whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Search</span>
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className={`btn-snappy cart-trigger inline-flex items-center gap-2 font-mono text-mono-sm uppercase tracking-widest text-light-on-surface hover:opacity-75 cursor-pointer whitespace-nowrap ${
                cartPulse ? 'is-pulsing' : ''
              }`}
            >
              <span className="cart-icon-wrap inline-flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                <span className="tabular-nums">Cart ({cartCount})</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* SECTION 1: PRODUCT DETAIL HERO SPLIT */}
        <section className="bg-[#F5F3EE] border-b border-light-outline-variant/70">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin pt-6 pb-14 lg:py-16">
            <button
              type="button"
              onClick={() => onBackHome()}
              className="btn-snappy inline-flex items-center gap-2 font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface mb-8 cursor-pointer"
            >
              <ArrowBack className="w-3.5 h-3.5 arrow-kick-left" />
              <span>Back to Flagship</span>
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-16 items-center">
              {/* Left: Clean Studio Product Image */}
              <div
                key={`bottle-${product.id}`}
                className="lg:col-span-6 flex items-center justify-center p-4 sm:p-12 min-h-[260px] sm:min-h-[460px] bottle-elastic-trigger"
              >
                <ResilientImage
                  src={product.image}
                  alt={product.alt}
                  fallbackTitle={product.shortName}
                  priority
                  className="pdp-hero-bottle bottle-elastic w-full max-w-[300px] sm:max-w-[400px] max-h-[300px] sm:max-h-[420px] object-contain"
                />
              </div>

              {/* Right: Hairline-Divided Editorial Product Info */}
              <div key={`info-${product.id}`} className="lg:col-span-6 max-w-xl w-full flex flex-col">
                <div className="stagger-child pb-5 border-b border-light-outline-variant" style={delayStyle(40)}>
                  <span className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant block mb-2">
                    {collectionEyebrow}
                  </span>
                  <h1 className="font-display text-headline-lg text-light-on-surface text-balance mb-3">
                    {product.name}
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed text-pretty">
                    {product.story}
                  </p>
                </div>

                {/* Olfactory Notes / Set Contents Block */}
                <div className="stagger-child py-5 border-b border-light-outline-variant flex flex-col gap-2" style={delayStyle(110)}>
                  {product.notes ? (
                    <>
                      <span className="font-title text-body-md font-medium text-light-on-surface">
                        Fragrance Notes:
                      </span>
                      <div className="flex flex-col gap-1 font-body text-body-sm text-light-on-surface-variant">
                        <p>
                          <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface">Top:</span>{' '}
                          {product.notes.top}
                        </p>
                        <p>
                          <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface">Heart:</span>{' '}
                          {product.notes.heart}
                        </p>
                        <p>
                          <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface">Base:</span>{' '}
                          {product.notes.base}
                        </p>
                      </div>
                    </>
                  ) : product.includes && product.includes.length > 0 ? (
                    <>
                      <span className="font-title text-body-md font-medium text-light-on-surface">
                        What&apos;s Included:
                      </span>
                      <ul className="flex flex-col gap-1 font-body text-body-sm text-light-on-surface-variant list-disc pl-4">
                        {product.includes.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <>
                      <span className="font-title text-body-md font-medium text-light-on-surface">
                        Details:
                      </span>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {product.notesSummary}
                      </p>
                    </>
                  )}
                  {product.personality && (
                    <p className="pt-1 font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                      Personality: {product.personality}
                    </p>
                  )}
                </div>

                {/* Size / Variant Radio Selector */}
                <div className="stagger-child py-5 border-b border-light-outline-variant" style={delayStyle(180)}>
                  <div
                    role="radiogroup"
                    aria-label="Select size or format"
                    className="flex flex-wrap items-center gap-6"
                  >
                    {product.variants.map((variant, idx) => {
                      const active = idx === selectedVariantIdx;
                      return (
                        <button
                          key={variant.size}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setSelectedVariantIdx(idx)}
                          className="btn-snappy inline-flex items-center gap-2.5 font-body text-body-md text-light-on-surface cursor-pointer group"
                        >
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                              active
                                ? 'border-light-primary'
                                : 'border-light-outline-variant group-hover:border-light-primary'
                            }`}
                          >
                            {active && (
                              <span
                                key={`dot-${variant.size}`}
                                className="radio-dot-active w-2 h-2 rounded-full bg-light-primary"
                              />
                            )}
                          </span>
                          <span className={active ? 'font-medium' : 'text-light-on-surface-variant'}>
                            {variant.size}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Price with NumberFlow rolling digit animation */}
                <div className="stagger-child py-5 flex items-baseline justify-between gap-4" style={delayStyle(240)}>
                  <div className="flex items-baseline gap-3">
                    <NumberFlowPrice
                      value={activeVariant.price * quantity}
                      className="font-display text-headline-md text-light-on-surface"
                    />
                    {quantity > 1 && (
                      <span className="font-mono text-[11px] uppercase text-light-on-surface-variant tabular-nums">
                        (${activeVariant.price.toFixed(2)} ea)
                      </span>
                    )}
                  </div>
                  {activeVariant.label && (
                    <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                      {activeVariant.label}
                    </span>
                  )}
                </div>

                {/* Combined Split Action Bar: [ Add To Cart | - 1 + ] */}
                <div
                  className={`stagger-child flex items-stretch text-light-on-primary transition-colors ${
                    justAdded ? 'bg-of-our-own' : 'bg-[#6E6962]'
                  }`}
                  style={delayStyle(300)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setJustAdded(true);
                      window.setTimeout(() => setJustAdded(false), 900);
                      onAddToCart(
                        product.id,
                        product.shortName,
                        activeVariant.price,
                        activeVariant.size,
                        quantity
                      );
                    }}
                    className={`btn-snappy flex-1 py-4 px-6 text-center inline-flex items-center justify-center gap-2 font-label text-label-lg uppercase tracking-widest hover:bg-light-primary cursor-pointer whitespace-nowrap ${
                      justAdded ? 'is-added' : ''
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="w-4 h-4 check-burst-in" />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      <span>Add To Cart</span>
                    )}
                  </button>
                  <div className="w-32 sm:w-36 border-l border-white/25 flex items-center justify-between px-3 sm:px-4">
                    <button
                      type="button"
                      onClick={() => {
                        setQuantity((q) => {
                          const next = Math.max(1, q - 1);
                          if (next !== q) {
                            setQtyDirection('down');
                            setQtyBumpId((n) => n + 1);
                          }
                          return next;
                        });
                      }}
                      aria-label="Decrease quantity"
                      className="btn-snappy w-8 h-8 inline-flex items-center justify-center font-mono text-title-md hover:opacity-80 cursor-pointer"
                    >
                      −
                    </button>
                    <span
                      key={qtyBumpId}
                      className={`font-mono text-mono-sm tabular-nums inline-block ${
                        qtyDirection === 'up'
                          ? 'qty-punch-up'
                          : qtyDirection === 'down'
                            ? 'qty-punch-down'
                            : ''
                      }`}
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuantity((q) => q + 1);
                        setQtyDirection('up');
                        setQtyBumpId((n) => n + 1);
                      }}
                      aria-label="Increase quantity"
                      className="btn-snappy w-8 h-8 inline-flex items-center justify-center font-mono text-title-md hover:opacity-80 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: HANDMADE WITH CARE ~ FOR YOU (CRAFT SPLIT) */}
        <section className="bg-light-surface-container-lowest border-b border-light-outline-variant">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div
              data-reveal="left"
              className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-between gap-10"
            >
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-display-lg uppercase leading-[1.08] tracking-tight text-light-on-surface">
                  Handmade With
                  <br />
                  <span className="inline-block pl-12 sm:pl-20">Care ~ For</span>
                  <br />
                  <span className="inline-flex flex-wrap items-center gap-6">
                    <span>You</span>
                    <span className="font-mono text-[11px] leading-snug tracking-wider text-light-on-surface-variant max-w-[260px] font-normal">
                      We carefully pack each small-batch ARCE fragrance in NYC so that it reaches
                      your home safe and sound.
                    </span>
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-4 max-w-md pt-4 stage-group">
                <div
                  data-reveal="up"
                  style={delayStyle(60)}
                  className="stage-card aspect-square bg-[#EFECE6] p-3 flex items-center justify-center overflow-hidden"
                >
                  <ResilientImage
                    src={product.image}
                    alt={`${product.shortName} detail`}
                    fallbackTitle={product.shortName}
                    className="w-full h-full object-contain bottle-elastic"
                  />
                </div>
                <div
                  data-reveal="up"
                  style={delayStyle(130)}
                  className="stage-card aspect-square bg-[#EFECE6] overflow-hidden"
                >
                  <ResilientImage
                    src={DISCOVERY_KIT_IMAGE.src}
                    alt={DISCOVERY_KIT_IMAGE.alt}
                    fallbackTitle="The Discovery Set"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div
                  data-reveal="up"
                  style={delayStyle(200)}
                  className="stage-card aspect-square bg-[#EFECE6] overflow-hidden"
                >
                  <ResilientImage
                    src={GIFT_PACK_IMAGE.src}
                    alt={GIFT_PACK_IMAGE.alt}
                    fallbackTitle="Gift Box Packaging"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div
              data-reveal="right"
              style={delayStyle(80)}
              className="lg:col-span-6 bg-[#EBE8E2] min-h-[360px] lg:min-h-[540px] relative overflow-hidden"
            >
              <ResilientImage
                src={FOUNDER_IMAGE.src}
                alt="ARCE small-batch craft in New York City"
                fallbackTitle="Crafted in NYC"
                className="w-full h-full object-cover object-center parallax-drift-slow"
              />
            </div>
          </div>
        </section>

        {/* SECTION 3: YOU MAY LIKE HORIZONTAL CAROUSEL */}
        <section className="bg-[#F5F3EE] py-14 lg:py-20 border-b border-light-outline-variant">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin">
            <div data-reveal="up" className="flex items-center justify-between gap-4 mb-8">
              <h2 className="font-display text-headline-lg uppercase text-light-on-surface">
                You May Like
              </h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollRelated(-1)}
                  aria-label="Scroll recommendations left"
                  className="circle-snappy w-10 h-10 rounded-full border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface hover:border-light-primary cursor-pointer"
                >
                  <ArrowBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRelated(1)}
                  aria-label="Scroll recommendations right"
                  className="circle-snappy w-10 h-10 rounded-full border border-light-primary inline-flex items-center justify-center text-light-on-surface hover:bg-light-primary hover:text-light-on-primary cursor-pointer"
                >
                  <ArrowForward className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={relatedTrackRef}
              className="stage-group grid grid-flow-col auto-cols-[75%] sm:auto-cols-[44%] lg:auto-cols-[24%] gap-6 overflow-x-auto scroll-smooth pb-4"
            >
              {relatedProducts.map((item, idx) => (
                <article
                  key={item.id}
                  data-reveal="bottle"
                  style={delayStyle(Math.min(idx, 4) * 70)}
                  className="stage-card flex flex-col gap-3 group"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="bottle-elastic-trigger aspect-square bg-[#EAE7E1] p-6 flex items-center justify-center overflow-hidden cursor-pointer"
                    aria-label={`View ${item.shortName} product page`}
                  >
                    <div
                      className={`product-hover-swap ${
                        item.secondaryImage ? 'has-secondary' : ''
                      }`}
                    >
                      <ResilientImage
                        src={item.image}
                        alt={item.alt}
                        fallbackTitle={item.shortName}
                        className="w-full h-full object-contain bottle-elastic product-hover-swap__primary"
                      />
                      {item.secondaryImage && (
                        <ResilientImage
                          src={item.secondaryImage}
                          alt={item.secondaryAlt || `${item.shortName} alternate view`}
                          fallbackTitle={item.shortName}
                          className="object-contain product-hover-swap__secondary"
                        />
                      )}
                    </div>
                  </button>
                  <div className="follow-item follow-delay-1 flex items-baseline justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface truncate text-left hover:underline underline-offset-4 cursor-pointer"
                    >
                      {item.shortName}
                    </button>
                    <span className="font-mono text-mono-sm text-light-on-surface tabular-nums shrink-0">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <div className="border-t border-light-outline-variant mt-8 pt-8 text-center">
              <button
                type="button"
                onClick={() => onBackHome('worlds')}
                className="btn-snappy nav-link-snappy font-mono text-mono-sm uppercase tracking-widest text-light-on-surface hover:opacity-75 cursor-pointer"
              >
                Shop All
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Light Editorial Footer */}
      <footer className="bg-light-surface-container-lowest text-light-on-surface pt-14 pb-10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-page-margin flex flex-col gap-12">
          <div className="text-center">
            <button
              type="button"
              onClick={() => onBackHome()}
              className="font-display text-headline-md uppercase tracking-widest text-light-on-surface cursor-pointer"
            >
              ARCE
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-12 gap-8">
            <div className="md:col-span-2 flex flex-col gap-2.5 items-start">
              <span className="font-mono text-mono-sm uppercase text-light-on-surface font-semibold mb-1">
                Shop
              </span>
              <button
                type="button"
                onClick={() => onBackHome('worlds')}
                className="font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                Eau De Parfum
              </button>
              <button
                type="button"
                onClick={() => onBackHome('discovery-kit')}
                className="font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                The Discovery Set
              </button>
              <button
                type="button"
                onClick={() => onBackHome('gift-pack')}
                className="font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                Signature Gift Set
              </button>
              <button
                type="button"
                onClick={() => onBackHome('worlds')}
                className="font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                Shop All
              </button>
            </div>

            <div className="md:col-span-2 flex flex-col gap-2.5 items-start">
              <span className="font-mono text-mono-sm uppercase text-light-on-surface font-semibold mb-1">
                About
              </span>
              <button
                type="button"
                onClick={() => (onOpenAbout ? onOpenAbout() : onOpenEditorial('story'))}
                className="font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => onOpenEditorial('sustainability')}
                className="font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                Our Philosophy
              </button>
              <button
                type="button"
                onClick={() => onOpenEditorial('journal')}
                className="font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                Journal
              </button>
            </div>

            <div className="md:col-span-3 flex flex-col gap-2.5 items-start">
              <span className="font-mono text-mono-sm uppercase text-light-on-surface font-semibold mb-1">
                For Clients
              </span>
              <a
                href="mailto:service@arce.nyc"
                className="font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface"
              >
                Contacts
              </a>
              <button
                type="button"
                onClick={() => onOpenEditorial('faq')}
                className="font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                FAQ
              </button>
              <button
                type="button"
                onClick={() => onOpenEditorial('faq')}
                className="font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                Shipping &amp; Returns
              </button>
            </div>

            <div className="col-span-2 md:col-span-5 flex flex-col gap-3">
              <span className="font-mono text-mono-sm uppercase text-light-on-surface font-semibold">
                Subscribe &amp; Save
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Subscribe to our email newsletter and receive the best offers and small-batch drops.
              </p>
              {newsletterSaved ? (
                <div className="toast-pop-anim inline-flex items-center gap-2 font-mono text-mono-sm uppercase text-of-our-own py-2">
                  <Check className="w-4 h-4 check-burst-in" />
                  <span>Subscribed — welcome to ARCE.</span>
                </div>
              ) : (
                <form onSubmit={handleFooterSubscribe} className="flex items-stretch">
                  <input
                    required
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Email"
                    aria-label="Email address"
                    className="flex-1 bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-snappy bg-[#6E6962] hover:bg-light-primary text-light-on-primary px-5 py-2.5 font-mono text-mono-sm uppercase tracking-wider cursor-pointer whitespace-nowrap"
                  >
                    Subscribe
                  </button>
                </form>
              )}
              <div className="flex items-center gap-4 pt-1 font-mono text-mono-sm uppercase text-light-on-surface-variant">
                <a href="https://instagram.com/arce.nyc" target="_blank" rel="noopener noreferrer" className="hover:text-light-on-surface">
                  IN
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-light-on-surface">
                  FB
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-light-outline-variant pt-6 text-center">
            <p className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant">
              &copy; {new Date().getFullYear()} ARCE. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
