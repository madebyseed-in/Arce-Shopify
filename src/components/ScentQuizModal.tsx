import { useEffect, useState, type CSSProperties } from 'react';
import { X, ArrowRight, RotateCcw } from 'lucide-react';
import { SIGNATURE_SCENTS, Product } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

const delayStyle = (ms: number): CSSProperties => ({ '--delay': `${ms}ms` } as CSSProperties);

interface ScentQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (id: string, name: string, price: number, variant: string) => void;
  onOpenProduct: (product: Product) => void;
}

const QUESTIONS = [
  {
    prompt: 'What atmosphere feels most like your world right now?',
    options: [
      {
        label: 'Quiet mornings, sunlit interiors, familiar comfort',
        scentId: 'moon-dust',
      },
      {
        label: 'Cool air after rainfall, crisp greenery, effortless calm',
        scentId: 'of-our-own',
      },
      {
        label: 'Late evenings, candlelit rooms, magnetic warmth',
        scentId: 'nostalgia',
      },
    ],
  },
  {
    prompt: 'Which ingredient pairing draws you in first?',
    options: [
      {
        label: 'Bergamot, pink pepper, iris & cedarwood',
        scentId: 'moon-dust',
      },
      {
        label: 'Green fig, black tea, vetiver & mineral accord',
        scentId: 'of-our-own',
      },
      {
        label: 'Cardamom, golden amber & smoked cedarwood',
        scentId: 'nostalgia',
      },
    ],
  },
  {
    prompt: 'How do you want your fragrance to linger?',
    options: [
      {
        label: 'Warm, refined, calm, close to the skin',
        scentId: 'moon-dust',
      },
      {
        label: 'Fresh, modern, clean and understated',
        scentId: 'of-our-own',
      },
      {
        label: 'Bold, smoky, mysterious with a distinctive trail',
        scentId: 'nostalgia',
      },
    ],
  },
];

export function ScentQuizModal({
  isOpen,
  onClose,
  onAddToCart,
  onOpenProduct,
}: ScentQuizModalProps) {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({
    'moon-dust': 0,
    'of-our-own': 0,
    nostalgia: 0,
  });
  const [resultId, setResultId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAnswer = (scentId: string) => {
    const nextScores = { ...scores, [scentId]: (scores[scentId] || 0) + 1 };
    setScores(nextScores);

    if (step + 1 < QUESTIONS.length) {
      setStep(step + 1);
    } else {
      const winner = Object.entries(nextScores).sort((a, b) => b[1] - a[1])[0][0];
      setResultId(winner);
    }
  };

  const resetQuiz = () => {
    setStep(0);
    setScores({ 'moon-dust': 0, 'of-our-own': 0, nostalgia: 0 });
    setResultId(null);
  };

  const matchedScent =
    SIGNATURE_SCENTS.find((s) => s.id === resultId) ?? SIGNATURE_SCENTS[0];

  return (
    <div
      className="overlay-backdrop-anim fixed inset-0 z-50 bg-light-primary/60 flex items-center justify-center p-4 sm:p-page-margin"
      role="dialog"
      aria-modal="true"
      aria-label="ARCE Scent Finder Quiz"
      onClick={onClose}
    >
      <div
        className="modal-panel-anim bg-light-surface border border-light-outline-variant w-full max-w-2xl p-6 sm:p-gutter-xl flex flex-col gap-gutter-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant">
            {resultId
              ? 'Your Signature Pairing'
              : `Scent Finder Quiz · Question 0${step + 1} of 0${QUESTIONS.length}`}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scent quiz"
            className="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {!resultId ? (
          <div key={`step-${step}`} className="quote-swap-anim flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-md uppercase text-light-on-surface text-balance">
              {QUESTIONS[step].prompt}
            </h2>
            <div className="flex flex-col gap-3">
              {QUESTIONS[step].options.map((opt, idx) => (
                <button
                  key={opt.label}
                  type="button"
                  style={delayStyle(idx * 60)}
                  onClick={() => handleAnswer(opt.scentId)}
                  className="stagger-child btn-snappy text-left border border-light-outline-variant bg-light-surface-container-lowest px-5 py-4 hover:border-light-primary hover:bg-light-surface-container flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-body text-body-md text-light-on-surface">
                    {opt.label}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-light-on-surface-variant arrow-kick" strokeWidth={1.5} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div key={`result-${resultId}`} className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-lg items-center">
            <div className="sm:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-center justify-center bottle-elastic-trigger">
              <ResilientImage
                src={matchedScent.image}
                alt={matchedScent.alt}
                fallbackTitle={matchedScent.shortName}
                className="pdp-hero-bottle bottle-elastic w-48 h-48 object-contain"
              />
            </div>
            <div className="stagger-child sm:col-span-7 flex flex-col gap-gutter-md" style={delayStyle(100)}>
              <div>
                <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">
                  {matchedScent.subtitle}
                </span>
                <h2 className="font-headline text-headline-md uppercase text-light-on-surface mt-1">
                  {matchedScent.name}
                </h2>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {matchedScent.story}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(
                      matchedScent.id,
                      matchedScent.shortName,
                      matchedScent.price,
                      matchedScent.defaultVariant
                    );
                    onClose();
                  }}
                  className="btn-snappy bg-light-primary text-light-on-primary px-5 py-3 font-label text-label-lg uppercase tracking-widest hover:bg-light-primary-container cursor-pointer"
                >
                  Add {matchedScent.defaultVariant} — ${matchedScent.price}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProduct(matchedScent);
                  }}
                  className="btn-snappy border border-light-outline-variant px-4 py-3 font-mono text-mono-sm uppercase tracking-wider text-light-on-surface hover:border-light-primary cursor-pointer"
                >
                  View Notes
                </button>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="btn-snappy inline-flex items-center gap-1.5 font-mono text-mono-sm uppercase text-light-on-surface-variant hover:text-light-on-surface py-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Retake</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
