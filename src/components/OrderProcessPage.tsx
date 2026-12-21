import { useEffect, useState } from 'react';
import { ALL_CATALOG_PRODUCTS, Product } from '../data/catalog';
import type { CartItem } from './CartDrawer';
import type { CustomerProfile, OrderRecord } from '../data/account';
import { ORDER_STATUS_STEPS } from '../data/account';
import { EditorialSiteHeader, type AppRoute } from './EditorialSiteHeader';
import { EditorialSiteFooter } from './EditorialSiteFooter';
import { ResilientImage } from './ResilientImage';
import { NumberFlowPrice } from './NumberFlowPrice';
import { ArrowBack, ArrowForward, Check, CreditCard, ShieldCheck, Truck } from './Icons';

interface OrderProcessPageProps {
  items: CartItem[];
  cartCount: number;
  cartPulse?: boolean;
  isSignedIn: boolean;
  customer: CustomerProfile | null;
  onNavigate: (route: AppRoute, scrollTarget?: string) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onQuickAddProduct: (product: Product) => void;
  onPlaceOrder: (order: OrderRecord) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu?: () => void;
}

type CheckoutStep = 1 | 2 | 3 | 4;
type ShippingOptionId = 'standard' | 'express' | 'courier';
type PaymentMethodId = 'card' | 'express' | 'cod';

const SHIPPING_OPTIONS: {
  id: ShippingOptionId;
  label: string;
  eta: string;
  price: number;
}[] = [
  { id: 'standard', label: 'Standard Ground', eta: '4–6 business days', price: 8 },
  { id: 'express', label: 'Express 2-Day Air', eta: '2 business days', price: 18 },
  { id: 'courier', label: 'NYC Same-Day Courier', eta: 'Arrives today by 8 PM', price: 25 },
];

const STEP_LABELS: { step: CheckoutStep; label: string }[] = [
  { step: 1, label: '01. Bag Review' },
  { step: 2, label: '02. Shipping' },
  { step: 3, label: '03. Payment' },
  { step: 4, label: '04. Confirmation' },
];

