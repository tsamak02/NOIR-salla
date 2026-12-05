import { memo, useCallback } from 'react';
import { SallaAddProductButton } from '@salla.sa/twilight-components-react/add-product-button';
import { useNumber } from '@salla.sa/twilight-theme-engine/hooks';
import { useHostAttributes } from '@salla.sa/twilight-theme-engine/hooks/useHostAttributes';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import type { ProductCardProps } from '@salla.sa/twilight-theme-engine/product';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { readOptionValue } from '../../lib/themeSetting';
import { getPrimaryImage } from '../../lib/productImage';
import { HeartIcon, StarIcon } from '../icons';

const CARD_STYLES = ['editorial', 'minimal', 'image-focus', 'compact'] as const;
const IMG_RATIOS = ['portrait', 'square', 'landscape', 'auto'] as const;
const TEXT_ALIGNS = ['start', 'center'] as const;

const IMAGE_SRCSET_WIDTHS = [180, 360, 540, 720] as const;

function computeDiscountPercent(product: Product): number | null {
  if (!product.is_on_sale) return null;
  const regular = Number(product.regular_price);
  const current = Number(product.sale_price ?? product.price);
  if (!Number.isFinite(regular) || !Number.isFinite(current) || regular <= 0 || current >= regular) {
    return null;
  }
  const pct = Math.round(((regular - current) / regular) * 100);
  return pct > 0 && pct < 100 ? pct : null;
}

