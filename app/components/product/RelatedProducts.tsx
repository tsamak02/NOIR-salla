import { useQuery } from '@tanstack/react-query';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { ScrollCarousel, SectionHeader } from '../common';
import { NoirProductCard } from './NoirProductCard';

interface RelatedProductsProps {
  productId: number;
}

export function RelatedProducts({ productId }: RelatedProductsProps) {
  const { t } = useTranslation();

  const { data } = useQuery({
    ...product.queries.list({
      source: 'related',
      sourceValue: productId,
      perPage: 8,
    }),
  });

  const items = data?.items ?? [];
  if (!items.length) return null;

  const heading = t('pages.products.similar_products', 'You May Also Like');

  return (
    <section className="noir-home-section border-t border-noir-sand bg-noir-surface">
      <div className="container">
        <SectionHeader
          eyebrow={t('pages.products.related_products', 'Curated Pairings')}
          title={heading}
        />

        <ScrollCarousel ariaLabel={heading}>
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="w-[72%] sm:w-[46%] lg:w-[24%] shrink-0 snap-start"
            >
              <NoirProductCard product={item} index={idx} />
            </div>
          ))}
        </ScrollCarousel>
      </div>
    </section>
  );
}
