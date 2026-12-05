import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { ChevronEndIcon } from '../icons';
import { NoirLink } from './NoirLink';

export interface SectionHeaderProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  actionUrl?: string;
  actionLabel?: string;
  align?: 'start' | 'center';
  light?: boolean;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  actionUrl,
  actionLabel,
  align = 'start',
  light = false,
}: SectionHeaderProps) {
  const { t } = useTranslation();
  if (!title && !eyebrow && !description && !actionUrl) return null;

  const isCentered = align === 'center';

  return (
    <div
      className={`mb-8 md:mb-10 flex flex-col gap-4 ${
        isCentered
          ? 'items-center text-center'
          : 'md:flex-row md:items-end md:justify-between text-start'
      }`}
    >
      <div className={isCentered ? 'max-w-2xl mx-auto' : 'max-w-2xl'}>
        {eyebrow && <p className="noir-eyebrow mb-2">{eyebrow}</p>}
        {title && (
          <h2
            className={`noir-section-title text-2xl sm:text-3xl ${
              light ? '!text-[#F6F2EB]' : ''
            }`}
          >
            {title}
          </h2>
        )}
        {description && (
          <p
            className={`noir-section-subtitle mt-2.5 ${
              light ? '!text-[#DCD1C0]' : ''
            }`}
          >
            {description}
          </p>
        )}
      </div>

      {actionUrl && (
        <NoirLink
          href={actionUrl}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest border-b pb-1 shrink-0 transition-colors ${
            light
              ? 'text-[#F6F2EB] border-[#AA9168] hover:text-[#AA9168]'
              : 'text-noir-ink border-noir-sand hover:border-noir-charcoal hover:text-noir-gold'
          }`}
        >
          <span>{actionLabel || t('common.elements.view_all', 'View All')}</span>
          <ChevronEndIcon className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
        </NoirLink>
      )}
    </div>
  );
}
