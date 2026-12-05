import { useState } from 'react';
import { SallaMetadata } from '@salla.sa/twilight-components-react/metadata';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { ChevronDownIcon } from '../icons';

interface ProductMetadataProps {
  className?: string;
}

export function ProductMetadata({ className }: ProductMetadataProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section
      className={`noir-fragrance-specs py-5${className ? ` ${className}` : ''}`}
      aria-label={t('pages.products.fragrance_specs', 'Olfactory Profile & Specifications')}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="noir-metadata-panel"
        className="w-full flex items-center justify-between gap-4 text-start group"
      >
        <span className="noir-eyebrow group-hover:text-noir-ink transition-colors">
          {t('pages.products.fragrance_specs', 'Olfactory Profile & Specifications')}
        </span>
        <ChevronDownIcon
          className={`w-4 h-4 text-noir-muted transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <div id="noir-metadata-panel" hidden={!isOpen} className="pt-3">
        <SallaMetadata />
      </div>
    </section>
  );
}
