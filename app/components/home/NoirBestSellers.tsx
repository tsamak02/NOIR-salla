import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import { extractIds } from '../../lib/extractIds';
import { readOptionValue } from '../../lib/themeSetting';
import { sanitizeCssColor } from '../../lib/themeVars';
import { SectionHeader } from '../common';
import { NoirProductCard } from '../product';

export function NoirBestSellers({ data: rawData }: HomeComponentsProps) {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const data = (rawData ?? {}) as Record<string, unknown>;
  if (data.is_visible === false) return null;

  const mobileCols = readOptionValue(
    (theme?.settings as Record<string, unknown> | undefined)?.mobile_product_columns,
    ['2', '1'] as const,
    '2'
  );
  const mobileGridClass = mobileCols === '1' ? 'grid-cols-1' : 'grid-cols-2';

  const sourceMode = readOptionValue(
    data.source_mode ?? data.source,
    ['sales', 'selected'] as const,
    'sales'
  );
  const selectedIds = useMemo(() => extractIds(data.products), [data.products]);
  const limit = Math.max(1, Math.min(16, Number(data.limit) || 8));

  const useSelected = sourceMode === 'selected' && selectedIds.length > 0;

  const { data: result } = useQuery(
    product.queries.list(
      useSelected
        ? { source: 'selected', sourceValue: selectedIds, perPage: limit }
        : { source: 'sales', perPage: limit }
    )
  );

  const items = (result?.items ?? []).slice(0, limit);
  if (!items.length) return null;

  // Never falsely label manually curated products as "Best Sellers" unless merchant explicitly sets a custom title
  const defaultTitle = useSelected
    ? t('blocks.home.curated_selection', 'Curated Selection')
    : t('blocks.home.best_sellers', 'Best Sellers');

  const title =
    typeof data.title === 'string' && data.title.trim() ? data.title.trim() : defaultTitle;
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const bg = sanitizeCssColor(data.background_color, '#FFFFFF');

  return (
    <section
      className="noir-home-section"
      style={{ backgroundColor: bg }}
      data-component="noir-best-sellers"
    >
      <div className="container">
        <SectionHeader
          eyebrow={defaultTitle}
          title={title}
          description={description}
          actionUrl={useSelected ? '/products' : '/products?sort=best_sell'}
          actionLabel={t('common.elements.view_all', 'View All')}
        />

        <div className={`grid ${mobileGridClass} sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6`}>
          {items.map((item, idx) => (
            <NoirProductCard key={item.id} product={item} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
