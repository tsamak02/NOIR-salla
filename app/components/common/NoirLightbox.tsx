import { useEffect, useRef } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { ChevronEndIcon, ChevronStartIcon, CloseIcon } from '../icons';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { useScrollLock } from '../../hooks/useScrollLock';

export interface LightboxImage {
  url: string;
  alt?: string;
}

export interface NoirLightboxProps {
  images: LightboxImage[];
  activeIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export function NoirLightbox({
  images,
  activeIndex,
  onChangeIndex,
  onClose,
}: NoirLightboxProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const isOpen = activeIndex !== null && images.length > 0;
  const currentIndex = activeIndex ?? 0;
  const current = images[currentIndex];

  useScrollLock(isOpen);
  useDialogFocus(dialogRef, isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((currentIndex + 1) % images.length);
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((currentIndex - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, currentIndex, images.length, onChangeIndex, onClose]);

  if (!isOpen || !current) return null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={current.alt || t('pages.products.zoom_image', 'Zoom image')}
      className="fixed inset-0 z-[260] flex flex-col bg-[#171717]/95 text-[#F6F2EB]"
    >
      <div className="flex items-center justify-between px-4 sm:px-8 py-4 border-b border-white/10">
        <span className="text-xs tracking-widest uppercase text-noir-sand">
          {currentIndex + 1} / {images.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.elements.close', 'Close')}
          className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-[#F6F2EB] hover:border-noir-gold hover:text-noir-gold transition-colors"
        >
          <CloseIcon className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-10 min-h-0">
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((currentIndex - 1 + images.length) % images.length)}
            aria-label={t('pages.products.previous_image', 'Previous')}
            className="absolute inset-inline-start-3 sm:inset-inline-start-6 z-10 w-11 h-11 inline-flex items-center justify-center bg-[#171717]/80 border border-white/20 hover:border-noir-gold"
          >
            <ChevronStartIcon className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
          </button>
        )}

        <img
          src={current.url}
          alt={current.alt || ''}
          width={1200}
          height={900}
          className="max-h-full max-w-full w-auto h-auto object-contain select-none"
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((currentIndex + 1) % images.length)}
            aria-label={t('pages.products.next_image', 'Next')}
            className="absolute inset-inline-end-3 sm:inset-inline-end-6 z-10 w-11 h-11 inline-flex items-center justify-center bg-[#171717]/80 border border-white/20 hover:border-noir-gold"
          >
            <ChevronEndIcon className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
