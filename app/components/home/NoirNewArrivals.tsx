import { useQuery } from '@tanstack/react-query';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import { showsDisplayAll } from '../../lib/displayAll';
import { readOptionValue } from '../../lib/themeSetting';
import { sanitizeCssColor } from '../../lib/themeVars';
import { resolveLinkUrl } from '../../lib/resolveUrl';
import { ScrollCarousel, SectionHeader } from '../common';
import { NoirProductCard } from '../product';

export function NoirNewArrivals({ data: rawData }: HomeComponentsProps) {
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

  const limit = Math.max(1, Math.min(16, Number(data.limit) || 8));
  const layoutMode = readOptionValue(data.layout_mode, ['grid', 'slider'] as const, 'grid');
  const bg = sanitizeCssColor(data.background_color, '#F6F2EB');

  const { data: result } = useQuery(
    product.queries.list({
      source: 'latest',
      perPage: limit,
    })
  );

  const items = (result?.items ?? []).slice(0, limit);
  if (!items.length) return null;

  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : t('blocks.home.new_arrivals', 'New Arrivals');
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const customUrl = resolveLinkUrl(data.display_all_url);
  const canShowAll = showsDisplayAll('latest', items.length, limit, result?.next);

  return (
    <section
      className="noir-home-section"
      style={{ backgroundColor: bg }}
      data-component="noir-new-arrivals"
    >
      <div className="container">
        <SectionHeader
          eyebrow={t('blocks.home.new_arrivals', 'New Arrivals')}
          title={title}
          description={description}
          actionUrl={canShowAll ? customUrl || '/products' : undefined}
          actionLabel={t('common.elements.view_all', 'View All')}
        />

        {layoutMode === 'slider' ? (
          <ScrollCarousel ariaLabel={title}>
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="w-[72%] sm:w-[44%] lg:w-[24%] shrink-0 snap-start"
              >
                <NoirProductCard product={item} index={idx} />
              </div>
            ))}
          </ScrollCarousel>
        ) : (
          <div className={`grid ${mobileGridClass} sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6`}>
            {items.map((item, idx) => (
              <NoirProductCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
