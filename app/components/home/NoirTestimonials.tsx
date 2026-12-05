import { SallaReviews } from '@salla.sa/twilight-components-react/reviews';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import { readOptionValue } from '../../lib/themeSetting';
import { sanitizeCssColor } from '../../lib/themeVars';
import { resolveLinkUrl } from '../../lib/resolveUrl';
import { SectionHeader } from '../common';

type ReviewType = 'all' | 'store' | 'products';
type SortMode = 'latest' | 'top_rating' | 'random';

export function NoirTestimonials({ data: rawData }: HomeComponentsProps) {
  const { t } = useTranslation();
  const data = (rawData ?? {}) as Record<string, unknown>;
  if (data.is_visible === false) return null;

  const type = readOptionValue(
    data.reviews_type ?? data.type,
    ['all', 'store', 'products'] as const,
    'all'
  ) as ReviewType;
  const sort = readOptionValue(
    data.sort,
    ['latest', 'top_rating', 'random'] as const,
    'latest'
  ) as SortMode;
  const limit = Math.max(1, Math.min(12, Number(data.limit) || 6));
  const hideCustomerInfo = Boolean(data.hide_customer_info);
  const displayAllUrl = resolveLinkUrl(data.display_all_url);

  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : t('blocks.home.testimonials', 'Client Reviews');
  const bg = sanitizeCssColor(data.background_color, '#FFFFFF');

  return (
    <section
      className="noir-home-section"
      style={{ backgroundColor: bg }}
      data-component="noir-testimonials"
    >
      <div className="container">
        <SectionHeader
          eyebrow={t('blocks.home.testimonials', 'Testimonials')}
          title={title}
          actionUrl={displayAllUrl || '/testimonials'}
          actionLabel={t('common.elements.view_all', 'View All')}
        />

        <SallaReviews
          type={type}
          sort={sort}
          limit={limit}
          {...(displayAllUrl ? { displayAllLink: true } : {})}
          {...(hideCustomerInfo ? { hideCustomerInfo: true } : {})}
        />
      </div>
    </section>
  );
}
