import { useEffect, useState } from 'react';
import { X, Check } from 'lucide-react';
import { FOUNDER_IMAGE } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

export type EditorialTopic =
  | 'story'
  | 'offer'
  | 'journal'
  | 'sustainability'
  | 'faq'
  | null;

interface EditorialModalProps {
  topic: EditorialTopic;
  onClose: () => void;
}

export function EditorialModal({ topic, onClose }: EditorialModalProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (!topic) return;
    setSubscribed(false);
    setEmail('');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [topic, onClose]);

  if (!topic) return null;

  const handleOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
  };

  return (
    <div
      className="overlay-backdrop-anim fixed inset-0 z-50 bg-light-primary/60 flex items-center justify-center p-4 sm:p-page-margin"
      role="dialog"
      aria-modal="true"
      aria-label="ARCE editorial information"
      onClick={onClose}
    >
      <div
        className="modal-panel-anim bg-light-surface border border-light-outline-variant w-full max-w-2xl p-6 sm:p-gutter-xl flex flex-col gap-gutter-lg max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant">
            {topic === 'story' && 'Behind the Bottle · The Bronx, NY'}
            {topic === 'offer' && 'ARCE Family · 10% Welcome Offer'}
            {topic === 'journal' && 'Our Words · Journal'}
            {topic === 'sustainability' && 'Responsibility & Craft'}
            {topic === 'faq' && 'FAQs, Shipping & Returns'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {topic === 'story' && (
          <div className="flex flex-col gap-gutter-md">
            <div className="aspect-[16/9] overflow-hidden border border-light-outline-variant">
              <ResilientImage
                src={FOUNDER_IMAGE.src}
                alt={FOUNDER_IMAGE.alt}
                fallbackTitle="Keta Burke-Williams"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <h2 className="font-headline text-headline-md uppercase text-light-on-surface">
              A World We Build For All Of Us
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              Founded in the Bronx by Keta Burke-Williams, ARCE is an independent fine fragrance
              house celebrating the often overlooked narratives of everyday life. Each formula is
              blended and hand-poured in small batches in New York City using clean, vegan,
              cruelty-free ingredients without parabens, phthalates, or dyes.
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              Every scent is crafted without gender boundaries—designed as an intimate world you
              step into each morning and carry with you after dusk.
            </p>
          </div>
        )}

        {topic === 'offer' && (
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md uppercase text-light-on-surface">
              Take 10% Off Your First World
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              Join the ARCE Family for early access to limited collaborations, small-batch
              restocks from our Bronx studio, and 10% off your first Eau de Parfum or Discovery Set.
            </p>
            {subscribed ? (
              <div className="stagger-child bg-of-our-own-tint border border-of-our-own/25 p-4 flex items-center gap-3 text-of-our-own">
                <Check className="w-4 h-4 shrink-0 check-burst-in" strokeWidth={2} />
                <span className="font-mono text-mono-sm uppercase tracking-wider">
                  Welcome to ARCE — use code WORLD10 at checkout.
                </span>
              </div>
            ) : (
              <form onSubmit={handleOfferSubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-snappy bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg uppercase tracking-widest hover:bg-light-primary-container whitespace-nowrap cursor-pointer"
                >
                  Unlock 10% Off
                </button>
              </form>
            )}
          </div>
        )}

        {topic === 'journal' && (
          <div className="flex flex-col gap-gutter-md divide-y divide-light-outline-variant">
            <div className="pb-4">
              <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                Notes from the Bronx · 01
              </span>
              <h3 className="font-headline text-headline-sm uppercase text-light-on-surface mt-1">
                Why Scent Belongs Beyond Binary Labels
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-2 leading-relaxed">
                Fragrance reacts to skin chemistry, memory, and weather—not marketing departments.
                Here is how we compose woody, citrus, and floral accords for everyone.
              </p>
            </div>
            <div className="pt-4 pb-4">
              <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                Ritual · 02
              </span>
              <h3 className="font-headline text-headline-sm uppercase text-light-on-surface mt-1">
                Inside The Forms Collection: Fragrance, Given Form.
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-2 leading-relaxed">
                Three distinct olfactory studies in 100 ml Eau de Parfum—Cedar &amp; Iris, Fig &amp;
                Mineral, and Amber &amp; Smoke—crafted for quiet, lasting presence.
              </p>
            </div>
          </div>
        )}

        {topic === 'sustainability' && (
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md uppercase text-light-on-surface">
              Intentional Formulation &amp; Small-Batch NYC Production
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              Every ARCE fragrance is compounded and bottled in New York City in small batches to
              eliminate excess inventory waste. Our formulas are 100% vegan, cruelty-free, and
              housed in recyclable glass flacons with FSC-certified paperboard packaging.
            </p>
          </div>
        )}

        {topic === 'faq' && (
          <div className="flex flex-col gap-gutter-md divide-y divide-light-outline-variant">
            <div className="pb-4">
              <h3 className="font-title text-title-md uppercase text-light-on-surface">
                How does complimentary US shipping work?
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Orders over $75 ship free anywhere in the continental United States. Orders under
                $75 ship for a flat $8 rate from our New York studio within 2 business days.
              </p>
            </div>
            <div className="pt-4 pb-4">
              <h3 className="font-title text-title-md uppercase text-light-on-surface">
                Can I sample before buying a 100 ml bottle?
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Yes—ARCE The Discovery Set ($24) includes three 2 ml testers of FORM 01, FORM 02,
                and FORM 03 so you can wear each fragrance on your skin before choosing a full bottle.
              </p>
            </div>
            <div className="pt-4">
              <h3 className="font-title text-title-md uppercase text-light-on-surface">
                What is your return policy?
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Unopened 100 ml bottles and sets may be returned within 30 days of delivery. Reach
                our studio anytime at service@arce.nyc.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
