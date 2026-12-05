import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { product, type ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import { extractIds } from '../../lib/extractIds';
import { readOptionValue } from '../../lib/themeSetting';
import { sanitizeCssColor } from '../../lib/themeVars';
import { resolveLinkUrl } from '../../lib/resolveUrl';
import { ScrollCarousel, SectionHeader } from '../common';
import { NoirProductCard } from '../product';

const SOURCE_TYPE_MAP: Record<string, ProductsListSource> = {
  category: 'categories',
  most_sales: 'sales',
  latest_products: 'latest',
  chosen_products: 'selected',
  top_rated_products: 'top-rated',
  tag: 'tags',
};

interface TabItem {
  title: string;
  source: ProductsListSource;
  sourceValue?: number[];
}

export function NoirFeaturedProducts({ data: rawData }: HomeComponentsProps) {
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
  const bg = sanitizeCssColor(data.background_color, '#FFFFFF');
  const viewStyle = readOptionValue(
    data.view_style,
    ['grid', 'slider', 'spotlight', 'style1', 'style2', 'style3'] as const,
    'grid'
  );

  // Support both NOIR direct product picker (`data.products`) and Salla built-in tabbed `items[]`
  const directIds = useMemo(() => extractIds(data.products), [data.products]);
  const tabs: TabItem[] = useMemo(() => {
    if (!Array.isArray(data.items) || !data.items.length) return [];
    return (data.items as Record<string, unknown>[]).map((entry, idx) => {
      const rawType = String(entry.type ?? 'latest_products');
      const mappedSource = SOURCE_TYPE_MAP[rawType] ?? 'latest';
      const ids =
        rawType === 'chosen_products'
          ? extractIds(entry.chosen_products)
          : rawType === 'category'
            ? extractIds(entry.category)
            : rawType === 'tag'
              ? extractIds(entry.tag)
              : undefined;
      return {
        title: (typeof entry.title === 'string' && entry.title.trim()) || `#${idx + 1}`,
        source: mappedSource,
        sourceValue: ids?.length ? ids : undefined,
      };
    });
  }, [data.items]);

  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const currentTab = tabs[activeTabIdx];

  const activeSource: ProductsListSource = currentTab
    ? currentTab.source
    : directIds.length > 0
      ? 'selected'
      : 'latest';
  const activeSourceValue = currentTab ? currentTab.sourceValue : directIds.length ? directIds : undefined;

  const { data: result } = useQuery(
    product.queries.list({
      source: activeSource,
      sourceValue: activeSourceValue,
      perPage: limit,
    })
  );

  const items = (result?.items ?? []).slice(0, limit);
  if (!items.length) return null;

  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : t('blocks.home.featured_products', 'Curated Editions');
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const displayAllUrl = resolveLinkUrl(data.display_all_url);

  const isSpotlight = viewStyle === 'spotlight' || viewStyle === 'style3';
  const isSlider = viewStyle === 'slider';

  return (
    <section
      className="noir-home-section"
      style={{ backgroundColor: bg }}
      data-component="noir-featured-products"
    >
      <div className="container">
        <SectionHeader
          eyebrow={t('common.titles.products', 'Collection')}
          title={title}
          description={description}
          actionUrl={displayAllUrl || '/products'}
          actionLabel={t('common.elements.view_all', 'View All')}
        />

        {tabs.length > 1 && (
          <div className="mb-7 flex flex-wrap gap-2 border-b border-noir-sand pb-3">
            {tabs.map((tab, idx) => (
              <button
                key={`${tab.title}-${idx}`}
                type="button"
                onClick={() => setActiveTabIdx(idx)}
                className={`px-4 py-2 text-xs font-medium tracking-wide border transition-colors ${
                  idx === activeTabIdx
                    ? 'bg-noir-charcoal text-noir-ivory border-noir-charcoal'
                    : 'bg-white text-noir-muted border-noir-sand hover:text-noir-ink'
                }`}
              >
                {tab.title}
              </button>
            ))}
          </div>
        )}

        {isSlider ? (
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
        ) : isSpotlight && items.length >= 2 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5">
              <NoirProductCard product={items[0]} index={0} className="h-full" />
            </div>
            <div className={`lg:col-span-7 grid ${mobileGridClass} gap-4 sm:gap-6`}>
              {items.slice(1, 5).map((item, idx) => (
                <NoirProductCard key={item.id} product={item} index={idx + 1} />
              ))}
            </div>
          </div>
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
