import type { CSSProperties } from 'react';
import { Image } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import { readOptionValue } from '../../lib/themeSetting';
import { resolveLinkUrl } from '../../lib/resolveUrl';
import { sanitizeCssColor } from '../../lib/themeVars';
import { NoirLink } from '../common';

export function NoirHero({ data: rawData }: HomeComponentsProps & { priority?: boolean }) {
  const { t } = useTranslation();
  const data = (rawData ?? {}) as Record<string, unknown>;

  if (data.is_visible === false) return null;

  const firstSlide = Array.isArray(data.items)
    ? ((data.items[0] ?? {}) as Record<string, unknown>)
    : undefined;

  const pickStr = (val: unknown): string | undefined =>
    typeof val === 'string' && val.trim() ? val.trim() : undefined;

  const desktopImage =
    pickStr(data.image) ?? pickStr(data.desktop_image) ?? pickStr(firstSlide?.image);
  const mobileImage = pickStr(data.mobile_image) ?? pickStr(firstSlide?.mobile_image);

  const customEyebrow = pickStr(data.eyebrow) ?? '';
  const customTitle = pickStr(data.title) ?? pickStr(firstSlide?.title) ?? '';
  const customDescription =
    pickStr(data.description) ?? pickStr(data.subtitle) ?? pickStr(firstSlide?.description) ?? '';
  const customPrimaryText = pickStr(data.primary_btn_text) ?? '';
  const primaryUrl = resolveLinkUrl(data.primary_btn_url ?? firstSlide?.url);
  const secondaryText = pickStr(data.secondary_btn_text) ?? '';
  const secondaryUrl = resolveLinkUrl(data.secondary_btn_url);

  // Fresh install: nothing has been configured yet. Show NOIR's translated default
  // copy on the charcoal surface instead of an empty (invisible) hero. As soon as the
  // merchant sets any media, text or button, their content is used exactly as entered.
  const isPristine =
    !desktopImage &&
    !mobileImage &&
    !customEyebrow &&
    !customTitle &&
    !customDescription &&
    !customPrimaryText &&
    !secondaryText;

  const eyebrow =
    customEyebrow || (isPristine ? t('blocks.home.hero_default_eyebrow', 'Perfumery & Oud House') : '');
  const title =
    customTitle ||
    (isPristine ? t('blocks.home.hero_default_title', 'Where aged oud meets refined perfumery') : '');
  const description =
    customDescription ||
    (isPristine
      ? t(
          'blocks.home.hero_default_description',
          'An editorial collection of fine fragrances, oud oils and incense, crafted with care in limited batches.'
        )
      : '');
  const primaryText =
    customPrimaryText ||
    (isPristine ? t('blocks.home.hero_default_cta', 'Discover the Collection') : '');

  // Avoid rendering an empty hero block on the storefront when no media or copy is set.
  if (!desktopImage && !mobileImage && !title && !description) return null;

  const align = readOptionValue(data.text_align, ['start', 'center', 'end'] as const, 'start');
  const height = readOptionValue(
    data.section_height,
    ['md', 'lg', 'fullscreen'] as const,
    'lg'
  );
  const overlayRaw = readOptionValue(
    data.overlay_opacity,
    ['0', '20', '35', '55'] as const,
    '35'
  );
  const imgPosition = readOptionValue(
    data.image_position,
    ['center', 'top', 'bottom'] as const,
    'center'
  );
  const textColor = sanitizeCssColor(data.text_color, '#FFFFFF');

  const heightClasses =
    height === 'fullscreen'
      ? 'min-h-[82vh] md:min-h-[88vh]'
      : height === 'md'
        ? 'min-h-[460px] md:min-h-[540px]'
        : 'min-h-[540px] md:min-h-[680px]';

  const alignClasses =
    align === 'center'
      ? 'items-center text-center mx-auto'
      : align === 'end'
        ? 'items-end text-end ms-auto'
        : 'items-start text-start';

  const objectPositionClass =
    imgPosition === 'top'
      ? 'object-top'
      : imgPosition === 'bottom'
        ? 'object-bottom'
        : 'object-center';

  const overlayOpacity = Number(overlayRaw) / 100;

  return (
    <section
      className={`relative w-full overflow-hidden bg-noir-charcoal flex items-end md:items-center ${heightClasses}`}
      data-component="noir-hero"
    >
      {(desktopImage || mobileImage) && (
        <div className="absolute inset-0">
          <Image
            src={desktopImage || mobileImage}
            mobileSrc={mobileImage}
            alt={title || ''}
            priority
            objectFit="cover"
            noWrapper
            className={`w-full h-full ${objectPositionClass}`}
          />
          {overlayOpacity > 0 && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#171717]"
              style={{ opacity: overlayOpacity }}
            />
          )}
        </div>
      )}

      <div className="container relative z-[2] py-14 md:py-24">
        <div
          className={`flex flex-col max-w-2xl ${alignClasses}`}
          style={{ color: textColor } as CSSProperties}
        >
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-noir-gold mb-4">
              {eyebrow}
            </p>
          )}

          {title && (
            <h2 className="font-editorial text-3xl sm:text-5xl lg:text-6xl font-medium leading-[1.12] tracking-tight">
              {title}
            </h2>
          )}

          {description && (
            <p className="mt-4 sm:mt-5 text-sm sm:text-base leading-relaxed opacity-90 max-w-xl">
              {description}
            </p>
          )}

          {(primaryText || secondaryText) && (
            <div
              className={`mt-7 flex flex-wrap gap-3.5 ${
                align === 'center'
                  ? 'justify-center'
                  : align === 'end'
                    ? 'justify-end'
                    : 'justify-start'
              }`}
            >
              {primaryText && (
                <NoirLink
                  href={primaryUrl || '/products'}
                  className="noir-btn noir-btn--ivory"
                >
                  {primaryText || t('common.elements.discover', 'Discover Collection')}
                </NoirLink>
              )}
              {secondaryText && secondaryUrl && (
                <NoirLink href={secondaryUrl} className="noir-btn noir-btn--ghost-light">
                  {secondaryText}
                </NoirLink>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
