import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { category } from '@salla.sa/twilight-theme-engine/api/category';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { Image } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import { extractIds, extractStringIds } from '../../lib/extractIds';
import { resolveLinkUrl } from '../../lib/resolveUrl';
import { sanitizeCssColor } from '../../lib/themeVars';
import { NoirLink } from '../common';
import { NoirProductCard } from '../product';

export function NoirSignatureCollection({ data: rawData }: HomeComponentsProps) {
  const { t } = useTranslation();
  const data = (rawData ?? {}) as Record<string, unknown>;
  if (data.is_visible === false) return null;

  const productIds = useMemo(() => extractIds(data.products), [data.products]);
  const categoryNumIds = useMemo(() => extractIds(data.category), [data.category]);
  const categoryStrIds = useMemo(() => extractStringIds(data.category), [data.category]);

  const needCategoryLookup = productIds.length === 0 && categoryNumIds.length === 0 && categoryStrIds.length > 0;
  const { data: allCategories = [] } = useQuery({
    ...category.queries.list(),
    enabled: needCategoryLookup,
  });

  const resolvedCategoryId = useMemo(() => {
    if (categoryNumIds.length > 0) return categoryNumIds[0];
    if (!categoryStrIds.length || !allCategories.length) return undefined;
    const match = allCategories.find((c) => categoryStrIds.includes(String(c.id)));
    return match?.id_ ?? (typeof match?.id === 'number' ? match.id : undefined);
  }, [categoryNumIds, categoryStrIds, allCategories]);

  const queryParams =
    productIds.length > 0
      ? { source: 'selected' as const, sourceValue: productIds.slice(0, 4), perPage: 4 }
      : resolvedCategoryId
        ? { source: 'categories' as const, sourceValue: [resolvedCategoryId], perPage: 4 }
        : { source: 'latest' as const, perPage: 4 };

  const shouldFetch = productIds.length > 0 || Boolean(resolvedCategoryId) || Boolean(data.image);
  const { data: result } = useQuery({
    ...product.queries.list(queryParams),
    enabled: shouldFetch,
  });

  const items = (result?.items ?? []).slice(0, 3);
  const image = typeof data.image === 'string' && data.image.trim() ? data.image.trim() : undefined;
  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : t('blocks.home.signature_collection', 'Signature Collection');
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const ctaText = typeof data.cta_text === 'string' ? data.cta_text.trim() : '';
  const ctaUrl = resolveLinkUrl(data.cta_url);
  const bg = sanitizeCssColor(data.background_color, '#171717');
  const isLightBg = bg.toLowerCase() === '#ffffff' || bg.toLowerCase() === '#f6f2eb';

  if (!image && !items.length && !description) return null;

  return (
    <section
      className="noir-home-section border-y border-noir-sand/30"
      style={{ backgroundColor: bg }}
      data-component="noir-signature-collection"
    >
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Editorial Story & Visual */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="noir-eyebrow mb-3">
                {t('blocks.home.signature_collection', 'Signature Collection')}
              </p>
              <h2
                className={`font-editorial text-3xl sm:text-4xl font-medium leading-tight ${
                  isLightBg ? 'text-noir-ink' : 'text-noir-ivory'
                }`}
              >
                {title}
              </h2>
              {description && (
                <p
                  className={`mt-4 text-sm sm:text-base leading-relaxed ${
                    isLightBg ? 'text-noir-muted' : 'text-noir-sand/90'
                  }`}
                >
                  {description}
                </p>
              )}
            </div>

            {image && (
              <div className="overflow-hidden border border-noir-gold/35 aspect-[4/5]">
                <Image
                  src={image}
                  alt={title}
                  objectFit="cover"
                  noWrapper
                  className="w-full h-full object-center"
                />
              </div>
            )}

            {(ctaUrl || ctaText) && (
              <div>
                <NoirLink
                  href={ctaUrl || '/products'}
                  className={`noir-btn ${isLightBg ? 'noir-btn--outline' : 'noir-btn--ivory'}`}
                >
                  {ctaText || t('common.elements.discover', 'Discover Collection')}
                </NoirLink>
              </div>
            )}
          </div>

          {/* Curated Pieces */}
          {items.length > 0 && (
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {items.map((item, idx) => (
                <NoirProductCard key={item.id} product={item} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
