import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { X, ArrowRight, Search } from 'lucide-react';
import { ALL_CATALOG_PRODUCTS, Product } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

const delayStyle = (ms: number): CSSProperties => ({ '--delay': `${ms}ms` } as CSSProperties);

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function SearchOverlay({
  isOpen,
  onClose,
  onSelectProduct,
  onQuickAdd,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matches = q
    ? ALL_CATALOG_PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          (p.productCategory && p.productCategory.toLowerCase().includes(q)) ||
          (p.shortDescription && p.shortDescription.toLowerCase().includes(q)) ||
          p.notesSummary.toLowerCase().includes(q) ||
          p.story.toLowerCase().includes(q)
      )
    : ALL_CATALOG_PRODUCTS;

  return (
    <div
      className="overlay-backdrop-anim fixed inset-0 z-50 bg-light-primary/60 flex items-start justify-center pt-16 sm:pt-24 px-5 sm:px-page-margin"
      role="dialog"
      aria-modal="true"
      aria-label="Search ARCE catalog"
      onClick={onClose}
    >
      <div
        className="modal-panel-anim bg-light-surface border border-light-outline-variant w-full max-w-2xl p-6 sm:p-gutter-xl flex flex-col gap-gutter-lg max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md">
          <span className="font-label text-label-lg uppercase text-light-on-surface">
            Search ARCE
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-light-on-surface-variant absolute left-4 pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by FORM, note (cedar, iris, fig, amber), or Discovery Set..."
            className="w-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface pl-11 pr-gutter-md py-gutter-md rounded-none font-body text-body-md focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-col divide-y divide-light-outline-variant overflow-y-auto pr-1">
          {matches.length === 0 ? (
            <div className="py-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <p className="font-title text-title-md text-light-on-surface">
                No fragrances matched “{query}”
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Try searching for FORM 01, FORM 02, FORM 03, Discovery Set, Gift Set, fig, or cedarwood.
              </p>
            </div>
          ) : (
            matches.map((product, idx) => (
              <div
                key={product.id}
                style={delayStyle(Math.min(idx, 5) * 45)}
                className="stagger-child py-gutter-md flex items-center justify-between gap-gutter-md group"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(product);
                  }}
                  className="bottle-elastic-trigger flex items-center gap-gutter-md text-left flex-1 min-w-0 cursor-pointer"
                >
                  <div className="w-14 h-14 shrink-0 bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center p-1 overflow-hidden">
                    <ResilientImage
                      src={product.image}
                      alt={product.alt}
                      fallbackTitle={product.shortName}
                      className="bottle-elastic w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface truncate group-hover:underline underline-offset-4">
                      {product.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {product.notesSummary}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-gutter-md shrink-0">
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    ${product.price.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickAdd(product);
                      onClose();
                    }}
                    className="btn-snappy inline-flex items-center gap-1 border border-light-outline-variant px-3 py-2 font-mono text-mono-sm uppercase tracking-wider text-light-on-surface hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary whitespace-nowrap cursor-pointer"
                  >
                    <span>Add</span>
                    <ArrowRight className="w-3.5 h-3.5 arrow-kick" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
