import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { category } from '@salla.sa/twilight-theme-engine/api/category';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import type { Category } from '@salla.sa/twilight-theme-engine/types';
import { extractIds, extractStringIds } from '../../lib/extractIds';
import { readOptionValue } from '../../lib/themeSetting';
import { sanitizeCssColor } from '../../lib/themeVars';
import { SectionHeader } from '../common';

export function NoirFeaturedCategories({ data: rawData }: HomeComponentsProps) {
  const { t } = useTranslation();
  const data = (rawData ?? {}) as Record<string, unknown>;
  if (data.is_visible === false) return null;

  const autoFill = data.auto_fill_categories !== false;
  const selectedNumIds = useMemo(() => extractIds(data.categories), [data.categories]);
  const selectedStrIds = useMemo(() => extractStringIds(data.categories), [data.categories]);

  const { data: allCategories = [] } = useQuery({
    ...category.queries.list(),
    enabled: autoFill || selectedStrIds.length > 0,
  });

  const limit = Math.max(1, Math.min(12, Number(data.limit) || 6));
  const layoutStyle = readOptionValue(
    data.layout_style,
    ['editorial', 'mosaic', 'rail'] as const,
    'editorial'
  );
  const bg = sanitizeCssColor(data.background_color, '#FFFFFF');
  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : t('blocks.home.featured_categories', 'Featured Categories');
  const description = typeof data.description === 'string' ? data.description.trim() : '';

  const categories = useMemo(() => {
    if (!allCategories.length) return [];

    // Direct objects if Salla pre-hydrated category summaries
    if (Array.isArray(data.categories) && data.categories.length > 0) {
      const preHydrated = data.categories.filter(
        (c): c is Category => Boolean(c && typeof c === 'object' && 'url' in c && 'name' in c)
      );
      if (preHydrated.length > 0) return preHydrated.slice(0, limit);
    }

    if (selectedStrIds.length > 0) {
      const idSet = new Set([
        ...selectedStrIds,
        ...selectedNumIds.map((n) => String(n)),
      ]);
      const flatten = (cats: Category[]): Category[] =>
        cats.flatMap((c) => [c, ...(c.sub_categories ? flatten(c.sub_categories) : [])]);
      const flat = flatten(allCategories);
      const matched = flat.filter(
        (c) => idSet.has(String(c.id)) || (c.id_ !== undefined && idSet.has(String(c.id_)))
      );
      if (matched.length > 0) return matched.slice(0, limit);
    }

    return autoFill ? allCategories.slice(0, limit) : [];
  }, [allCategories, data.categories, selectedStrIds, selectedNumIds, autoFill, limit]);

  if (!categories.length) return null;

  return (
    <section
      className="noir-home-section"
      style={{ backgroundColor: bg }}
      data-component="noir-featured-categories"
    >
      <div className="container">
        <SectionHeader
          eyebrow={t('common.titles.categories', 'Categories')}
          title={title}
          description={description}
          actionUrl="/products"
          actionLabel={t('common.elements.discover', 'Discover')}
        />

        {layoutStyle === 'rail' ? (
          <div className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
            {categories.map((cat) => (
              <CategoryCard key={String(cat.id)} cat={cat} className="w-[68%] sm:w-[32%] lg:w-[22%] shrink-0 snap-start" />
            ))}
          </div>
        ) : layoutStyle === 'mosaic' && categories.length >= 3 ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
            <CategoryCard
              cat={categories[0]}
              className="md:col-span-6 md:row-span-2"
              ratio="aspect-[4/5] md:aspect-auto md:h-full"
              priority
            />
            <div className="md:col-span-6 grid grid-cols-2 gap-4 sm:gap-6">
              {categories.slice(1, 5).map((cat) => (
                <CategoryCard key={String(cat.id)} cat={cat} ratio="aspect-[4/5]" />
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {categories.map((cat, idx) => (
              <CategoryCard key={String(cat.id)} cat={cat} priority={idx < 2} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function CategoryCard({
  cat,
  className = '',
  ratio = 'aspect-[3/4]',
  priority = false,
}: {
  cat: Category;
  className?: string;
  ratio?: string;
  priority?: boolean;
}) {
  return (
    <Link
      to={cat.url}
      className={`group relative block overflow-hidden border border-noir-sand bg-noir-surface ${className}`}
    >
      <div className={`w-full overflow-hidden bg-noir-surface ${ratio}`}>
        {cat.image ? (
          <Image
            src={cat.image}
            alt={cat.name}
            objectFit="cover"
            priority={priority}
            noWrapper
            className="w-full h-full transition-transform duration-700 ease-noir group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-6 text-center">
            <span className="font-editorial text-lg text-noir-ink/80">{cat.name}</span>
          </div>
        )}
      </div>

      <div className="p-3.5 sm:p-4 bg-white border-t border-noir-sand flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-noir-ink group-hover:text-noir-gold transition-colors truncate">
          {cat.name}
        </span>
        {typeof cat.products_count === 'number' && cat.products_count > 0 && (
          <span className="text-[11px] text-noir-muted shrink-0">{cat.products_count}</span>
        )}
      </div>
    </Link>
  );
}
