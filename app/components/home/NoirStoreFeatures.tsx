import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import { extractNestedField } from '../../lib/extractIds';
import { resolveSafeImageUrl } from '../../lib/resolveUrl';
import { sanitizeCssColor } from '../../lib/themeVars';

interface FeatureEntry {
  icon?: string;
  iconImage?: string;
  title: string;
  description?: string;
}

export function NoirStoreFeatures({ data: rawData }: HomeComponentsProps) {
  const { t } = useTranslation();
  const data = (rawData ?? {}) as Record<string, unknown>;
  if (data.is_visible === false) return null;

  const rawItems = Array.isArray(data.items) ? (data.items as Record<string, unknown>[]) : [];
  const items: FeatureEntry[] = rawItems
    .map((row) => {
      const title =
        extractNestedField<string>(row, 'items', 'title') ??
        (typeof row.title === 'string' ? row.title : '');
      const description =
        extractNestedField<string>(row, 'items', 'description') ??
        (typeof row.text === 'string' ? row.text : undefined);
      const iconImageRaw =
        extractNestedField<string>(row, 'items', 'icon_image') ??
        (typeof row.icon_image === 'string' ? row.icon_image : undefined);
      const iconUrlRaw =
        extractNestedField<string>(row, 'items', 'icon_url') ??
        (typeof row.icon_url === 'string' ? row.icon_url : undefined);
      const icon =
        extractNestedField<string>(row, 'items', 'icon') ??
        (typeof row.icon === 'string' ? row.icon : undefined);
      return {
        title: title?.trim() ?? '',
        description: description?.trim() || undefined,
        iconImage: resolveSafeImageUrl(iconImageRaw) ?? resolveSafeImageUrl(iconUrlRaw),
        icon: icon?.trim() || undefined,
      };
    })
    .filter((entry) => Boolean(entry.title));

  if (!items.length) return null;

  const title = typeof data.title === 'string' ? data.title.trim() : '';
  const bg = sanitizeCssColor(data.background_color, '#F6F2EB');

  return (
    <section
      className="noir-home-section--compact border-y border-noir-sand"
      style={{ backgroundColor: bg }}
      data-component="noir-store-features"
    >
      <div className="container">
        {title && (
          <div className="mb-8 text-center">
            <p className="noir-eyebrow mb-2">{t('common.titles.home', 'NOIR')}</p>
            <h2 className="noir-section-title text-2xl sm:text-3xl">{title}</h2>
          </div>
        )}

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            items.length >= 4 ? 'lg:grid-cols-4' : items.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          } divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-noir-sand border border-noir-sand bg-white`}
        >
          {items.map((item, idx) => (
            <div key={`${item.title}-${idx}`} className="p-6 sm:p-8 flex flex-col gap-3">
              {(item.iconImage || item.icon) && (
                <span className="inline-flex items-center justify-center w-10 h-10 border border-noir-sand bg-noir-surface text-noir-gold overflow-hidden">
                  {item.iconImage ? (
                    <img
                      src={item.iconImage}
                      alt={item.title}
                      className="w-6 h-6 object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <i className={`${item.icon} text-lg`} aria-hidden="true" />
                  )}
                </span>
              )}
              <h3 className="text-base font-semibold text-noir-ink">{item.title}</h3>
              {item.description && (
                <p className="text-xs sm:text-sm leading-relaxed text-noir-muted">
                  {item.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
