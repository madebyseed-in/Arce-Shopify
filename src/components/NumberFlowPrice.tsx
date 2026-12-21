import { useMemo } from 'react';

interface NumberFlowPriceProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Smooth vertical slot-reel rolling price animation (NumberFlow-style)
 * with zero external runtime weight and strict tabular numeral alignment.
 */
export function NumberFlowPrice({
  value,
  prefix = '$',
  suffix = '',
  decimals = 2,
  className = '',
}: NumberFlowPriceProps) {
  const safeValue = Number.isFinite(value) ? value : 0;
  const formatted = useMemo(() => {
    return safeValue.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }, [safeValue, decimals]);

  const chars = formatted.split('');
  // Index from right so decimal and ones digits keep stable columns across value changes
  const total = chars.length;

  return (
    <span
      className={`nf-price ${className}`}
      aria-label={`${prefix}${formatted}${suffix}`}
    >
      <span aria-hidden="true" className="nf-price__inner">
        {prefix && <span className="nf-price__static">{prefix}</span>}
        {chars.map((char, idx) => {
          const isDigit = char >= '0' && char <= '9';
          const key = `col-${total - idx}`;
          if (!isDigit) {
            return (
              <span key={`${key}-${char}`} className="nf-price__static">
                {char}
              </span>
            );
          }

          const digit = Number(char);
          const delayMs = Math.max(0, (total - idx - 1) * 28);
          return (
            <span key={key} className="nf-price__digit-window">
              <span
                className="nf-price__reel"
                style={{
                  transform: `translate3d(0, -${digit * 10}%, 0)`,
                  transitionDelay: `${Math.min(delayMs, 140)}ms`,
                }}
              >
                {DIGITS.map((d) => (
                  <span key={d} className="nf-price__digit">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
        {suffix && <span className="nf-price__static">{suffix}</span>}
      </span>
    </span>
  );
}
