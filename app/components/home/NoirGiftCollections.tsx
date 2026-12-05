import { Image } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import { extractNestedField } from '../../lib/extractIds';
import { resolveLinkUrl } from '../../lib/resolveUrl';
import { sanitizeCssColor } from '../../lib/themeVars';
import { NoirLink, SectionHeader } from '../common';

interface GiftCollectionItem {
  image: string;
  mobileImage?: string;
  title: string;
  subtitle?: string;
  url?: string;
}

export function NoirGiftCollections({ data: rawData }: HomeComponentsProps) {
  const { t } = useTranslation();
  const data = (rawData ?? {}) as Record<string, unknown>;
  if (data.is_visible === false) return null;

  const collectionKey = Array.isArray(data.items) ? 'items' : Array.isArray(data.banners) ? 'banners' : 'items';
  const rawRows = Array.isArray(data[collectionKey])
    ? (data[collectionKey] as Record<string, unknown>[])
    : [];

  const entries: GiftCollectionItem[] = rawRows
    .map((row) => {
      const image =
        extractNestedField<string>(row, collectionKey, 'image') ??
        (typeof row.image === 'string' ? row.image : '');
      const mobileImage =
        extractNestedField<string>(row, collectionKey, 'mobile_image') ??
        (typeof row.mobile_image === 'string' ? row.mobile_image : undefined);
      const title =
        extractNestedField<string>(row, collectionKey, 'title') ??
        (typeof row.title === 'string' ? row.title : '');
      const subtitle =
        extractNestedField<string>(row, collectionKey, 'subtitle') ??
        extractNestedField<string>(row, collectionKey, 'description') ??
        (typeof row.subtitle === 'string' ? row.subtitle : undefined);
      const urlRaw = extractNestedField(row, collectionKey, 'url') ?? row.url;
      return {
        image: image?.trim() ?? '',
        mobileImage: mobileImage?.trim() || undefined,
        title: title?.trim() ?? '',
        subtitle: subtitle?.trim() || undefined,
        url: resolveLinkUrl(urlRaw),
      };
    })
    .filter((entry) => Boolean(entry.image || entry.title));

  if (!entries.length) return null;

  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : t('blocks.home.gift_collections', 'Gift Sets & Editions');
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const bg = sanitizeCssColor(data.background_color, '#FFFFFF');

  return (
    <section
      className="noir-home-section"
      style={{ backgroundColor: bg }}
      data-component="noir-gift-collections"
    >
      <div className="container">
        <SectionHeader
          eyebrow={t('blocks.home.gift_collections', 'Gift Editions')}
          title={title}
          description={description}
        />

        <div
          className={`grid gap-4 sm:gap-6 ${
            entries.length === 1
              ? 'grid-cols-1'
              : entries.length === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {entries.map((entry, idx) => (
            <NoirLink
              key={`${entry.title}-${idx}`}
              href={entry.url || '/products'}
              className={`group relative block overflow-hidden border border-noir-sand bg-noir-surface ${
                entries.length === 3 && idx === 0 ? 'lg:col-span-2 aspect-[16/10]' : 'aspect-[4/5]'
              }`}
            >
              {entry.image && (
                <Image
                  src={entry.image}
                  mobileSrc={entry.mobileImage}
                  alt={entry.title || ''}
                  objectFit="cover"
                  noWrapper
                  className="w-full h-full object-center transition-transform duration-700 ease-noir group-hover:scale-105"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#171717]/75 via-[#171717]/15 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
                {entry.title && (
                  <h3 className="font-editorial text-xl sm:text-2xl font-medium">
                    {entry.title}
                  </h3>
                )}
                {entry.subtitle && (
                  <p className="mt-1.5 text-xs sm:text-sm text-[#F6F2EB]/85 line-clamp-2">
                    {entry.subtitle}
                  </p>
                )}
              </div>
            </NoirLink>
          ))}
        </div>
      </div>
    </section>
  );
}
