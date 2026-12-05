import { SallaAddProductButton } from '@salla.sa/twilight-components-react/add-product-button';
import { SallaButton } from '@salla.sa/twilight-components-react/button';
import { SallaCountDown } from '@salla.sa/twilight-components-react/count-down';
import { SallaFileUpload } from '@salla.sa/twilight-components-react/file-upload';
import { SallaGifting } from '@salla.sa/twilight-components-react/gifting';
import { SallaMultipleBundleProduct } from '@salla.sa/twilight-components-react/multiple-bundle-product';
import { SallaProductOptionsCore as SallaProductOptions } from '@salla.sa/twilight-components-react/product-options';
import { SallaProductSizeGuide } from '@salla.sa/twilight-components-react/product-size-guide';
import { SallaQuantityInput } from '@salla.sa/twilight-components-react/quantity-input';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { hapticImpact } from '@salla.sa/twilight-theme-engine/native-app';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { getActiveCurrency } from '@salla.sa/twilight-theme-engine/api/client';
import { useDocumentClass } from '@salla.sa/twilight-theme-engine/hooks';
import { CurrencySymbol } from '@salla.sa/twilight-theme-engine/common';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePriceBump } from '../../hooks/usePriceBump';
import { ProductOptionsPanel, type PanelOption } from '../common';

type LoadableButton = HTMLElement & { load?: () => void; stop?: () => void };
const addButton = (form: HTMLFormElement | null): LoadableButton | null =>
  (form?.querySelector('salla-add-product-button salla-button') as LoadableButton | null) ?? null;

type ProductOptionsElement = HTMLElement & { validateAndScroll?: () => Promise<boolean> };

interface AddToCartFormProps {
  product: Product;
  stickyAddToCart?: boolean;
  giftingIntro?: string;
  formStartSlot?: ReactNode;
  formEndSlot?: ReactNode;
}

const isQuickBuyClick = (e: { nativeEvent: Event }) =>
  e.nativeEvent
    .composedPath()
    .some((node) => (node as HTMLElement).localName === 'salla-mini-checkout-widget');

const quickBuyPending = new WeakSet<HTMLFormElement>();

const handleQuickBuyClick = (e: React.MouseEvent<HTMLFormElement>) => {
  if (!isQuickBuyClick(e)) return;
  const form = e.currentTarget;
  quickBuyPending.add(form);
  window.setTimeout(() => quickBuyPending.delete(form), 0);
};

const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  if (quickBuyPending.delete(e.currentTarget)) return;
  hapticImpact('medium');
  const btn = addButton(e.currentTarget);
  btn?.load?.();
  window.setTimeout(() => btn?.stop?.(), 8000);
  window.salla?.form.onSubmit('cart.addItem', e);
};

const handleChange = (e: React.FormEvent<HTMLFormElement>) => {
  const form = e.currentTarget;
  const isComplete = Array.from(form.elements).every(
    (el) => !(el as HTMLInputElement).willValidate || (el as HTMLInputElement).validity.valid
  );
  if (isComplete) {
    window.salla?.product?.getPrice(new FormData(form));
    return;
  }
  if ((e.target as Element).closest?.('salla-quantity-input')) {
    void form.querySelector<ProductOptionsElement>('salla-product-options')?.validateAndScroll?.();
  }
};

