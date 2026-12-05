import { useCallback } from 'react';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useCoupon } from '@salla.sa/twilight-theme-engine/hooks/useCoupon';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { stripUnsafeHtml } from '@salla.sa/twilight-theme-engine/utils';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import type { Cart } from '@salla.sa/twilight-theme-engine/types';
import { SallaLoyalty } from '@salla.sa/twilight-components-react/loyalty';
import { SallaGifting } from '@salla.sa/twilight-components-react/gifting';
import { SallaButton } from '@salla.sa/twilight-components-react/button';
import { SallaTieredOffer } from '@salla.sa/twilight-components-react/tiered-offer';

interface NoirCartSummaryProps {
  cart: Cart;
  applyCouponEnabled?: boolean;
  taxAmount?: number;
  loyalty?: Cart['loyalty'];
  gift?: Cart['gift'];
  loyaltyPoints?: number;
}

export function NoirCartSummary({
  cart,
  applyCouponEnabled = true,
  taxAmount,
  loyalty,
  gift,
  loyaltyPoints,
}: NoirCartSummaryProps) {
  const { t } = useTranslation();
  const { format } = useMoney();

  const hasUnavailableItem = cart.items.some((item) => item.is_available === false);

  const handleCartSubmit = useCallback(async () => {
    const forms = Array.from(document.forms).filter((form) => form.id.startsWith('item-'));
    if (!forms.every((form) => form.reportValidity())) {
      window.salla?.notify?.error?.(
        t('common.messages.required_fields', 'Please select all required options before continuing.')
      );
      return;
    }
    try {
      await window.salla?.cart?.submit?.();
    } catch {
      window.salla?.notify?.error?.(
        t('common.errors.error_occurred', 'Something went wrong. Please try again.')
      );
    }
  }, [t]);

  return (
    <aside className="sticky top-24 w-full lg:w-96 lg:ms-8 space-y-5">
      <HookSlot name="cart:summary.start" />

      {cart.free_shipping_bar && (
        <FreeShippingBar freeShippingBar={cart.free_shipping_bar} />
      )}

      {loyalty && Boolean(loyaltyPoints) && (
        <div className="noir-cart-summary p-5">
          <SallaLoyalty
            customerPoints={loyaltyPoints!}
            prizePoints={loyalty.prize.points}
            prizeTitle={loyalty.prize.title}
          />
        </div>
      )}

      {gift?.enabled && (
        <div id="cart-gifting" className="noir-cart-summary p-3 sm:p-4">
          <SallaGifting
            id="salla-gifting"
            widgetTitle={t('pages.cart.gift_widget_title', 'Send as a Gift')}
            widgetSubtitle={gift.text}
            {...(gift.type ? { [`${gift.type}Products`]: true } : {})}
            vertical
          />
        </div>
      )}

      <div className="noir-cart-summary p-6">
        <h2 className="font-editorial text-lg font-medium text-noir-ink pb-4 border-b border-noir-sand mb-5">
          {t('pages.cart.summary', 'Order Summary')}
        </h2>

        <div className="space-y-3.5 text-sm">
          <div className="flex justify-between">
            <span className="text-noir-muted">
              {taxAmount
                ? t('pages.cart.items_total_without_tax', 'Items Total (excl. tax)')
                : t('pages.cart.items_total', 'Items Total')}
            </span>
            <b id="sub-total" className="font-medium text-noir-ink">
              {format(cart.sub_total)}
            </b>
          </div>

          {cart.options?.length > 0 && (
            <div className="flex justify-between">
              <span className="text-noir-muted">
                {t('pages.cart.order_options_total', 'Additional Options')}
              </span>
              <b id="cart-options-total" className="font-medium text-noir-ink">
                {format(cart.options_total ?? undefined)}
              </b>
            </div>
          )}

          {cart.has_shipping && (
            <div id="shipping-cost" className="flex justify-between">
              <span className="text-noir-muted">
                {t('pages.cart.shipping_cost', 'Shipping')}
              </span>
              <b className="font-medium text-noir-ink">{format(cart.real_shipping_cost)}</b>
            </div>
          )}

          {Boolean(cart.total_discount) && (
            <div id="total-discount" className="flex justify-between text-[#8B2626]">
              <span>{t('pages.cart.discount', 'Discount')}</span>
              <b className="font-medium">- {format(cart.total_discount ?? undefined)}</b>
            </div>
          )}

          {Boolean(taxAmount) && (
            <div className="flex justify-between">
              <span className="text-noir-muted">{t('pages.cart.VAT_tax_amount', 'VAT')}</span>
              <b id="tax-amount" className="font-medium text-noir-ink">
                {format(taxAmount)}
              </b>
            </div>
          )}
        </div>

        {applyCouponEnabled && <CouponInput initialCoupon={cart.coupon ?? undefined} />}

        <div className="flex justify-between items-baseline pt-4 border-t border-noir-sand mt-4 mb-5">
          <span className="text-sm font-medium text-noir-ink">
            {t('pages.cart.final_total', 'Total')}
          </span>
          <b data-cart-total className="font-editorial text-xl font-semibold text-noir-ink">
            {format(cart.total)}
          </b>
        </div>

        {hasUnavailableItem && (
          <p role="alert" className="text-xs text-[#8B2626] mb-3">
            {t(
              'pages.cart.item_unavailable',
              'Some items are unavailable in the requested quantity. Please adjust or remove them.'
            )}
          </p>
        )}

        <div className="cart-submit-wrap">
          <HookSlot name="cart:submit.start" />
          <SallaButton
            id="cart-submit"
            loaderPosition="center"
            width="wide"
            disabled={hasUnavailableItem}
            onClick={handleCartSubmit}
          >
            {t('pages.cart.complete_order', 'Proceed to Checkout')}
          </SallaButton>
          <HookSlot name="cart:submit.end" />

          <Link
            to="/"
            className="noir-btn noir-btn--outline w-full text-center mt-1"
          >
            {t('common.elements.continue_shopping', 'Continue Shopping')}
          </Link>
        </div>

        <HookSlot name="cart:summary.end" />
      </div>

      <SallaTieredOffer />
    </aside>
  );
}

