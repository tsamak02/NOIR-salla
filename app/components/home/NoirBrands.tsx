import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { brand } from '@salla.sa/twilight-theme-engine/api/brands';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import type { Brand } from '@salla.sa/twilight-theme-engine/types';
import { extractStringIds } from '../../lib/extractIds';
import { sanitizeCssColor } from '../../lib/themeVars';
import { SectionHeader } from '../common';

export function NoirBrands({ data: rawData }: HomeComponentsProps) {
  const { t } = useTranslation();
  const data = (rawData ?? {}) as Record<string, unknown>;
  if (data.is_visible === false) return null;

  const selectedIds = useMemo(() => extractStringIds(data.brands), [data.brands]);

  const preHydrated = useMemo(() => {
    if (!Array.isArray(data.brands)) return [];
    return data.brands.filter(
      (b): b is Brand => Boolean(b && typeof b === 'object' && 'url' in b && 'name' in b)
    );
  }, [data.brands]);

  const { data: storeBrandsResult } = useQuery({
    ...brand.queries.list(1),
    enabled: preHydrated.length === 0,
  });

  const items = useMemo(() => {
    if (preHydrated.length > 0) return preHydrated;
    const all = storeBrandsResult?.items ?? [];
    if (!all.length) return [];
    if (selectedIds.length > 0) {
      const idSet = new Set(selectedIds);
      const matched = all.filter((b) => idSet.has(String(b.id)));
      if (matched.length > 0) return matched;
    }
    return all.slice(0, 12);
  }, [preHydrated, storeBrandsResult?.items, selectedIds]);

  if (!items.length) return null;

  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : t('blocks.home.brands', 'Houses & Brands');
  const bg = sanitizeCssColor(data.background_color, '#F6F2EB');

  return (
    <section
      className="noir-home-section--compact border-y border-noir-sand"
      style={{ backgroundColor: bg }}
      data-component="noir-brands"
    >
      <div className="container">
        <SectionHeader
          eyebrow={t('common.titles.brands', 'Brands')}
          title={title}
          actionUrl="/brands"
          actionLabel={t('common.elements.view_all', 'View All')}
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {items.map((item) => (
            <Link
              key={String(item.id)}
              to={item.url || `/brands/${item.id}`}
              className="group flex flex-col items-center justify-center p-5 border border-noir-sand bg-white hover:border-noir-charcoal transition-colors min-h-[112px]"
            >
              {item.logo ? (
                <Image
                  src={item.logo}
                  alt={item.name}
                  objectFit="contain"
                  noWrapper
                  className="max-h-12 w-auto grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                />
              ) : (
                <span className="font-editorial text-sm font-medium text-noir-ink text-center">
                  {item.name}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
