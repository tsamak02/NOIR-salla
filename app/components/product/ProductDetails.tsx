import { Fragment, useRef, useState, type MouseEvent } from 'react';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { HookName } from '@salla.sa/twilight-theme-engine/types/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { getActiveCurrency } from '@salla.sa/twilight-theme-engine/api/client';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { CurrencySymbol, Link, Image } from '@salla.sa/twilight-theme-engine/common';
import { stripUnsafeHtml } from '@salla.sa/twilight-theme-engine/utils';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { SallaRatingStars } from '@salla.sa/twilight-components-react/rating-stars';
import { SallaSocialShare } from '@salla.sa/twilight-components-react/social-share';
import { SallaInstallment } from '@salla.sa/twilight-components-react/installment';
import { useHydrated } from '../../hooks/useHydrated';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { youtubeFacades } from '../../lib/descriptionVideos';
import { HeartIcon } from '../icons';
import { ProductMetadata } from './ProductMetadata';

interface ProductDetailsProps {
  product: Product;
  sku?: string | null;
  barcode?: string | null;
  showTags?: boolean;
}

export function ProductDetails({
  product,
  sku = product.sku,
  barcode = product.barcode,
  showTags = true,
}: ProductDetailsProps) {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const wishlist = useWishlist();
  const hydrated = useHydrated();
  const isMobile = useMobileViewport();

  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const productHookContext = { product };
  const inWishlist = wishlist.has(Number(product.id));
  const showSpecs = settings.product_show_fragrance_specs !== false;
  const showBrand = settings.product_show_brand !== false;
  const showRating = settings.product_show_rating !== false;
  const showSku = settings.product_show_sku !== false;
  const showShare = settings.product_show_share !== false;

  return (
    <div className="space-y-4">
      <HookSlot name={HookName.PRODUCT_DESCRIPTION_START} context={productHookContext} />

      {/* Brand & Category Line */}
      {((showBrand && product.brand?.name) || product.category?.name) && (
        <div className="flex flex-wrap items-center gap-3 pb-1">
          {showBrand && product.brand?.name && (
            <Link
              to={product.brand.url || '#'}
              title={product.brand.name}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#755E3B] hover:text-noir-ink transition-colors"
            >
              {product.brand.logo && (
                <Image
                  src={product.brand.logo}
                  alt={product.brand.name}
                  objectFit="contain"
                  className="h-6 w-auto max-w-[64px]"
                  noWrapper
                />
              )}
              <span>{product.brand.name}</span>
            </Link>
          )}
          {showBrand && product.brand?.name && product.category?.name && (
            <span className="text-noir-sand" aria-hidden="true">
              /
            </span>
          )}
          {product.category?.name && (
            <Link
              to={product.category.url || '#'}
              className="text-xs uppercase tracking-widest text-noir-muted hover:text-noir-ink transition-colors"
            >
              {product.category.name}
            </Link>
          )}
        </div>
      )}

      {/* Title & Desktop Share/Wishlist */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-noir-ink leading-tight">
            {product.name}
          </h1>
          {product.subtitle && (
            <h2 className="mt-1.5 text-sm sm:text-base text-noir-muted font-normal leading-relaxed">
              {product.subtitle}
            </h2>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0">
          {showShare && (
            <SallaSocialShare
              className="w-9 h-9 inline-flex items-center justify-center border border-noir-sand hover:border-noir-charcoal transition-colors"
              aria-label={t('pages.products.share', 'Share')}
            />
          )}
          <button
            type="button"
            data-id={product.id}
            onClick={() => window.salla?.wishlist?.toggle?.(product.id)}
            aria-label={
              inWishlist
                ? t('pages.products.remove_wishlist', 'Remove from Wishlist')
                : t('pages.products.wishlist', 'Add to Wishlist')
            }
            aria-pressed={inWishlist}
            className={`btn--wishlist w-9 h-9 inline-flex items-center justify-center border transition-colors ${
              inWishlist
                ? 'border-noir-gold text-noir-gold is-added'
                : 'border-noir-sand text-noir-ink hover:border-noir-charcoal not-added'
            }`}
          >
            <HeartIcon filled={inWishlist} className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Rating & Tax Row */}
      {((showRating && product.rating) || product.is_taxable) && (
        <div className="flex flex-wrap items-center gap-4 text-xs text-noir-muted">
          {showRating && product.rating && (
            <a
              href="#product-reviews"
              className="inline-flex items-center hover:opacity-80 transition-opacity"
            >
              <SallaRatingStars value={product.rating.stars} reviews={product.rating.count} />
            </a>
          )}
          {product.is_taxable && (
            <span>{t('pages.products.price_tax_inclusive', 'VAT included')}</span>
          )}
        </div>
      )}

      {/* Primary Price Display */}
      <ProductPrice product={product} />

      {/* Quantity & Availability Indicators */}
      <ProductQuantityInfo product={product} />

      {/* Description */}
      <ProductDescription product={product} />

      {/* Mobile Fragrance / Olfactory Specifications */}
      {product.has_metadata && showSpecs && (!hydrated || isMobile) && (
        <ProductMetadata className="md:hidden" />
      )}

      {/* Tags */}
      {Boolean(product.tags?.length) && showTags && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {product.tags!.map((tag) => (
            <Link
              key={tag.name}
              to={tag.url}
              className="text-xs px-2.5 py-1 border border-noir-sand text-noir-muted hover:border-noir-charcoal hover:text-noir-ink transition-colors"
            >
              {tag.name}
            </Link>
          ))}
        </div>
      )}

      {/* SKU & Barcode */}
      {showSku && (sku || barcode) && (
        <div className="border-t border-noir-sand/70 pt-4 space-y-2 text-xs">
          {sku && (
            <div className="flex items-center justify-between">
              <span className="text-noir-muted">{t('pages.products.sku', 'SKU')}</span>
              <span className="font-mono text-noir-ink text-unicode">{sku}</span>
            </div>
          )}
          {barcode && (
            <div className="flex items-center justify-between">
              <span className="text-noir-muted">{t('pages.products.barcode', 'Barcode')}</span>
              <span className="font-mono text-noir-ink text-unicode">{barcode}</span>
            </div>
          )}
        </div>
      )}

      {/* Branch Availability */}
      {product.show_availability && (
        <div className="border border-noir-sand bg-noir-surface px-4 py-3 flex items-center justify-between text-xs sm:text-sm">
          <span className="inline-flex items-center gap-2 text-noir-ink font-medium">
            <span className="sicon-location" aria-hidden="true" />
            <span>{t('pages.products.available_in_branches', 'Branch Availability')}</span>
          </span>
          <button
            type="button"
            onClick={() =>
              window.salla?.event?.dispatch('scopes::open', {
                mode: 'availability',
                product_id: String(product.id),
              })
            }
            className="with-arrow text-[#755E3B] hover:text-noir-ink font-medium inline-flex items-center gap-1 transition-colors"
          >
            <span>{t('pages.products.select_branch', 'Select Branch')}</span>
            <span className="sicon-keyboard_arrow_left ltr:rotate-180" aria-hidden="true" />
          </button>
        </div>
      )}

      <HookSlot name={HookName.PRODUCT_DESCRIPTION} context={productHookContext} />

      <SallaInstallment
        price={String(
          typeof product.base_currency_price === 'object'
            ? product.base_currency_price.amount
            : product.base_currency_price
        )}
      />
    </div>
  );
}

function ProductPrice({ product }: { product: Product }) {
  const { t } = useTranslation();
  const priceCurrency = getActiveCurrency(product.currency);

  const regularNum = Number(product.regular_price ?? 0);
  const saleNum = Number(product.sale_price ?? product.price ?? 0);
  const discountPct =
    product.is_on_sale && regularNum > 0 && saleNum < regularNum
      ? Math.round(((regularNum - saleNum) / regularNum) * 100)
      : 0;

  return (
    <div className="flex flex-wrap items-baseline gap-3 py-1">
      {product.is_on_sale ? (
        <>
          <span className="font-editorial text-2xl font-semibold text-[#8B2626]">
            {product.sale_price} <CurrencySymbol currency={priceCurrency} />
          </span>
          <span className="text-sm text-noir-muted line-through">
            {product.regular_price} <CurrencySymbol currency={priceCurrency} />
          </span>
          {discountPct > 0 && (
            <span className="noir-badge-editorial bg-[#8B2626] text-white">
              -{discountPct}%
            </span>
          )}
        </>
      ) : (
        <div className="flex items-baseline gap-2">
          {product.starting_price != null && (
            <span className="text-xs uppercase tracking-wider text-noir-muted">
              {t('pages.products.starting_price', 'From')}
            </span>
          )}
          <span className="font-editorial text-2xl font-semibold text-noir-ink">
            {String(product.starting_price ?? product.price)}{' '}
            <CurrencySymbol currency={priceCurrency} />
          </span>
        </div>
      )}
    </div>
  );
}

const IFRAME_TAG = /<iframe\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;

function lazyIframes(html: string): string {
  return html.replace(IFRAME_TAG, (tag) =>
    /\sloading\s*=/i.test(tag.replace(/"[^"]*"|'[^']*'/g, '""'))
      ? tag
      : tag.replace(/^<iframe/i, '<iframe loading="lazy"')
  );
}

function ProductDescription({ product }: { product: Product }) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const articleRef = useRef<HTMLElement>(null);
  const [playingVideos, setPlayingVideos] = useState<ReadonlySet<number>>(() => new Set());

  if (!product.description) return null;

  const cleanHtml = stripUnsafeHtml(product.description.replace(/&nbsp;/g, '\n'));
  const description = youtubeFacades(
    lazyIframes(cleanHtml),
    playingVideos,
    t('pages.products.play_video', 'Play Video')
  );

  const playVideo = (event: MouseEvent<HTMLElement>) => {
    const facade = (event.target as Element).closest?.('[data-video-index]');
    if (!facade) return;
    const index = Number(facade.getAttribute('data-video-index'));
    setPlayingVideos((current) => new Set(current).add(index));
  };

  if (product.has_read_more) {
    return (
      <div className="product__description text-sm text-noir-ink/85 leading-7 border-t border-noir-sand/70 pt-4">
        <article
          ref={articleRef}
          id="more-content"
          tabIndex={-1}
          onClick={playVideo}
          style={{ maxHeight: isExpanded ? 'none' : '5.5rem' }}
          className="article article--main relative overflow-hidden transition-[max-height] duration-300 focus:outline-none"
          dangerouslySetInnerHTML={{ __html: description }}
        />
        <button
          type="button"
          id="btn-show-more"
          aria-expanded={isExpanded}
          aria-controls="more-content"
          className="mt-2 text-xs font-semibold uppercase tracking-widest text-[#755E3B] hover:text-noir-ink underline underline-offset-4 transition-colors"
          onClick={() => {
            setIsExpanded((prev) => {
              const next = !prev;
              if (next) articleRef.current?.focus({ preventScroll: true });
              return next;
            });
          }}
        >
          {isExpanded
            ? t('pages.products.read_less', 'Show Less')
            : t('pages.products.read_more', 'Read Full Description')}
        </button>
      </div>
    );
  }

  return (
    <div className="product__description text-sm text-noir-ink/85 leading-7 border-t border-noir-sand/70 pt-4">
      <article
        className="article--main"
        onClick={playVideo}
        dangerouslySetInnerHTML={{ __html: description }}
      />
    </div>
  );
}

function ProductQuantityInfo({ product }: { product: Product }) {
  const { t } = useTranslation();

  const hasSold = (product.sold_quantity ?? 0) > 0;
  // Note: Salla sends `quantity = -1` for unlimited tracked stock.
  const finiteQty =
    product.can_show_remained_quantity && product.quantity != null && product.quantity >= 0;

  if (!hasSold && !finiteQty && !product.is_out_of_stock) return null;

  return (
    <div className="flex flex-wrap items-center gap-4 text-xs">
      {product.is_out_of_stock ? (
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#8B2626]">
          <span className="w-2 h-2 rounded-full bg-[#8B2626]" aria-hidden="true" />
          {t('pages.products.out_of_stock', 'Out of Stock')}
        </span>
      ) : finiteQty ? (
        <span
          className={`inline-flex items-center gap-2 font-medium ${
            (product.quantity ?? 0) > 0 ? 'text-emerald-800' : 'text-[#8B2626]'
          }`}
        >
          {(product.quantity ?? 0) > 0 && (
            <span className="w-2 h-2 rounded-full bg-emerald-600" aria-hidden="true" />
          )}
          {(product.quantity ?? 0) > 0
            ? t('pages.products.remained', 'Only :count remaining').replace(
                ':count',
                String(product.quantity)
              )
            : t('pages.products.out_of_stock', 'Out of Stock')}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-emerald-800 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-600" aria-hidden="true" />
          {t('pages.products.in_stock', 'In Stock')}
        </span>
      )}

      {hasSold && (
        <Fragment>
          <span className="text-noir-sand" aria-hidden="true">
            |
          </span>
          <span className="text-noir-muted">
            {t('pages.products.sold', ':count sold').replace(
              ':count',
              String(product.sold_quantity)
            )}
          </span>
        </Fragment>
      )}
    </div>
  );
}
