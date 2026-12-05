import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { ChevronEndIcon, ChevronStartIcon } from '../icons';

export interface ScrollCarouselProps {
  children: ReactNode;
  ariaLabel?: string;
  className?: string;
  trackClassName?: string;
  showControls?: boolean;
}

export function ScrollCarousel({
  children,
  ariaLabel,
  className = '',
  trackClassName = '',
  showControls = true,
}: ScrollCarouselProps) {
  const { t } = useTranslation();
  const trackRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const offset = Math.abs(el.scrollLeft);
    setCanPrev(offset > 4);
    setCanNext(offset < maxScroll - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    syncScrollState();
    const ro = new ResizeObserver(syncScrollState);
    ro.observe(el);
    return () => ro.disconnect();
  }, [syncScrollState, children]);

  const scrollByStep = useCallback((direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const isRtl = document.documentElement.dir === 'rtl';
    const delta = Math.max(260, el.clientWidth * 0.78) * direction * (isRtl ? -1 : 1);
    el.scrollBy({ left: delta, behavior: 'smooth' });
  }, []);

  return (
    <div className={`relative ${className}`} role="region" aria-label={ariaLabel} aria-labelledby={!ariaLabel ? labelId : undefined}>
      <div
        ref={trackRef}
        onScroll={syncScrollState}
        className={`flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth ${trackClassName}`}
      >
        {children}
      </div>

      {showControls && (canPrev || canNext) && (
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            disabled={!canPrev}
            aria-label={t('pages.products.previous_image', 'Previous')}
            className="w-10 h-10 inline-flex items-center justify-center border border-noir-sand bg-white text-noir-ink hover:border-noir-charcoal disabled:opacity-30 transition-colors"
          >
            <ChevronStartIcon className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            disabled={!canNext}
            aria-label={t('pages.products.next_image', 'Next')}
            className="w-10 h-10 inline-flex items-center justify-center border border-noir-sand bg-white text-noir-ink hover:border-noir-charcoal disabled:opacity-30 transition-colors"
          >
            <ChevronEndIcon className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
