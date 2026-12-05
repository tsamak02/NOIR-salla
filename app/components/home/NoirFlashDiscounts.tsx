import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { SallaCountDown } from '@salla.sa/twilight-components-react/count-down';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { extractIds } from '../../lib/extractIds';
import { readOptionValue } from '../../lib/themeSetting';
import { sanitizeCssColor } from '../../lib/themeVars';
import { SectionHeader } from '../common';
import { NoirProductCard } from '../product';

function findEarliestEndDate(items: Product[]): string | null {
  const now = Date.now();
  let earliestTs = Infinity;
  let earliestRaw: string | null = null;

  for (const item of items) {
    if (!item.discount_ends) continue;
    const ts = Date.parse(item.discount_ends);
    if (Number.isFinite(ts) && ts > now && ts < earliestTs) {
      earliestTs = ts;
      earliestRaw = item.discount_ends;
    }
  }
  return earliestRaw;
}

export function NoirFlashDiscounts({ data: rawData }: HomeComponentsProps) {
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

  const limit = Math.max(1, Math.min(12, Number(data.limit) || 4));
  const selectedIds = useMemo(() => extractIds(data.products), [data.products]);

  const queryParams =
    selectedIds.length > 0
      ? { source: 'selected' as const, sourceValue: selectedIds, perPage: limit }
      : { source: 'offers' as const, perPage: limit };

  const { data: result } = useQuery(product.queries.list(queryParams));

  const discountedItems = useMemo(() => {
    const raw = result?.items ?? [];
    return raw
      .filter((item) => {
        if (!item.is_on_sale) return false;
        const regular = Number(item.regular_price);
        const current = Number(item.sale_price ?? item.price);
        return Number.isFinite(regular) && Number.isFinite(current) && regular > current;
      })
      .slice(0, limit);
  }, [result?.items, limit]);

  if (!discountedItems.length) return null;

  const earliestEndDate = findEarliestEndDate(discountedItems);
  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : t('blocks.home.flash_discounts', 'Limited Time Offers');
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const bg = sanitizeCssColor(data.background_color, '#F6F2EB');

  return (
    <section
      className="noir-home-section border-y border-noir-sand"
      style={{ backgroundColor: bg }}
      data-component="noir-flash-discounts"
    >
      <div className="container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 md:mb-10">
          <div className="max-w-2xl">
            <p className="noir-eyebrow mb-2">{t('blocks.home.flash_discounts', 'Offers')}</p>
            <h2 className="noir-section-title text-2xl sm:text-3xl">{title}</h2>
            {description && <p className="noir-section-subtitle mt-2.5">{description}</p>}
          </div>

          {earliestEndDate && (
            <div className="noir-countdown flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-noir-muted">
                {t('blocks.home.ends_in', 'Offer ends in')}
              </span>
              <SallaCountDown date={earliestEndDate} boxed labeled />
            </div>
          )}
        </div>

        <div className={`grid ${mobileGridClass} md:grid-cols-4 gap-4 sm:gap-6`}>
          {discountedItems.map((item, idx) => (
            <NoirProductCard key={item.id} product={item} index={idx} />
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <SectionHeader actionUrl="/offers" actionLabel={t('common.elements.view_all', 'View All')} />
        </div>
      </div>
    </section>
  );
}
