import { useEffect, useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { Product } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (id: string, name: string, price: number, variant: string) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  useEffect(() => {
    setSelectedVariantIdx(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant = product.variants[selectedVariantIdx] ?? product.variants[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-light-primary/60 flex items-center justify-center p-4 sm:p-page-margin"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="bg-light-surface border border-light-outline-variant w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:col-span-6 bg-light-surface-container-lowest p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-light-outline-variant">
          <ResilientImage
            src={product.image}
            alt={product.alt}
            fallbackTitle={product.shortName}
            className="w-full max-h-[380px] object-contain"
          />
        </div>

        <div className="md:col-span-6 p-6 sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant block mb-1">
                  {product.indexLabel ? `${product.indexLabel} · ` : ''}
                  {product.subtitle}
                </span>
                <h2 className="font-headline text-headline-md uppercase text-light-on-surface">
                  {product.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container shrink-0"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              {product.story}
            </p>

            {product.notes ? (
              <div className="border-t border-b border-light-outline-variant py-4 flex flex-col gap-2">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                    Top
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface">
                    {product.notes.top}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                    Heart
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface">
                    {product.notes.heart}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                    Base
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface">
                    {product.notes.base}
                  </span>
                </div>
              </div>
            ) : (
              <div className="border-t border-b border-light-outline-variant py-4">
                <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant block mb-1">
                  Details
                </span>
                <p className="font-body text-body-sm text-light-on-surface">
                  {product.notesSummary}
                </p>
              </div>
            )}

            {product.variants.length > 1 && (
              <div className="flex flex-col gap-2">
                <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                  Select Format
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant, idx) => {
                    const active = idx === selectedVariantIdx;
                    return (
                      <button
                        key={variant.size}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={`px-4 py-2 font-mono text-mono-sm uppercase tracking-wider border transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-transparent text-light-on-surface border-light-outline-variant hover:border-light-primary'
                        }`}
                      >
                        {variant.size} — ${variant.price.toFixed(0)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                {activeVariant.label || activeVariant.size}
              </span>
              <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                ${activeVariant.price.toFixed(2)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onAddToCart(
                  product.id,
                  product.shortName,
                  activeVariant.price,
                  activeVariant.size
                );
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary py-gutter-md px-gutter-xl uppercase tracking-widest hover:bg-light-primary-container transition-colors"
            >
              <span className="font-label text-label-lg">Add to Bag</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
