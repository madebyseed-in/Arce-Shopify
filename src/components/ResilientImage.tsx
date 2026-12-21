import { useEffect, useRef, useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  darkFallback?: boolean;
  priority?: boolean;
  width?: number;
  height?: number;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  darkFallback = false,
  priority = false,
  width,
  height,
}: ResilientImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setHasError(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center p-6 text-center ${
          darkFallback
            ? 'bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant'
            : 'bg-light-surface-container text-light-on-surface border border-light-outline-variant'
        } ${className}`}
      >
        <span className="font-mono text-mono-sm uppercase tracking-widest opacity-70">
          ARCE · NYC
        </span>
        <span className="font-display text-headline-sm uppercase mt-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onLoad={() => setIsLoaded(true)}
      onError={() => {
        setIsLoaded(true);
        setHasError(true);
      }}
      className={`img-skeleton ${darkFallback ? 'img-skeleton--dark' : ''} ${
        isLoaded ? 'is-loaded' : 'is-loading'
      } ${className}`}
    />
  );
}