export function OrderProcessPage({
  items,
  cartCount,
  cartPulse = false,
  isSignedIn,
  customer,
  onNavigate,
  onUpdateQty,
  onRemoveItem,
  onQuickAddProduct,
  onPlaceOrder,
  onOpenSearch,
  onOpenCart,
  onOpenMobileMenu,
}: OrderProcessPageProps) {
  const defaultAddr =
    customer?.addresses.find((a) => a.isDefault) || customer?.addresses[0] || null;

  const [step, setStep] = useState<CheckoutStep>(1);
  const [promoInput, setPromoInput] = useState('');
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [giftNote, setGiftNote] = useState('');

  const [email, setEmail] = useState(customer?.email || '');
  const [fullName, setFullName] = useState(
    customer ? `${customer.firstName} ${customer.lastName}`.trim() : ''
  );
  const [phone, setPhone] = useState(defaultAddr?.phone || customer?.phone || '');
  const [street, setStreet] = useState(defaultAddr?.street || '');
  const [apartment, setApartment] = useState(defaultAddr?.apartment || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [stateCode, setStateCode] = useState(defaultAddr?.state || '');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');
  const [shippingOption, setShippingOption] = useState<ShippingOptionId>('standard');
  const [shippingError, setShippingError] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [billingSame, setBillingSame] = useState(true);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const freeShippingThreshold = 75;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  const discount = promoCode === 'ARCE10' ? Number((subtotal * 0.1).toFixed(2)) : 0;
  const selectedShippingMeta =
    SHIPPING_OPTIONS.find((opt) => opt.id === shippingOption) || SHIPPING_OPTIONS[0];
  const shippingCost =
    items.length === 0
      ? 0
      : shippingOption === 'standard' && subtotal >= freeShippingThreshold
        ? 0
        : selectedShippingMeta.price;
  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = Number((taxableAmount * 0.08875).toFixed(2));
  const total = Number((taxableAmount + shippingCost + tax).toFixed(2));

  const getProductImage = (id: string) =>
    ALL_CATALOG_PRODUCTS.find((p) => p.id === id)?.image || '';

  const applySavedAddress = (addrId: string) => {
    const addr = customer?.addresses.find((a) => a.id === addrId);
    if (!addr) return;
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setStreet(addr.street);
    setApartment(addr.apartment || '');
    setCity(addr.city);
    setStateCode(addr.state);
    setPostalCode(addr.postalCode);
    setShippingError(null);
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) return;
    if (cleaned === 'ARCE10') {
      setPromoCode('ARCE10');
      setPromoError(null);
    } else {
      setPromoError('Invalid code. Try ARCE10 for 10% off your order.');
    }
  };

  const handleContinueToPayment = () => {
    if (!email.trim() || !fullName.trim() || !street.trim() || !city.trim() || !postalCode.trim()) {
      setShippingError('Please complete your contact email, full name, street address, city, and ZIP code.');
      return;
    }
    setShippingError(null);
    setStep(3);
  };

  const handlePlaceOrder = () => {
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvc.trim().length < 3) {
        setPaymentError('Please enter valid card details or choose Cash on Delivery.');
        return;
      }
    }
    setPaymentError(null);

    const last4 = cardNumber.replace(/\D/g, '').slice(-4) || '4242';
    const paymentLabel =
      paymentMethod === 'card'
        ? `Card ending in ${last4}`
        : paymentMethod === 'express'
          ? 'Express Pay'
          : 'Cash on Delivery';

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const trackingSuffix = Math.floor(1000000000 + Math.random() * 9000000000);

    const newOrder: OrderRecord = {
      orderNumber: `ARCE-${randomCode}`,
      date: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      status: 'Processing',
      trackingNumber: `1Z999AA${trackingSuffix}`,
      carrier: shippingOption === 'courier' ? 'ARCE Courier' : 'UPS Ground',
      shippingMethod:
        shippingCost === 0
          ? `${selectedShippingMeta.label} (Complimentary)`
          : selectedShippingMeta.label,
      paymentMethod: paymentLabel,
      subtotal,
      discount,
      shippingCost,
      tax,
      total,
      shippingAddress: `${street}${apartment ? `, ${apartment}` : ''}, ${city}${stateCode ? `, ${stateCode}` : ''} ${postalCode}`,
      customerEmail: email,
      note: giftNote.trim() || undefined,
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        variant: item.variant,
        price: item.price,
        qty: item.qty,
        image: getProductImage(item.id),
      })),
    };

    setConfirmedOrder(newOrder);
    onPlaceOrder(newOrder);
    setStep(4);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-primary selection:text-light-on-primary">
      <EditorialSiteHeader
        theme="light"
        activeRoute="order-process"
        cartCount={cartCount}
        cartPulse={cartPulse}
        isSignedIn={isSignedIn}
        onNavigate={onNavigate}
        onOpenSearch={onOpenSearch}
        onOpenCart={onOpenCart}
        onOpenMobileMenu={onOpenMobileMenu}
      />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-5 sm:px-page-margin py-10 sm:py-16">
        {/* Top Heading + Stepper Rail */}
        <div className="border-b border-light-outline-variant pb-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-2 font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface w-fit cursor-pointer"
              >
                <ArrowBack className="w-3.5 h-3.5" />
                <span>Back to Flagship</span>
              </button>
              <h1
                className="font-display uppercase font-normal text-light-on-surface leading-none"
                style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.5rem)' }}
              >
                Order Process
              </h1>
            </div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-light-on-surface-variant">
              <ShieldCheck className="w-4 h-4" />
              <span>Encrypted Direct Checkout</span>
            </div>
          </div>

          <nav aria-label="Checkout progress" className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {STEP_LABELS.map(({ step: num, label }) => {
              const isActive = step === num;
              const isCompleted = step > num || (step === 4 && num <= 4);
              const canClick =
                step !== 4 && num < step;
              return (
                <button
                  key={num}
                  type="button"
                  disabled={!canClick}
                  onClick={() => canClick && setStep(num)}
                  className={`text-left pt-3 border-t-2 transition-colors whitespace-nowrap truncate ${
                    isActive
                      ? 'border-light-primary text-light-on-surface'
                      : isCompleted
                        ? 'border-of-our-own text-light-on-surface cursor-pointer'
                        : 'border-light-outline-variant text-light-on-surface-variant cursor-default'
                  }`}
                >
                  <span className="font-mono text-[11px] uppercase tracking-widest inline-flex items-center gap-1.5">
                    {step > num && <Check className="w-3 h-3 text-of-our-own" />}
                    <span>{label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Empty Bag State before confirmation */}
        {items.length === 0 && step !== 4 ? (
          <div className="py-16 sm:py-24 flex flex-col gap-12">
            <div className="max-w-lg flex flex-col gap-4">
              <h2 className="font-display text-display-md text-light-on-surface">
                Your bag is currently empty.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                Add one of our Eau de Parfums or ARCE — The Discovery Set (3 × 2 ml testers) to
                begin the order process.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('home', 'worlds')}
                className="btn-snappy mt-2 w-fit inline-flex items-center gap-3 bg-light-primary text-light-on-primary px-7 py-3.5 uppercase tracking-widest font-label text-label-lg cursor-pointer"
              >
                <span>Explore Signature Scents</span>
                <ArrowForward className="w-4 h-4 arrow-kick" />
              </button>
            </div>

            <div className="border-t border-light-outline-variant pt-10">
              <p className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant mb-6">
                Quick Add Essentials
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {ALL_CATALOG_PRODUCTS.slice(0, 3).map((prod) => (
                  <div
                    key={prod.id}
                    className="border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4"
                  >
                    <div className="aspect-[4/3] bg-light-surface-container-low overflow-hidden">
                      <ResilientImage
                        src={prod.image}
                        alt={prod.alt}
                        fallbackTitle={prod.shortName}
                        className="w-full h-full object-contain p-4"
                      />
                    </div>
                    <div className="flex flex-col gap-1 flex-1">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {prod.name}
                      </h3>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {prod.defaultVariant} · ${prod.price.toFixed(2)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickAddProduct(prod)}
                      className="btn-snappy w-full border border-light-primary py-2.5 px-4 font-mono text-mono-sm uppercase tracking-widest text-light-on-surface hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
                    >
                      Add to Bag
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : step === 4 && confirmedOrder ? (
          /* STEP 4: CONFIRMATION & LIVE TRACKING TIMELINE */
          <div className="py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 flex flex-col gap-10">
              <div className="flex flex-col gap-4 border-b border-light-outline-variant pb-8">
                <div className="inline-flex items-center gap-2 text-of-our-own font-mono text-mono-sm uppercase tracking-widest">
                  <Check className="w-4 h-4 check-burst-in" />
                  <span>Order #{confirmedOrder.orderNumber} Confirmed — Preparing Shipment</span>
                </div>
                <h2
                  className="font-display font-normal text-light-on-surface leading-[1.08]"
                  style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
                >
                  Thank you, {fullName.split(' ')[0] || 'friend'}.
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-xl leading-relaxed">
                  We&apos;ve sent your confirmation receipt to{' '}
                  <span className="text-light-on-surface font-medium">
                    {confirmedOrder.customerEmail}
                  </span>
                  . Each bottle is inspected, sealed, and boxed to order in our Bronx studio.
                </p>
              </div>

              {/* Fulfillment Progress Tracker */}
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface">
                    Fulfillment Progress
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {confirmedOrder.carrier} · {confirmedOrder.trackingNumber}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {ORDER_STATUS_STEPS.map((stage, idx) => (
                    <div
                      key={stage}
                      className={`pt-3 border-t-2 flex flex-col gap-1 ${
                        idx === 0
                          ? 'border-light-primary text-light-on-surface'
                          : 'border-light-outline-variant text-light-on-surface-variant'
                      }`}
                    >
                      <span className="font-mono text-[11px] uppercase tracking-widest tabular-nums">
                        0{idx + 1} · {stage}
                      </span>
                      <span className="font-body text-[12px]">
                        {idx === 0
                          ? 'Just confirmed'
                          : idx === 1
                            ? 'Est. within 24h'
                            : idx === 2
                              ? 'Pending dispatch'
                              : 'Awaiting arrival'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-light-outline-variant pt-8">
                <div className="flex flex-col gap-1.5">
                  <span className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant">
                    Shipping Destination
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface leading-relaxed">
                    {fullName}
                    <br />
                    {confirmedOrder.shippingAddress}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant">
                    Method &amp; Payment
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface leading-relaxed">
                    {confirmedOrder.shippingMethod}
                    <br />
                    {confirmedOrder.paymentMethod}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate(isSignedIn ? 'account' : 'login')}
                  className="btn-snappy inline-flex items-center gap-3 bg-light-primary text-light-on-primary px-7 py-3.5 uppercase tracking-widest font-label text-label-lg cursor-pointer"
                >
                  <span>{isSignedIn ? 'View in Order History' : 'Sign In to Track Order'}</span>
                  <ArrowForward className="w-4 h-4 arrow-kick" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="btn-snappy inline-flex items-center border border-light-outline px-7 py-3.5 uppercase tracking-widest font-label text-label-lg text-light-on-surface hover:border-light-primary cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>

            {/* Receipt Summary */}
            <aside className="lg:col-span-5 border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8 flex flex-col gap-6">
              <span className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface-variant">
                Order Receipt · {confirmedOrder.date}
              </span>
              <div className="divide-y divide-light-outline-variant">
                {confirmedOrder.items.map((item) => (
                  <div key={`${item.id}-${item.variant}`} className="py-4 flex items-center gap-4">
                    <div className="w-14 h-16 bg-light-surface-container-low shrink-0 overflow-hidden">
                      {item.image && (
                        <ResilientImage
                          src={item.image}
                          alt={item.name}
                          fallbackTitle={item.name}
                          className="w-full h-full object-contain p-1"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-title text-body-sm font-medium text-light-on-surface truncate">
                        {item.name}
                      </p>
                      <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                        {item.variant} · Qty {item.qty}
                      </p>
                    </div>
                    <span className="font-mono text-body-sm text-light-on-surface tabular-nums">
                      ${(item.price * item.qty).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2 text-body-sm">
                <div className="flex justify-between text-light-on-surface-variant">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">${confirmedOrder.subtotal.toFixed(2)}</span>
                </div>
                {confirmedOrder.discount > 0 && (
                  <div className="flex justify-between text-of-our-own">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums">−${confirmedOrder.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-light-on-surface-variant">
                  <span>Shipping</span>
                  <span className="font-mono tabular-nums">
                    {confirmedOrder.shippingCost === 0
                      ? 'Complimentary'
                      : `$${confirmedOrder.shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-light-on-surface-variant">
                  <span>Tax</span>
                  <span className="font-mono tabular-nums">${confirmedOrder.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-light-outline-variant">
                  <span className="font-label text-label-lg uppercase">Total Paid</span>
                  <span className="font-title text-title-lg tabular-nums">
                    ${confirmedOrder.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        ) : (
          /* ACTIVE CHECKOUT STEPS 1–3 */
          <div className="py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 flex flex-col gap-8">
              {/* STEP 1: BAG REVIEW */}
              {step === 1 && (
                <section className="flex flex-col gap-8">
                  <div className="flex flex-col gap-2">
                    <h2 className="font-headline text-headline-sm uppercase text-light-on-surface">
                      Review Your Bag
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {subtotal >= freeShippingThreshold
                        ? 'Your order qualifies for complimentary US ground shipping.'
                        : `Add $${remainingForFreeShipping.toFixed(2)} more to unlock complimentary US shipping.`}
                    </p>
                    <div className="w-full h-1 bg-light-surface-container-high overflow-hidden mt-1">
                      <div
                        className={`h-full w-full progress-elastic ${
                          subtotal >= freeShippingThreshold ? 'bg-of-our-own' : 'bg-light-primary'
                        }`}
                        style={{ transform: `scaleX(${progressPct / 100})` }}
                      />
                    </div>
                  </div>

                  <div className="divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
                    {items.map((item) => {
                      const img = getProductImage(item.id);
                      return (
                        <div
                          key={item.key}
                          className="py-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6"
                        >
                          <div className="w-20 h-24 bg-light-surface-container-low shrink-0 overflow-hidden">
                            {img && (
                              <ResilientImage
                                src={img}
                                alt={item.name}
                                fallbackTitle={item.name}
                                className="w-full h-full object-contain p-2"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col gap-1">
                            <h3 className="font-title text-title-md text-light-on-surface">
                              {item.name}
                            </h3>
                            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                              {item.variant} · ${item.price.toFixed(2)} each
                            </p>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              className="w-fit mt-1 font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant underline underline-offset-4 hover:text-light-error cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-5">
                            <div className="flex items-center border border-light-outline-variant">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="w-9 h-9 inline-flex items-center justify-center font-mono hover:bg-light-surface-container cursor-pointer"
                              >
                                −
                              </button>
                              <span className="w-8 text-center font-mono text-mono-sm tabular-nums">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="w-9 h-9 inline-flex items-center justify-center font-mono hover:bg-light-surface-container cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                            <span className="font-mono text-body-md text-light-on-surface tabular-nums min-w-[72px] text-right">
                              ${(item.price * item.qty).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Gift note & Promo code */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <label className="flex flex-col gap-2">
                      <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant">
                        Gift Note (Optional)
                      </span>
                      <textarea
                        rows={3}
                        value={giftNote}
                        onChange={(e) => setGiftNote(e.target.value)}
                        placeholder="Include a handwritten note inside the keepsake box..."
                        className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none resize-none"
                      />
                    </label>

                    <form onSubmit={handleApplyPromo} className="flex flex-col gap-2">
                      <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant">
                        Promo Code
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Try ARCE10"
                          className="flex-1 bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm uppercase text-light-on-surface focus:border-light-primary focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="btn-snappy border border-light-primary px-5 py-2.5 font-mono text-mono-sm uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>
                      {promoCode && (
                        <p className="font-mono text-[11px] uppercase tracking-wider text-of-our-own">
                          {promoCode} applied — 10% savings unlocked.
                        </p>
                      )}
                      {promoError && (
                        <p className="font-body text-[12px] text-light-error">{promoError}</p>
                      )}
                    </form>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="btn-snappy w-full sm:w-fit inline-flex items-center justify-center gap-3 bg-light-primary text-light-on-primary px-9 py-4 uppercase tracking-widest font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                  >
                    <span>Continue to Shipping</span>
                    <ArrowForward className="w-4 h-4 arrow-kick" />
                  </button>
                </section>
              )}

              {/* STEP 2: SHIPPING */}
              {step === 2 && (
                <section className="flex flex-col gap-8">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-headline text-headline-sm uppercase text-light-on-surface">
                      Shipping &amp; Delivery
                    </h2>
                    {!isSignedIn && (
                      <button
                        type="button"
                        onClick={() => onNavigate('login')}
                        className="font-mono text-[11px] uppercase tracking-widest underline underline-offset-4 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                      >
                        Sign in for saved addresses
                      </button>
                    )}
                  </div>

                  {customer && customer.addresses.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant">
                        Saved Addresses
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {customer.addresses.map((addr) => (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => applySavedAddress(addr.id)}
                            className="text-left border border-light-outline-variant hover:border-light-primary bg-light-surface-container-lowest p-4 transition-colors cursor-pointer"
                          >
                            <span className="font-mono text-[11px] uppercase tracking-widest text-light-on-surface-variant">
                              {addr.label} {addr.isDefault ? '· Default' : ''}
                            </span>
                            <p className="font-body text-body-sm text-light-on-surface mt-1">
                              {addr.street}
                              {addr.apartment ? `, ${addr.apartment}` : ''}
                            </p>
                            <p className="font-body text-[12px] text-light-on-surface-variant">
                              {addr.city}, {addr.state} {addr.postalCode}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5 sm:col-span-2">
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                        Contact Email
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                        Full Name
                      </span>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Full name"
                        className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                        Phone Number
                      </span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5 sm:col-span-2">
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                        Street Address
                      </span>
                      <input
                        type="text"
                        required
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="Street address"
                        className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                        Apt / Suite (Optional)
                      </span>
                      <input
                        type="text"
                        value={apartment}
                        onChange={(e) => setApartment(e.target.value)}
                        placeholder="Apt 4B"
                        className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                        City
                      </span>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Bronx"
                        className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                        State
                      </span>
                      <input
                        type="text"
                        value={stateCode}
                        onChange={(e) => setStateCode(e.target.value)}
                        placeholder="NY"
                        className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                        ZIP / Postal Code
                      </span>
                      <input
                        type="text"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="10451"
                        className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-3 text-body-sm tabular-nums focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>

                  {/* Shipping Methods */}
                  <div className="flex flex-col gap-3">
                    <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant inline-flex items-center gap-2">
                      <Truck className="w-4 h-4" />
                      <span>Delivery Speed</span>
                    </span>
                    <div className="flex flex-col gap-2.5">
                      {SHIPPING_OPTIONS.map((opt) => {
                        const isFree =
                          opt.id === 'standard' && subtotal >= freeShippingThreshold;
                        const active = shippingOption === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setShippingOption(opt.id)}
                            className={`flex items-center justify-between gap-4 border p-4 text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-light-primary bg-light-surface-container-low'
                                : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-outline'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  active ? 'border-light-primary' : 'border-light-outline'
                                }`}
                              >
                                {active && <span className="w-2 h-2 rounded-full bg-light-primary" />}
                              </span>
                              <div>
                                <p className="font-title text-body-sm font-medium text-light-on-surface">
                                  {opt.label}
                                </p>
                                <p className="font-body text-[12px] text-light-on-surface-variant">
                                  {opt.eta}
                                </p>
                              </div>
                            </div>
                            <span className="font-mono text-body-sm text-light-on-surface tabular-nums">
                              {isFree ? 'Complimentary' : `$${opt.price.toFixed(2)}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {shippingError && (
                    <p className="font-body text-body-sm text-light-error">{shippingError}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="btn-snappy inline-flex items-center gap-2 border border-light-outline px-6 py-3.5 uppercase tracking-widest font-mono text-mono-sm hover:border-light-primary cursor-pointer"
                    >
                      <ArrowBack className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleContinueToPayment}
                      className="btn-snappy inline-flex items-center gap-3 bg-light-primary text-light-on-primary px-8 py-3.5 uppercase tracking-widest font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                    >
                      <span>Continue to Payment</span>
                      <ArrowForward className="w-4 h-4 arrow-kick" />
                    </button>
                  </div>
                </section>
              )}

              {/* STEP 3: PAYMENT */}
              {step === 3 && (
                <section className="flex flex-col gap-8">
                  <h2 className="font-headline text-headline-sm uppercase text-light-on-surface">
                    Payment Method
                  </h2>

                  <div className="flex flex-col gap-3">
                    {(
                      [
                        {
                          id: 'card',
                          title: 'Credit or Debit Card',
                          sub: 'Visa, Mastercard, American Express',
                        },
                        {
                          id: 'express',
                          title: 'Express Wallet Pay',
                          sub: 'One-tap checkout confirmation',
                        },
                        {
                          id: 'cod',
                          title: 'Cash on Delivery',
                          sub: `Pay $${total.toFixed(2)} upon delivery verification`,
                        },
                      ] as const
                    ).map((method) => {
                      const active = paymentMethod === method.id;
                      return (
                        <div
                          key={method.id}
                          className={`border transition-colors ${
                            active
                              ? 'border-light-primary bg-light-surface-container-low'
                              : 'border-light-outline-variant bg-light-surface-container-lowest'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentMethod(method.id);
                              setPaymentError(null);
                            }}
                            className="w-full p-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  active ? 'border-light-primary' : 'border-light-outline'
                                }`}
                              >
                                {active && <span className="w-2 h-2 rounded-full bg-light-primary" />}
                              </span>
                              <div>
                                <p className="font-title text-body-sm font-medium text-light-on-surface">
                                  {method.title}
                                </p>
                                <p className="font-body text-[12px] text-light-on-surface-variant">
                                  {method.sub}
                                </p>
                              </div>
                            </div>
                            {method.id === 'card' && <CreditCard className="w-4 h-4 text-light-on-surface-variant" />}
                          </button>

                          {active && method.id === 'card' && (
                            <div className="px-4 pb-5 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-light-outline-variant/60">
                              <label className="flex flex-col gap-1 sm:col-span-2">
                                <span className="font-mono text-[11px] uppercase text-light-on-surface-variant">
                                  Card Number
                                </span>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={cardNumber}
                                  onChange={(e) => setCardNumber(e.target.value)}
                                  placeholder="4242 4242 4242 4242"
                                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm tabular-nums focus:border-light-primary focus:outline-none"
                                />
                              </label>
                              <label className="flex flex-col gap-1">
                                <span className="font-mono text-[11px] uppercase text-light-on-surface-variant">
                                  Expiry (MM / YY)
                                </span>
                                <input
                                  type="text"
                                  value={cardExpiry}
                                  onChange={(e) => setCardExpiry(e.target.value)}
                                  placeholder="09 / 29"
                                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm tabular-nums focus:border-light-primary focus:outline-none"
                                />
                              </label>
                              <label className="flex flex-col gap-1">
                                <span className="font-mono text-[11px] uppercase text-light-on-surface-variant">
                                  Security Code
                                </span>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={cardCvc}
                                  onChange={(e) => setCardCvc(e.target.value)}
                                  placeholder="482"
                                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-sm tabular-nums focus:border-light-primary focus:outline-none"
                                />
                              </label>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <label className="inline-flex items-center gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={billingSame}
                      onChange={(e) => setBillingSame(e.target.checked)}
                      className="w-4 h-4 accent-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-on-surface">
                      Billing address is the same as my shipping address
                    </span>
                  </label>

                  {paymentError && (
                    <p className="font-body text-body-sm text-light-error">{paymentError}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="btn-snappy inline-flex items-center gap-2 border border-light-outline px-6 py-3.5 uppercase tracking-widest font-mono text-mono-sm hover:border-light-primary cursor-pointer"
                    >
                      <ArrowBack className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      className="btn-snappy inline-flex items-center gap-3 bg-light-primary text-light-on-primary px-9 py-4 uppercase tracking-widest font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                    >
                      <span>Place Order · ${total.toFixed(2)}</span>
                      <ArrowForward className="w-4 h-4 arrow-kick" />
                    </button>
                  </div>
                </section>
              )}
            </div>

            {/* Sticky Order Summary Rail */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28 border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-4">
                <h2 className="font-mono text-mono-sm uppercase tracking-widest text-light-on-surface">
                  Order Summary
                </h2>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="divide-y divide-light-outline-variant max-h-[300px] overflow-y-auto pr-1">
                {items.map((item) => {
                  const img = getProductImage(item.id);
                  return (
                    <div key={item.key} className="py-3.5 flex items-center gap-3.5">
                      <div className="w-12 h-14 bg-light-surface-container-low shrink-0 overflow-hidden">
                        {img && (
                          <ResilientImage
                            src={img}
                            alt={item.name}
                            fallbackTitle={item.name}
                            className="w-full h-full object-contain p-1"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-title text-body-sm font-medium text-light-on-surface truncate">
                          {item.name}
                        </p>
                        <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                          {item.variant} × {item.qty}
                        </p>
                      </div>
                      <span className="font-mono text-body-sm text-light-on-surface tabular-nums">
                        ${(item.price * item.qty).toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2.5 text-body-sm">
                <div className="flex justify-between text-light-on-surface-variant">
                  <span>Subtotal</span>
                  <NumberFlowPrice value={subtotal} className="font-mono text-light-on-surface-variant" />
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-of-our-own">
                    <span>Promo ({promoCode})</span>
                    <NumberFlowPrice value={discount} prefix="−$" className="font-mono text-of-our-own" />
                  </div>
                )}
                <div className="flex justify-between text-light-on-surface-variant">
                  <span>Shipping</span>
                  {shippingCost === 0 ? (
                    <span className="font-mono tabular-nums">Complimentary</span>
                  ) : (
                    <NumberFlowPrice value={shippingCost} className="font-mono text-light-on-surface-variant" />
                  )}
                </div>
                <div className="flex justify-between text-light-on-surface-variant">
                  <span>Estimated Tax (NY)</span>
                  <NumberFlowPrice value={tax} className="font-mono text-light-on-surface-variant" />
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-light-outline-variant">
                  <span className="font-label text-label-lg uppercase">Total</span>
                  <NumberFlowPrice value={total} className="font-title text-title-lg" />
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <EditorialSiteFooter
        isSignedIn={isSignedIn}
        onNavigate={onNavigate}
        onOpenCart={onOpenCart}
      />
    </div>
  );
}
