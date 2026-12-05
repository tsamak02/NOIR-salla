import { useCallback, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { SallaConditionalOffer } from '@salla.sa/twilight-components-react/conditional-offer';
import { SallaOffer } from '@salla.sa/twilight-components-react/offer';
import { HookSlot, useDocumentClass, usePageConfig } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Breadcrumb, NoContent } from '@salla.sa/twilight-theme-engine/common';
import { SeoCartWidget } from '@salla.sa/twilight-theme-engine/cart';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { CartSkeleton } from '@salla.sa/twilight-theme-engine/skeleton';
import { loyalty } from '@salla.sa/twilight-theme-engine/api/loyalty';
import { cart } from '@salla.sa/twilight-theme-engine/api/cart';
import type { CartPageProps } from '@salla.sa/twilight-theme-engine/routes/cart';
import { CartItem } from './CartItem';
import { NoirCartSummary } from './NoirCartSummary';

function isNotFound(error: unknown): boolean {
  return (error as { response?: { status?: number } } | null)?.response?.status === 404;
}

export function CartPage({ page }: CartPageProps) {
  const { store } = useTwilight();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  useDocumentClass({ body: { class: 'cart' } });
  usePageConfig(page);

  const { data: loyaltyPoints } = useQuery(loyalty.queries.points());
  const cartIdQuery = useQuery(cart.queries.currentId());
  const cartId = cartIdQuery.data;

  const cartQuery = useQuery({
    ...cart.queries.detail(cartId!),
    enabled: Boolean(cartId),
  });
  const cartData = cartQuery.data;

  const refetchCart = useCallback(() => {
    if (cartId != null) {
      queryClient.invalidateQueries({ queryKey: cart.queries.detail(cartId).queryKey });
    }
  }, [cartId, queryClient]);

  useEffect(() => {
    window.salla?.event?.on?.('cart::updated', refetchCart);
    return () => {
      window.salla?.event?.off?.('cart::updated', refetchCart);
    };
  }, [refetchCart]);

  const cartGone = isNotFound(cartQuery.error);

  useEffect(() => {
    if (!cartGone) return;
    (window.salla?.cart as { reset?: () => void } | undefined)?.reset?.();
  }, [cartGone]);

  const failed = cartIdQuery.isError || (cartQuery.isError && !cartGone);
  const noCart = (cartIdQuery.isSuccess && cartId == null) || cartGone;

  if (failed) {
    return (
      <div className="container py-8">
        <Breadcrumb page={page} />
        <div className="no-content-placeholder my-12">
          <i className="sicon-shopping-bag icon" aria-hidden="true" />
          <p>{t('pages.cart.load_failed', 'Unable to load your shopping bag right now.')}</p>
          <button
            type="button"
            className="noir-btn noir-btn--outline mt-2"
            onClick={() => {
              if (cartIdQuery.isError) void cartIdQuery.refetch();
              else void cartQuery.refetch();
            }}
          >
            {t('common.elements.try_again', 'Try Again')}
          </button>
        </div>
      </div>
    );
  }

  if (!noCart && (cartId == null || cartData === undefined)) {
    return <CartSkeleton />;
  }

  if (noCart || !cartData || cartData.items.length === 0) {
    return (
      <div className="container py-8">
        <Breadcrumb page={page} />
        <NoContent
          icon="sicon-shopping-bag"
          message={t('pages.cart.empty_cart', 'Your shopping bag is currently empty')}
          actionLabel={t('common.elements.continue_shopping', 'Continue Shopping')}
          actionUrl="/"
        />
      </div>
    );
  }

  return (
    <div className="container pt-4 pb-16">
      <SeoCartWidget cart={cartData} />

      <Breadcrumb page={page} />
      <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-noir-ink mt-3 mb-6">
        {t('common.titles.cart', 'Shopping Bag')}
      </h1>

      <SallaConditionalOffer />
      <HookSlot name="cart:start" />

      <div className="pt-2 flex flex-col items-start lg:flex-row">
        <div className="main-content w-full lg:w-[calc(100%-416px)]">
          <HookSlot name="cart:items.start" context={{ cartItems: cartData.items }} />

          <div className="hidden md:flex items-center justify-between border-b border-noir-sand pb-3.5 text-xs uppercase tracking-widest text-noir-muted mb-6">
            <span className="flex-1">
              {t('blocks.cart.products', 'Products')} ({cartData.items.length})
            </span>
            <span className="flex items-center gap-6">
              <span className="w-[118px] text-center">
                {t('pages.products.quantity', 'Quantity')}
              </span>
              <span className="min-w-[78px] text-end">
                {t('blocks.cart.item_total', 'Total')}
              </span>
              <span className="w-8" aria-hidden="true" />
            </span>
          </div>

          {cartData.items.map((item, index) => (
            <CartItem key={item.id} item={item} isFirst={index === 0} onMutated={refetchCart} />
          ))}

          {cartData.options?.length > 0 && (
            <div className="cart-options mt-6 border border-noir-sand bg-noir-surface p-5 space-y-4">
              <p className="noir-eyebrow">
                {t('pages.cart.cart_options_title', 'Order Options')}
              </p>
              {cartData.options.map((option) => (
                <form
                  key={option.id}
                  className="relative"
                  onChange={(e) => window.salla?.form.onChange('cart.updateItem', e)}
                  id={`item-${option.id}`}
                >
                  <input type="hidden" name="id" value={option.id} />
                  <input type="hidden" name="quantity" value={option.quantity} />
                  {option.options && option.options.length > 0 && (
                    <salla-product-options
                      key={JSON.stringify(option.options)}
                      options={JSON.stringify(option.options)}
                      product-id={option.id}
                    />
                  )}
                </form>
              ))}
            </div>
          )}

          <SallaOffer />
          <HookSlot name="cart:items.end" />
        </div>

        <NoirCartSummary
          cart={cartData}
          applyCouponEnabled={store.settings?.cart?.apply_coupon_enabled}
          taxAmount={cartData.tax_amount}
          key={cartData.id}
          loyalty={cartData.loyalty}
          gift={cartData.gift}
          loyaltyPoints={loyaltyPoints ?? undefined}
        />
      </div>

      <HookSlot name="cart:end" />
    </div>
  );
}
