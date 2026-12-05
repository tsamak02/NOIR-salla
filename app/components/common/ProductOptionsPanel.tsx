import { useState, type ReactNode } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { ChevronDownIcon } from '../icons';

export interface PanelOption {
  id: number | string;
  name?: string;
  type?: string;
  required?: boolean;
  details?: Array<{ name?: string; value?: unknown; is_selected?: boolean }>;
}

export interface ProductOptionsPanelProps {
  options?: PanelOption[];
  collapsible?: boolean;
  children: ReactNode;
}

export function ProductOptionsPanel({
  options,
  collapsible = false,
  children,
}: ProductOptionsPanelProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(!collapsible);

  if (!collapsible) {
    return <div className="options-plain">{children}</div>;
  }

  return (
    <div className="options-panel">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between py-2 text-sm font-medium text-noir-ink"
      >
        <span>
          {t('pages.products.options_title', 'Select Options')}
          {options?.length ? ` (${options.length})` : ''}
        </span>
        <ChevronDownIcon
          className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      <div className={`collapse-content ${open ? 'is-opened' : 'is-closed'}`}>
        <div>{children}</div>
      </div>
    </div>
  );
}