export function AddToCartForm({
  product,
  stickyAddToCart = true,
  giftingIntro,
  formStartSlot,
  formEndSlot,
}: AddToCartFormProps) {
  const { t } = useTranslation();
  const { theme, store } = useTwilight();
  const [activeCollapse, setActiveCollapse] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const soldOut = product.is_out_of_stock && product.status !== 'out-and-notify';
  const hasPreorder = Boolean(product.has_preorder_campaign && product.preorder);
  const collapsibleOptions = settings.product_options_collapsible !== false;

  useDocumentClass({
    body: {
      class: [
        'product-single',
        stickyAddToCart && !soldOut ? 'is-sticky-product-bar' : '',
      ].filter(Boolean),
    },
  });

  const { bumpCount: priceBump } = usePriceBump(
    `${product.sale_price ?? ''}:${product.price}:${product.regular_price ?? ''}:${product.starting_price ?? ''}`
  );

  useEffect(() => {
    const stop = () => addButton(formRef.current)?.stop?.();
    const cart = window.salla?.cart?.event;
    cart?.onItemAdded?.(stop);
    cart?.onItemAddedFailed?.(stop);
    return () => {
      cart?.offItemAdded?.(stop);
      cart?.offItemAddedFailed?.(stop);
    };
  }, []);

  const optionsRef = useCallback(
    (el: { setOptionsData?: (data: never[]) => void } | null) =>
      void el?.setOptionsData?.(product.options as never[]),
    [product.options]
  );

  const [optionsReady, setOptionsReady] = useState(false);
  useEffect(() => {
    const salla = window.salla;
    if (!salla) return;
    let alive = true;
    salla.config?.set?.('page.id', product.id);
    Promise.resolve(salla.onReady?.()).finally(() => {
      if (alive) setOptionsReady(true);
    });
    return () => {
      alive = false;
    };
  }, [product.id]);

  const handleCollapseToggle = useCallback((id: string) => {
    setActiveCollapse((current) => (current === id ? null : id));
  }, []);

  const optionsContent = optionsReady && product.options && product.options.length > 0 && (
    <SallaProductOptions
      key={product.id}
      ref={optionsRef}
      options={JSON.stringify(product.options)}
      productId={product.id}
    />
  );

  const priceCurrency = getActiveCurrency(product.currency);
  const priceBumpClass = priceBump ? ' price-bump' : '';

  const maxQty = product.max_quantity;
  const quantityRef = useCallback(
    (el: HTMLElement | null) => {
      if (!el) return;
      el.setAttribute('name', 'quantity');
      if (maxQty) el.setAttribute('max', String(maxQty));
      else el.removeAttribute('max');
    },
    [maxQty]
  );

  const addButtonRef = useCallback((el: HTMLElement | null) => {
    el?.setAttribute('width', 'wide');
    el?.setAttribute('type', 'submit');
  }, []);

  // Only pass quickBuy when the product, store & theme customization support quick checkout.
  const showQuickBuy = settings.product_show_quick_buy !== false;
  const quickBuy = showQuickBuy && (product.can_quick_buy ?? Boolean(store?.settings?.buy_now));

  return (
    <form
      ref={formRef}
      className="form product-form mt-6 flex flex-col gap-5"
      encType="multipart/form-data"
      method="post"
      onClickCapture={handleQuickBuyClick}
      onSubmit={handleSubmit}
      onChange={handleChange}
    >
      <input type="hidden" name="id" value={product.id} />

      {formStartSlot}

      {optionsContent &&
        (collapsibleOptions ? (
          <ProductOptionsPanel options={product.options as unknown as PanelOption[]}>
            {optionsContent}
          </ProductOptionsPanel>
        ) : (
          <div className="border-t border-noir-sand/70 pt-4">{optionsContent}</div>
        ))}

      {product.has_bundle_products && (
        <SallaMultipleBundleProduct bundleSections={JSON.stringify(product)} />
      )}

      {(product.weight || product.has_size_guide) && (
        <section className="border-t border-noir-sand/70 pt-4 space-y-3 text-sm">
          {product.weight && (
            <div className="flex items-center justify-between">
              <span className="font-medium text-noir-muted inline-flex items-center gap-2">
                <i className="sicon-luggage-cart" aria-hidden="true" />
                <span>{t('pages.products.weight', 'Weight')}</span>
              </span>
              <span className="product-weight text-noir-ink">{product.weight}</span>
            </div>
          )}
          {product.has_size_guide && (
            <>
              <div className="flex items-center justify-between">
                <span className="font-medium text-noir-muted inline-flex items-center gap-2">
                  <i className="sicon-pencil-ruler" aria-hidden="true" />
                  <span>{t('pages.products.size_guides', 'Size Guides')}</span>
                </span>
                <SallaButton
                  shape="link"
                  color="primary"
                  className="!p-0 text-xs uppercase tracking-wider text-[#755E3B] hover:text-noir-ink"
                  onClick={() =>
                    window.salla?.event?.dispatch('size-guide::open', String(product.id))
                  }
                >
                  {t('pages.products.show_size_guides', 'Show Size Guides')}
                </SallaButton>
              </div>
              <SallaProductSizeGuide />
            </>
          )}
        </section>
      )}

      {(product.can_add_note || product.can_upload_file) && (
        <section className="border-t border-noir-sand/70 pt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-noir-muted">
              {t('pages.products.attachments', 'Notes & Attachments')}
            </span>
            <div className="flex flex-wrap gap-2">
              {product.can_add_note && (
                <button
                  type="button"
                  onClick={() => handleCollapseToggle(`note_${product.id}`)}
                  aria-expanded={activeCollapse === `note_${product.id}`}
                  aria-controls={`note_${product.id}_panel`}
                  className={`noir-btn noir-btn--sm ${
                    activeCollapse === `note_${product.id}` ? 'noir-btn--primary' : 'noir-btn--outline'
                  }`}
                >
                  {t('pages.products.add_note', 'Add Note')}
                </button>
              )}
              {product.can_upload_file && (
                <button
                  type="button"
                  onClick={() => handleCollapseToggle(`file_${product.id}`)}
                  aria-expanded={activeCollapse === `file_${product.id}`}
                  aria-controls={`file_${product.id}_panel`}
                  className={`noir-btn noir-btn--sm ${
                    activeCollapse === `file_${product.id}` ? 'noir-btn--primary' : 'noir-btn--outline'
                  }`}
                >
                  {t('pages.products.add_file', 'Attach File')}
                </button>
              )}
            </div>
          </div>

          {product.can_add_note && (
            <div
              id={`note_${product.id}_panel`}
              hidden={activeCollapse !== `note_${product.id}`}
              className="pt-1"
            >
              <textarea
                className="form-input w-full h-20"
                placeholder={t(
                  'pages.products.notes_placeholder',
                  'Add your notes or custom message here...'
                )}
                name="notes"
                rows={3}
                defaultValue={product.notes}
              />
            </div>
          )}

          {product.can_upload_file && (
            <div
              id={`file_${product.id}_panel`}
              hidden={activeCollapse !== `file_${product.id}`}
              className="pt-1"
            >
              <SallaFileUpload
                accept="image/png, image/jpeg, image/jpg, image/gif, video/*, application/pdf"
                className="product-option-uploader"
              >
                <div className="product-option-uploader-placholder">
                  <span className="product-option-uploader-placholder-icon">
                    <i className="sicon-camera" aria-hidden="true" />
                  </span>
                  <p className="profile-filepond-placholder-text">
                    {t('common.uploader.drag_and_drop', 'Drag and drop files here')}
                  </p>
                  <span className="filepond--label-action">
                    {t('common.uploader.browse', 'Browse')}
                  </span>
                </div>
              </SallaFileUpload>
            </div>
          )}
        </section>
      )}

      {formEndSlot}

      {hasPreorder && (
        <section className="border border-noir-sand bg-noir-surface p-4">
          <p className="noir-eyebrow mb-2">
            {t('pages.products.preorder_ends', 'Pre-order ends in')}
          </p>
          <SallaCountDown preOrder={JSON.stringify(product.preorder)} boxed labeled />
        </section>
      )}

      {/* Sticky Purchase Bar (Responsive bottom bar on mobile, architectural buy box on desktop) */}
      <section
        className={`sticky-product-bar noir-sticky-bar border-t border-noir-sand pt-5 ${
          soldOut ? 'sticky-product-bar--sold-out' : ''
        }`}
      >
        <div className="sticky-product-bar__quantity flex items-center justify-between gap-4 mb-4">
          {/* Live Price Mirror */}
          <div className="min-w-0">
            {product.is_out_of_stock ? (
              <span className="text-sm font-semibold text-[#8B2626]">
                {t('pages.products.out_of_stock', 'Out of Stock')}
              </span>
            ) : product.is_on_sale ? (
              <div key={`sale-${priceBump}`} className={`price_is_on_sale${priceBumpClass} flex items-baseline gap-2`}>
                <span className="price-bump__now total-price font-editorial text-xl font-semibold text-[#8B2626]">
                  {product.sale_price} <CurrencySymbol currency={priceCurrency} />
                </span>
                <span className="before-price text-xs text-noir-muted line-through">
                  {product.regular_price} <CurrencySymbol currency={priceCurrency} />
                </span>
              </div>
            ) : (
              <div key={`plain-${priceBump}`} className={`starting-or-normal-price${priceBumpClass} flex items-baseline gap-1.5`}>
                {product.starting_price != null && (
                  <span className="text-xs text-noir-muted">
                    {t('pages.products.starting_price', 'From')}
                  </span>
                )}
                <span className="price-bump__now total-price font-editorial text-xl font-semibold text-noir-ink">
                  {String(product.starting_price ?? product.price)}{' '}
                  <CurrencySymbol currency={priceCurrency} />
                </span>
              </div>
            )}
          </div>

          {/* Quantity Stepper */}
          {product.is_hidden_quantity || product.type === 'booking' ? (
            <input
              type="hidden"
              value="1"
              name="quantity"
              aria-label={t('pages.products.quantity', 'Quantity')}
            />
          ) : (
            <SallaQuantityInput
              ref={quantityRef}
              max={product.max_quantity ?? undefined}
              value={1}
              name="quantity"
              aria-label={t('pages.products.quantity', 'Quantity')}
              className="border-noir-sand flex ms-auto"
            />
          )}
        </div>

        <SallaAddProductButton
          ref={addButtonRef}
          {...(quickBuy ? { quickBuy: true } : {})}
          {...(stickyAddToCart ? { supportStickyBar: true } : {})}
          {...(product.is_require_shipping ? { requiredShipping: true } : {})}
          {...(hasPreorder ? { hasPreOrder: true } : {})}
          amount={
            typeof product.base_currency_price === 'object'
              ? product.base_currency_price.amount
              : product.base_currency_price
          }
          className="w-full sticky-product-bar__btn"
          productStatus={product.status}
          productType={product.type}
          productId={product.id}
          type="submit"
          width="wide"
          {...(product.notify_availability
            ? {
                ...(product.notify_availability.subscribed ? { isSubscribed: true } : {}),
                channels: product.notify_availability.channels.join(','),
                ...(product.notify_availability.subscribed_options
                  ? {
                      subscribedOptions: JSON.stringify(
                        product.notify_availability.subscribed_options
                      ),
                    }
                  : {}),
                ...(product.notify_availability.options ? { notifyOptionsAvailability: true } : {}),
              }
            : {})}
        >
          {product.add_to_cart_label || t('pages.products.add_to_cart', 'Add to Bag')}
        </SallaAddProductButton>
      </section>

      {product.giftable && (
        <SallaGifting
          className="mt-2"
          widgetSubtitle={giftingIntro}
          productId={product.id}
          {...(product.is_require_shipping ? { physicalProducts: true } : {})}
        />
      )}
    </form>
  );
}
