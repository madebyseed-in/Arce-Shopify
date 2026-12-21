import { Check, ShoppingBag } from './Icons';

interface CartToastProps {
  message: string | null;
  onOpenCart: () => void;
  onDismiss: () => void;
}

export function CartToast({ message, onOpenCart, onDismiss }: CartToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-50 toast-pop-anim"
    >
      <div className="bg-light-primary text-light-on-primary border border-light-on-primary/20 shadow-[0_20px_40px_-12px_rgba(32,27,23,0.45)] px-5 py-3 flex items-center gap-4">
        <span className="inline-flex items-center justify-center w-6 h-6 bg-of-our-own text-on-of-our-own check-burst-in shrink-0">
          <Check className="w-3.5 h-3.5" />
        </span>
        <span className="font-mono text-mono-sm uppercase tracking-wider whitespace-nowrap">
          {message}
        </span>
        <button
          type="button"
          onClick={() => {
            onDismiss();
            onOpenCart();
          }}
          className="btn-snappy inline-flex items-center gap-1.5 font-mono text-mono-sm uppercase tracking-widest text-light-on-primary underline underline-offset-4 hover:opacity-80 cursor-pointer whitespace-nowrap"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>View Bag</span>
        </button>
      </div>
    </div>
  );
}