function FreeShippingBar({
  freeShippingBar,
}: {
  freeShippingBar: NonNullable<Cart['free_shipping_bar']>;
}) {
  const isFree = freeShippingBar.has_free_shipping;
  const { t } = useTranslation();

  return (
    <div className="noir-cart-summary p-5" id="free-shipping">
      <div className="flex items-start gap-3">
        <span className="w-8 h-8 inline-flex items-center justify-center bg-noir-charcoal text-noir-ivory shrink-0">
          <i className="sicon-shipping-fast text-sm" aria-hidden="true" />
        </span>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-xs uppercase tracking-wider text-noir-ink mb-1">
            {t('pages.cart.free_shipping', 'Complimentary Shipping')}
          </h4>
          <p className="text-xs text-noir-muted leading-relaxed">
            {isFree ? (
              <span
                id="free-shipping-msg"
                dangerouslySetInnerHTML={{
                  __html: stripUnsafeHtml(
                    t('pages.cart.has_free_shipping', 'You qualify for complimentary shipping')
                  ),
                }}
              />
            ) : (
              <span
                id="free-shipping-msg"
                dangerouslySetInnerHTML={{
                  __html: stripUnsafeHtml(
                    t(
                      'pages.cart.free_shipping_alert',
                      'Add :amount more for complimentary shipping'
                    ).replace(':amount', String(freeShippingBar.remaining))
                  ),
                }}
              />
            )}
          </p>
        </div>
      </div>

      {!isFree && (
        <div className="mt-4 overflow-hidden" id="free-shipping-bar">
          <div
            className="progress-bg transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(0, freeShippingBar.percent))}%` }}
          />
        </div>
      )}
    </div>
  );
}

function CouponInput({ initialCoupon }: { initialCoupon?: string }) {
  const { t } = useTranslation();
  const { value, error, apply, remove } = useCoupon();
  const appliedCoupon = value ?? initialCoupon;

  const handleApplyCoupon = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (appliedCoupon) {
        await remove();
        return;
      }
      const formData = new FormData(event.currentTarget);
      const code = formData.get('coupon') as string;
      if (code?.trim()) {
        await apply(code.trim());
      }
    },
    [appliedCoupon, apply, remove]
  );

  return (
    <form className="border-t border-noir-sand pt-4 mt-4" onSubmit={handleApplyCoupon}>
      <label htmlFor="coupon-input" className="block text-xs uppercase tracking-wider text-noir-muted mb-2">
        {t('pages.cart.have_coupon', 'Have a promotional code?')}
      </label>
      <div className="flex gap-2">
        <input
          placeholder={t('pages.cart.coupon_placeholder', 'Enter code')}
          disabled={Boolean(appliedCoupon)}
          className="form-input flex-1 min-w-0 bg-white"
          defaultValue={appliedCoupon}
          id="coupon-input"
          name="coupon"
          aria-label={t('pages.cart.apply_coupon', 'Apply coupon')}
          type="text"
        />

        <button
          type="submit"
          className={`noir-btn shrink-0 ${
            appliedCoupon ? 'noir-btn--outline text-[#8B2626]' : 'noir-btn--primary'
          }`}
        >
          {appliedCoupon
            ? t('pages.cart.remove_coupon', 'Remove')
            : t('pages.cart.apply_coupon_btn', 'Apply')}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-[#8B2626] mt-2" id="coupon-error">
          {error || t('pages.cart.coupon_error', 'Unable to apply this code.')}
        </p>
      )}
    </form>
  );
}
