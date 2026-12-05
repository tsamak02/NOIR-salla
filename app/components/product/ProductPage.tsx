import { Fragment, useEffect, useMemo, useState } from 'react';
import { SallaQuickOrder } from '@salla.sa/twilight-components-react/quick-order';
import { SallaOffer } from '@salla.sa/twilight-components-react/offer';
import { SallaComments } from '@salla.sa/twilight-components-react/comments';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { useProduct } from '@salla.sa/twilight-theme-engine/hooks/useProduct';
import { useComments } from '@salla.sa/twilight-theme-engine/hooks/useComments';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Breadcrumb, RenderWhenVisible } from '@salla.sa/twilight-theme-engine/common';
import { PageBlocks } from '@salla.sa/twilight-theme-engine/home';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type { ProductPageProps } from '@salla.sa/twilight-theme-engine/routes/product';
import { ProductGallery } from './ProductGallery';
import { ProductDetails } from './ProductDetails';
import { AddToCartForm } from './AddToCartForm';
import { RelatedProducts } from './RelatedProducts';

export function ProductPage({ product: initialProduct, page }: ProductPageProps) {
  const { theme, store } = useTwilight();
  const { t } = useTranslation();
  const { product } = useProduct(initialProduct);
  const { commentsKey } = useComments();
  const blockScope = useMemo(() => ({ product_id: product.id }), [product.id]);

  // Ensure `<salla-comments>` / `<salla-comment-form>` sees `user.can_comment` on hydration.
  useEffect(() => {
    const salla = window.salla;
    if (!salla?.config?.set) return;
    if (salla.config.get('user.can_comment') != null) return;
    const canComment = salla.config.get('store.settings.product.user_can_comment');
    if (typeof canComment !== 'boolean') return;
    salla.config.set('user', { ...(salla.config.get('user') || {}), can_comment: canComment });
  }, []);

  useState(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage?.removeItem('breadcrumb-referrer');
    } catch {
      /* private mode */
    }
  });

  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const showBreadcrumbs = settings.product_show_breadcrumbs !== false;
  const showRelated = settings.product_show_related !== false;

  return (
    <Fragment key={product.id}>
      <div className="container pt-4 sm:pt-6 pb-12">
        {showBreadcrumbs && <Breadcrumb page={page} />}

        <HookSlot name="product:start" />

        <div
          className="flex flex-col items-start md:flex-row mt-2"
          id={`product-${product.id}`}
        >
          <ProductGallery product={product} />

          <div className="main-content md:sticky md:top-24 w-full md:w-[46%] md:pb-12">
            <HookSlot name="product:details.start" />

            <ProductDetails
              product={product}
              sku={product.sku}
              barcode={product.barcode}
              showTags={theme?.settings?.show_tags !== false}
            />

            <HookSlot name="product:details.end" />

            <HookSlot name="product:single.form.start" />
            <AddToCartForm
              product={product}
              stickyAddToCart={theme?.settings?.sticky_add_to_cart !== false}
            />
            <HookSlot name="product:single.form.end" />

            <HookSlot name="product:single.description.end" context={{ product }} />
            <PageBlocks hook="product:single.description.end" scope={blockScope} />

            <SallaQuickOrder className="mt-5 block" />
          </div>
        </div>

        <SallaOffer />
      </div>

      {/* Product Reviews */}
      {store.settings?.rating?.show_on_product && (
        <section
          id="product-reviews"
          className="noir-home-section border-t border-noir-sand bg-white"
        >
          <div className="container">
            <p className="noir-eyebrow mb-2">
              {t('pages.products.reviews_title', 'Client Reviews')}
            </p>
            <RenderWhenVisible estimatedHeight="0px">
              <SallaComments
                key={commentsKey}
                itemId={product.id}
                type={'product' as never}
              />
            </RenderWhenVisible>
          </div>
        </section>
      )}

      {/* Related Products */}
      <HookSlot name="product:related.start" />
      {showRelated && (
        <RenderWhenVisible estimatedHeight="0px">
          <RelatedProducts productId={product.id} />
        </RenderWhenVisible>
      )}
      <HookSlot name="product:related.end" />

      <HookSlot name="product:end" />
    </Fragment>
  );
}
