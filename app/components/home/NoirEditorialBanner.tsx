import { Image } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import { readOptionValue } from '../../lib/themeSetting';
import { resolveLinkUrl } from '../../lib/resolveUrl';
import { NoirLink } from '../common';

export function NoirEditorialBanner({ data: rawData }: HomeComponentsProps) {
  const { t } = useTranslation();
  const data = (rawData ?? {}) as Record<string, unknown>;
  if (data.is_visible === false) return null;

  const image = typeof data.image === 'string' && data.image.trim() ? data.image.trim() : undefined;
  const eyebrow = typeof data.eyebrow === 'string' ? data.eyebrow.trim() : '';
  const title =
    (typeof data.title === 'string' && data.title.trim()) ||
    (typeof data.text === 'string' && data.text.trim()) ||
    '';
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const btnText = typeof data.btn_text === 'string' ? data.btn_text.trim() : '';
  const btnUrl = resolveLinkUrl(data.btn_url ?? data.url);

  if (!image && !title && !description) return null;

  const direction = readOptionValue(
    data.text_direction,
    ['overlay', 'split-start', 'split-end'] as const,
    'overlay'
  );
  const align = readOptionValue(data.text_align, ['start', 'center', 'end'] as const, 'start');
  const height = readOptionValue(data.section_height, ['sm', 'md', 'lg'] as const, 'md');

  const alignText =
    align === 'center' ? 'text-center items-center' : align === 'end' ? 'text-end items-end' : 'text-start items-start';

  const minHeightClass =
    height === 'sm' ? 'min-h-[320px] md:min-h-[380px]' : height === 'lg' ? 'min-h-[480px] md:min-h-[600px]' : 'min-h-[380px] md:min-h-[480px]';

  if (direction === 'overlay') {
    return (
      <section className="noir-home-section--compact" data-component="noir-editorial-banner">
        <div className="container">
          <div className={`relative overflow-hidden border border-noir-sand bg-noir-charcoal text-white flex items-center ${minHeightClass}`}>
            {image && (
              <div className="absolute inset-0">
                <Image
                  src={image}
                  alt={title || ''}
                  objectFit="cover"
                  noWrapper
                  className="w-full h-full object-center"
                />
                <div className="absolute inset-0 bg-[#171717]/40" aria-hidden="true" />
              </div>
            )}

            <div className={`relative z-[2] w-full p-8 sm:p-14 lg:p-20 flex flex-col ${alignText}`}>
              <div className="max-w-xl">
                {eyebrow && <p className="noir-eyebrow mb-3">{eyebrow}</p>}
                {title && (
                  <h2 className="font-editorial text-2xl sm:text-4xl lg:text-5xl font-medium leading-tight">
                    {title}
                  </h2>
                )}
                {description && (
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#F6F2EB]/90">
                    {description}
                  </p>
                )}
                {btnUrl && (
                  <div className="mt-7">
                    <NoirLink href={btnUrl} className="noir-btn noir-btn--ivory">
                      {btnText || t('common.elements.discover', 'Discover')}
                    </NoirLink>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const imageFirst = direction === 'split-start';

  return (
    <section className="noir-home-section--compact" data-component="noir-editorial-banner">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-noir-sand bg-noir-surface overflow-hidden">
          {image && (
            <div
              className={`lg:col-span-6 overflow-hidden ${
                imageFirst ? 'lg:order-1' : 'lg:order-2'
              } ${minHeightClass}`}
            >
              <Image
                src={image}
                alt={title || ''}
                objectFit="cover"
                noWrapper
                className="w-full h-full object-center"
              />
            </div>
          )}

          <div
            className={`${image ? 'lg:col-span-6' : 'lg:col-span-12'} ${
              imageFirst ? 'lg:order-2' : 'lg:order-1'
            } p-8 sm:p-12 lg:p-16 flex flex-col justify-center ${alignText}`}
          >
            {eyebrow && <p className="noir-eyebrow mb-3">{eyebrow}</p>}
            {title && (
              <h2 className="noir-section-title text-2xl sm:text-4xl leading-tight">{title}</h2>
            )}
            {description && (
              <p className="noir-section-subtitle mt-4 max-w-lg">{description}</p>
            )}
            {btnUrl && (
              <div className="mt-7">
                <NoirLink href={btnUrl} className="noir-btn noir-btn--outline">
                  {btnText || t('common.elements.discover', 'Discover')}
                </NoirLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