export const NoirProductCard = memo(function NoirProductCard({
  product,
  layout = 'vertical',
  className = '',
  withQuantity = false,
  withoutAddButton = false,
  index = 0,
  imagePriority = false,
  sizes = '(min-width: 1024px) 24vw, (min-width: 640px) 32vw, 50vw',
}: ProductCardProps) {
  const { format } = useMoney();
  const { format: formatNumber } = useNumber();
  const { t } = useTranslation();
  const { theme, store, currency } = useTwilight();
  const wishlist = useWishlist();

  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const cardStyle = readOptionValue(settings.product_card_style, CARD_STYLES, 'editorial');
  const imgRatio = readOptionValue(settings.product_card_img_ratio, IMG_RATIOS, 'portrait');
  const textAlign = readOptionValue(settings.product_card_text_align, TEXT_ALIGNS, 'start');
  const defaultLayout = readOptionValue(
    settings.product_card_layout,
    ['vertical', 'horizontal'] as const,
    'vertical'
  );

  const effectiveLayout = layout === 'vertical' ? defaultLayout : layout;
  const isHorizontal = effectiveLayout === 'horizontal';
  const isMinimalStyle = cardStyle === 'minimal' || effectiveLayout === 'minimal';
  const isImageFocus = cardStyle === 'image-focus' || effectiveLayout === 'fullImage';
  const isCompact = cardStyle === 'compact';

  const showBrand = settings.product_card_show_brand !== false;
  const showOldPrice = settings.product_card_show_old_price !== false;
  const showDiscount = settings.product_card_show_discount !== false;
  const showRating = settings.product_card_show_rating !== false;
  const showAddBtn = settings.product_card_show_add_btn !== false && !withoutAddButton;
  const showOptionsHint = settings.product_card_show_options_hint !== false;
  const showHoverImage = settings.product_card_show_hover_image !== false;
  const notifyInCard = settings.notify_when_available_in_card !== false;

  const productIdNum = Number(product.id);
  const inWishlist = wishlist.has(productIdNum);

  const handleToggleWishlist = useCallback(() => {
    wishlist.toggle(productIdNum);
  }, [wishlist, productIdNum]);

  const addButtonStatus =
    notifyInCard &&
    product.is_out_of_stock &&
    product.type !== 'donating' &&
    product.type !== 'financial_support'
      ? 'out-and-notify'
      : product.status;

  const addBtnRef = useHostAttributes({
    fill: isMinimalStyle ? 'outline' : 'solid',
    width: 'wide',
  });

  const { url: primaryImageUrl, isPlaceholder } = getPrimaryImage(product);
  const hoverImageUrl =
    showHoverImage && product.images && product.images.length > 1 ? product.images[1]?.url : undefined;

  const discountPct = showDiscount ? computeDiscountPercent(product) : null;
  const priceOptions = { currency: currency?.code ?? product.currency };

  const aspectRatioCss =
    imgRatio === 'square'
      ? '1/1'
      : imgRatio === 'landscape'
        ? '4/3'
        : imgRatio === 'portrait'
          ? '3/4'
          : '4/5';

  const fitMode = isPlaceholder
    ? 'contain'
    : store?.settings?.product?.fit_type === 'contain'
      ? 'contain'
      : 'cover';

  const promoLabel =
    typeof product.preorder?.label === 'string' && product.preorder.label
      ? product.preorder.label
      : product.promotion_title || null;

  const renderPrice = () => {
    if (product.donation?.can_donate) return null;

    if (product.is_on_sale && product.sale_price != null) {
      return (
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-sm sm:text-base font-semibold text-noir-ink">
            {format(product.sale_price, priceOptions)}
          </span>
          {showOldPrice && product.regular_price > 0 && (
            <span className="text-xs line-through text-noir-muted">
              {format(product.regular_price, priceOptions)}
            </span>
          )}
        </div>
      );
    }

    if (product.starting_price) {
      return (
        <div className="flex flex-wrap items-baseline gap-1.5">
          <span className="text-[11px] uppercase tracking-wide text-noir-muted">
            {t('pages.products.starting_price', 'From')}
          </span>
          <span className="text-sm sm:text-base font-semibold text-noir-ink">
            {format(product.starting_price, priceOptions)}
          </span>
        </div>
      );
    }

    return (
      <span className="text-sm sm:text-base font-semibold text-noir-ink">
        {format(product.price, priceOptions)}
      </span>
    );
  };

  return (
    <article
      id={`product-card-${product.id}`}
      data-product-id={product.id}
      data-card-style={cardStyle}
      className={[
        's-product-card noir-card',
        isHorizontal ? 'noir-card--horizontal' : `noir-card--${cardStyle}`,
        product.is_out_of_stock ? 'opacity-85' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      {/* Product Media */}
      <div
        className={[
          'noir-card__media shrink-0',
          isHorizontal ? 'w-28 sm:w-36 aspect-[3/4]' : `w-full noir-card__media--${imgRatio}`,
        ].join(' ')}
      >
        <Link
          to={product.url}
          aria-label={product.image?.alt || product.name}
          className="block w-full h-full"
        >
          {primaryImageUrl ? (
            <>
              <Image
                src={primaryImageUrl}
                alt={product.image?.alt ?? product.name}
                width={360}
                height={480}
                sizes={sizes}
                srcSetWidths={IMAGE_SRCSET_WIDTHS}
                aspectRatio={aspectRatioCss}
                objectFit={fitMode}
                priority={imagePriority}
                className={`noir-card__img-primary ${hoverImageUrl ? '' : 'noir-card__img-primary--zoom'}`}
              />
              {hoverImageUrl && (
                <img
                  src={hoverImageUrl}
                  alt=""
                  width={360}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="noir-card__img-secondary"
                />
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-center text-xs text-noir-muted bg-noir-surface">
              <span>{product.name}</span>
            </div>
          )}
        </Link>

        {/* Top Corner Badges */}
        <div className="absolute top-2.5 inset-inline-start-2.5 z-[2] flex flex-col items-start gap-1.5 pointer-events-none">
          {discountPct !== null && (
            <span className="noir-card__badge noir-card__badge--discount">-{discountPct}%</span>
          )}
          {promoLabel && (
            <span className="noir-card__badge noir-card__badge--promo">{promoLabel}</span>
          )}
          {product.is_out_of_stock && (
            <span className="noir-card__badge noir-card__badge--soldout">
              {t('pages.products.out_of_stock', 'Out of Stock')}
            </span>
          )}
          {withQuantity && typeof product.quantity === 'number' && product.quantity > 0 && (
            <span className="noir-card__badge noir-card__badge--soldout">
              {t('pages.products.remained', 'Only :count remaining').replace(
                ':count',
                formatNumber(product.quantity)
              )}
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={
            inWishlist
              ? t('pages.products.remove_wishlist', 'Remove from Wishlist')
              : t('pages.products.wishlist', 'Add to Wishlist')
          }
          aria-pressed={inWishlist}
          className={`noir-card__wishlist ${inWishlist ? 'is-active' : ''}`}
        >
          <HeartIcon filled={inWishlist} className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Product Body */}
      <div
        className={[
          'flex flex-1 flex-col justify-between gap-3',
          isHorizontal ? 'py-1' : isImageFocus || isCompact ? 'p-3 sm:p-4' : 'pt-3.5 pb-2 px-1',
          !isHorizontal && textAlign === 'center' ? 'items-center text-center' : 'items-start text-start',
        ].join(' ')}
      >
        <div className="w-full space-y-1.5">
          {showBrand && product.brand?.name && !isCompact && (
            <p className="noir-eyebrow truncate">{product.brand.name}</p>
          )}

          <h3 className="text-sm sm:text-[15px] font-medium leading-snug text-noir-ink line-clamp-2">
            <Link to={product.url} className="hover:text-noir-gold transition-colors">
              {product.name}
            </Link>
          </h3>

          {product.subtitle && !isMinimalStyle && !isCompact && (
            <p className="text-xs text-noir-muted line-clamp-1">{product.subtitle}</p>
          )}

          <div
            className={`pt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 ${
              !isHorizontal && textAlign === 'center' ? 'justify-center' : 'justify-between'
            }`}
          >
            {renderPrice()}

            {showRating && product.rating?.stars ? (
              <div
                className="inline-flex items-center gap-1 text-xs text-noir-muted"
                aria-label={`${product.rating.stars} / 5`}
              >
                <StarIcon className="w-3.5 h-3.5 text-noir-gold" aria-hidden="true" />
                <span>{product.rating.stars}</span>
              </div>
            ) : null}
          </div>

          {showOptionsHint && product.has_options && (
            <Link
              to={product.url}
              className="inline-block text-[11px] text-noir-muted hover:text-noir-gold underline underline-offset-4"
            >
              {t('pages.products.multiple_options', 'Multiple options available')}
            </Link>
          )}
        </div>

        {showAddBtn && (
          <div className="noir-card__add-wrap pt-1">
            <SallaAddProductButton
              ref={addBtnRef}
              fill={isMinimalStyle ? 'outline' : 'solid'}
              width="wide"
              productId={product.id}
              productStatus={addButtonStatus}
              productType={product.type}
              hasPreOrder={product.has_preorder_campaign}
            />
          </div>
        )}
      </div>
    </article>
  );
});

export { NoirProductCard as ProductCard };
export default NoirProductCard;
