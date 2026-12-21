import { useEffect, useState, type CSSProperties } from 'react';
import { X, ArrowLeft, Check } from 'lucide-react';
import { NumberFlowPrice } from './NumberFlowPrice';

const delayStyle = (ms: number): CSSProperties => ({ '--delay': `${ms}ms` } as CSSProperties);

export interface CartItem {
  key: string;
  id: string;
  name: string;
  price: number;
  variant: string;
  qty: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onClearCart: () => void;
  onOpenOrderProcess?: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onClearCart,
  onOpenOrderProcess,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [cityPostal, setCityPostal] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [confirmedItems, setConfirmedItems] = useState<CartItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length > 0 && step === 'confirmed') {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const freeShippingThreshold = 75;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const shippingCost = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 8;
  const progressPct = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    setOrderNumber(`ARCE-${randomCode}`);
    setConfirmedTotal(subtotal + shippingCost);
    setConfirmedItems([...items]);
    onClearCart();
    setStep('confirmed');
  };

  const handleCloseDrawer = () => {
    if (step === 'confirmed') {
      setStep('bag');
    }
    onClose();
  };

  return (
    <div
      className="overlay-backdrop-anim fixed inset-0 z-50 bg-light-primary/50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={handleCloseDrawer}
    >
      <div
        className="drawer-panel-anim bg-light-surface border-l border-light-outline-variant w-full max-w-md h-full flex flex-col justify-between p-6 sm:p-gutter-xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {step === 'bag' && (
          <>
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md">
                <h2 className="font-headline text-headline-sm uppercase text-light-on-surface">
                  Your Bag
                </h2>
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  aria-label="Close shopping bag"
                  className="btn-snappy w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {subtotal >= freeShippingThreshold
                    ? 'You have unlocked complimentary US shipping.'
                    : `Add $${remainingForFreeShipping.toFixed(2)} more for complimentary US shipping.`}
                </p>
                <div className="w-full h-1.5 bg-light-surface-container-high overflow-hidden">
                  <div
                    className={`h-full w-full progress-elastic ${
                      subtotal >= freeShippingThreshold ? 'bg-of-our-own' : 'bg-light-primary'
                    }`}
                    style={{ transform: `scaleX(${progressPct / 100})` }}
                  />
                </div>
              </div>

              <div className="flex flex-col divide-y divide-light-outline-variant max-h-[55vh] overflow-y-auto">
                {items.length === 0 ? (
                  <div className="stagger-child py-gutter-xl flex flex-col gap-gutter-sm">
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Your bag is currently empty.
                    </p>
                    <p className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                      Explore FORM 01, FORM 02, FORM 03, The Discovery Set, or The Signature Gift Set.
                    </p>
                  </div>
                ) : (
                  items.map((item, idx) => (
                    <div
                      key={item.key}
                      style={delayStyle(Math.min(idx, 5) * 55)}
                      className="stagger-child py-gutter-md flex items-center justify-between gap-gutter-md"
                    >
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <span className="font-title text-title-md text-light-on-surface truncate">
                          {item.name}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {item.variant} · ${item.price.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center gap-gutter-sm border border-light-outline-variant px-gutter-sm py-gutter-xs shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="btn-snappy font-mono text-mono-sm px-gutter-xs py-1 hover:text-light-secondary cursor-pointer"
                        >
                          −
                        </button>
                        <span
                          key={item.qty}
                          className="qty-punch-up font-mono text-mono-sm tabular-nums min-w-[1.25rem] text-center inline-block"
                        >
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="btn-snappy font-mono text-mono-sm px-gutter-xs py-1 hover:text-light-secondary cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-light-outline-variant pt-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-baseline justify-between">
                <span className="font-label text-label-lg uppercase text-light-on-surface">
                  Subtotal
                </span>
                <NumberFlowPrice
                  value={subtotal}
                  className="font-title text-title-lg text-light-on-surface"
                />
              </div>
              <button
                type="button"
                disabled={items.length === 0}
                onClick={() => {
                  if (onOpenOrderProcess) {
                    onClose();
                    onOpenOrderProcess();
                  } else {
                    setStep('checkout');
                  }
                }}
                className="btn-snappy w-full bg-light-primary text-light-on-primary py-gutter-md px-gutter-lg rounded-none uppercase tracking-widest hover:bg-light-primary-container disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span className="font-label text-label-lg">
                  {onOpenOrderProcess ? 'Proceed to Order Process' : 'Proceed to Checkout'}
                </span>
              </button>
              {onOpenOrderProcess && items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="font-mono text-[11px] uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface underline underline-offset-4 cursor-pointer self-center"
                >
                  Quick Express Checkout
                </button>
              )}
            </div>
          </>
        )}

        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex flex-col justify-between h-full gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="inline-flex items-center gap-2 font-mono text-mono-sm uppercase tracking-wider text-light-on-surface hover:opacity-75"
                >
                  <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                  <span>Back to Bag</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  aria-label="Close shopping bag"
                  className="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <h2 className="font-headline text-headline-sm uppercase text-light-on-surface">
                Shipping &amp; Order Details
              </h2>

              <div className="flex flex-col gap-gutter-md">
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                    Full Name
                  </span>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                    Email for Receipt
                  </span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                    Street Address
                  </span>
                  <input
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="742 Grand Concourse, Apt 4B"
                    className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                    City, State &amp; ZIP
                  </span>
                  <input
                    required
                    type="text"
                    value={cityPostal}
                    onChange={(e) => setCityPostal(e.target.value)}
                    placeholder="Bronx, NY 10451"
                    className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>
            </div>

            <div className="border-t border-light-outline-variant pt-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
                <span>US Shipping</span>
                <span className="font-mono tabular-nums">
                  {shippingCost === 0 ? 'Complimentary' : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex items-baseline justify-between pt-2 border-t border-light-outline-variant">
                <span className="font-label text-label-lg uppercase text-light-on-surface">
                  Total
                </span>
                <NumberFlowPrice
                  value={subtotal + shippingCost}
                  className="font-title text-title-lg text-light-on-surface"
                />
              </div>
              <button
                type="submit"
                className="btn-snappy w-full mt-2 bg-light-primary text-light-on-primary py-gutter-md px-gutter-lg rounded-none uppercase tracking-widest hover:bg-light-primary-container cursor-pointer"
              >
                <span className="font-label text-label-lg">Place Order</span>
              </button>
            </div>
          </form>
        )}

        {step === 'confirmed' && (
          <div className="flex flex-col justify-between h-full gap-gutter-lg">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant">
                  Order Receipt
                </span>
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  aria-label="Close shopping bag"
                  className="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <div className="stagger-child bg-of-our-own-tint border border-of-our-own/25 p-5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-of-our-own">
                  <Check className="w-4 h-4 check-burst-in" strokeWidth={2} />
                  <span className="font-mono text-mono-sm uppercase tracking-wider">
                    Order #{orderNumber} Confirmed — Preparing Shipment
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface">
                  Thank you, {fullName || 'friend'}. Hand-poured in NYC and queued for dispatch to{' '}
                  {cityPostal || 'your address'}.
                </p>
              </div>

              <div className="flex flex-col divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
                {confirmedItems.map((item) => (
                  <div
                    key={item.key}
                    className="py-3 flex items-center justify-between text-body-sm"
                  >
                    <span>
                      {item.name} ({item.variant}) × {item.qty}
                    </span>
                    <span className="font-mono tabular-nums">
                      ${(item.price * item.qty).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-baseline justify-between">
                <span className="font-label text-label-lg uppercase">Total Paid</span>
                <span className="font-title text-title-lg tabular-nums">
                  ${confirmedTotal.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseDrawer}
              className="w-full bg-light-primary text-light-on-primary py-gutter-md px-gutter-lg rounded-none uppercase tracking-widest hover:bg-light-primary-container transition-colors"
            >
              <span className="font-label text-label-lg">Continue Exploring</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
