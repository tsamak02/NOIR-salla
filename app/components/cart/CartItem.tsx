import { useCallback, useEffect, useRef, useState } from 'react';
import type { Money, CartItem as CartItemType } from '@salla.sa/twilight-theme-engine/types';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { Link, Image } from '@salla.sa/twilight-theme-engine/common';
import { SallaCartItemOffers } from '@salla.sa/twilight-components-react/cart-item-offers';
import { MinusIcon, PlusIcon, TrashIcon } from '../icons';
import { ProductOptionsPanel, type PanelOption } from '../common';

interface CartItemProps {
  item: CartItemType;
  isFirst?: boolean;
  onMutated?: () => void;
}

function toNumber(value: number | Money | undefined): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value === 'number') return value;
  return value.amount;
}

function moneyCurrency(value: number | Money | undefined): string | undefined {
  if (typeof value !== 'object') return undefined;
  return value.currency;
}

function CartQuantity({
  value,
  max,
  label,
  disabled = false,
  onChange,
}: {
  value: number;
  max?: number;
  label: string;
  disabled?: boolean;
  onChange: (quantity: number) => Promise<void>;
}) {
  const [qty, setQty] = useState(value);
  const [draft, setDraft] = useState<string | null>(null);
  const pending = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!pending.current) setQty(value);
  }, [value]);

  useEffect(() => {
    if (disabled) {
      clearTimeout(timer.current);
      pending.current = false;
    }
  }, [disabled]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const commit = useCallback(
    (next: number) => {
      const clamped = Math.max(1, max ? Math.min(next, max) : next);
      setQty(clamped);
      setDraft(null);
      pending.current = true;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        pending.current = false;
        onChange(clamped).catch(() => setQty(value));
      }, 350);
    },
    [max, onChange, value]
  );

  return (
    <div className="s-quantity-input">
      <div className="s-quantity-input-container">
        <button
          type="button"
          className="s-quantity-input-increase-button s-quantity-input-button"
          aria-label={`${label} +`}
          disabled={disabled || (Boolean(max) && qty >= max!)}
          onClick={() => commit(qty + 1)}
        >
          <PlusIcon aria-hidden="true" />
        </button>
        <input
          className="s-quantity-input-input"
          name="quantity"
          inputMode="numeric"
          aria-label={label}
          value={draft ?? qty}
          disabled={disabled}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '');
            const n = parseInt(digits, 10);
            if (n >= 1) {
              commit(n);
            } else {
              clearTimeout(timer.current);
              pending.current = false;
              setQty(value);
              setDraft(digits);
            }
          }}
          onBlur={() => setDraft(null)}
        />
        <button
          type="button"
          className="s-quantity-input-decrease-button s-quantity-input-button"
          aria-label={`${label} -`}
          disabled={disabled || qty <= 1}
          onClick={() => commit(qty - 1)}
        >
          <MinusIcon aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function CartItemInfo({ item }: { item: CartItemType }) {
  const { t } = useTranslation();
  const { format } = useMoney();

  return (
    <div className="space-y-1.5 min-w-0">
      <div className="font-editorial text-base sm:text-lg font-medium text-noir-ink leading-snug">
        <Link to={item.url} className="hover:text-noir-gold transition-colors">
          {item.product_name}
        </Link>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {item.offer && (
          <span className="text-xs text-noir-muted line-through item-regular-price">
            {format(toNumber(item.product_price), {
              currency: moneyCurrency(item.product_price),
            })}
          </span>
        )}

        {item.is_on_sale && (
          <span className="inline-flex gap-1 leading-4 text-xs text-noir-muted line-through item-original-price">
            {format(toNumber(item.original_price), {
              currency: moneyCurrency(item.original_price),
            })}
          </span>
        )}

        <span
          className={`inline-flex gap-1 leading-4 text-sm item-price ${
            item.has_discount ? 'text-[#8B2626] font-semibold' : 'text-noir-muted'
          }`}
        >
          {format(toNumber(item.price), { currency: moneyCurrency(item.price) })}
        </span>
      </div>

      {item.weight_label && (
        <p className="text-xs text-noir-muted">
          {t('pages.products.weight', 'Weight')}: <span>{item.weight_label}</span>
        </p>
      )}

      {!item.is_available && (
        <p
          role="alert"
          className="text-xs text-[#8B2626] bg-[#8B2626]/5 border border-[#8B2626]/20 px-2.5 py-1.5"
        >
          {t(
            'pages.cart.item_unavailable',
            'This item is no longer available in the requested quantity. Please adjust or remove it.'
          )}
        </p>
      )}

      {item.offer && !item.detailed_offers?.length && (
        <span className="old-offers inline-flex items-center gap-1.5 text-xs text-[#755E3B]">
          <i className="sicon-discount-calculator offer-icon" aria-hidden="true" />
          <span className="offer-name">{item.offer.names}</span>
        </span>
      )}

      {item.detailed_offers && item.detailed_offers.length > 0 && (
        <SallaCartItemOffers
          quantity={item.quantity}
          itemId={String(item.id) as never}
          productPrice={toNumber(item.product_price) ?? 0}
          offers={JSON.stringify(item.detailed_offers)}
        />
      )}
    </div>
  );
}

function CartItemQuantity({
  item,
  disabled,
  onChange,
}: {
  item: CartItemType;
  disabled: boolean;
  onChange: (quantity: number) => Promise<void>;
}) {
  const { t } = useTranslation();

  if (item.type === 'donating') return <span />;

  if (item.is_hidden_quantity) {
    return (
      <>
        <input
          type="hidden"
          value={item.quantity}
          name="quantity"
          aria-label={t('pages.products.quantity', 'Quantity')}
        />
        <span className="w-10 text-center text-sm text-noir-ink">{item.quantity}</span>
      </>
    );
  }

  return (
    <CartQuantity
      value={item.quantity}
      max={item.max_quantity ?? undefined}
      label={t('pages.products.quantity', 'Quantity')}
      disabled={disabled}
      onChange={onChange}
    />
  );
}

function cartItemTotalLabel(
  item: CartItemType,
  format: ReturnType<typeof useMoney>['format'],
  t: ReturnType<typeof useTranslation>['t']
) {
  if (!item.is_available) return t('pages.products.out_of_stock', 'Out of Stock');
  return item.detailed_offers?.length
    ? format(toNumber(item.total_special_price), {
        currency: moneyCurrency(item.total_special_price),
      })
    : format(toNumber(item.total), { currency: moneyCurrency(item.total) });
}

export function CartItem({ item, isFirst = false, onMutated }: CartItemProps) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const [deleting, setDeleting] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const deletingRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  const changeQuantity = useCallback(
    async (quantity: number) => {
      if (deletingRef.current) return;
      setActionError(null);
      const form = formRef.current;
      if (form && !form.reportValidity()) {
        const msg = t('common.messages.required_fields', 'Please complete required options.');
        setActionError(msg);
        throw new Error(msg);
      }
      const payload = form ? new FormData(form) : undefined;
      payload?.set('quantity', String(quantity));
      try {
        await window.salla?.cart.updateItem(payload ?? { id: item.id, quantity });
        onMutated?.();
      } catch (err) {
        const msg = t(
          'pages.cart.update_failed',
          'Could not update quantity right now. Reverted to previous amount.'
        );
        setActionError(msg);
        window.salla?.notify?.error?.(msg);
        throw err;
      }
    },
    [item.id, onMutated, t]
  );

  const handleChange = (e: React.ChangeEvent<HTMLFormElement>) => {
    if (!(e.target as HTMLElement)?.closest?.('salla-product-options')) return;
    window.salla?.form.onChange('cart.updateItem', e);
    window.setTimeout(() => onMutated?.(), 800);
  };

  const handleDelete = async () => {
    if (deleting) return;
    setActionError(null);
    deletingRef.current = true;
    setDeleting(true);
    try {
      await window.salla?.cart.deleteItem(item.id);
      if (onMutated) onMutated();
      else setRemoved(true);
    } catch {
      deletingRef.current = false;
      setDeleting(false);
      const msg = t(
        'pages.cart.delete_failed',
        'Could not remove this item right now. Please try again.'
      );
      setActionError(msg);
      window.salla?.notify?.error?.(msg);
    }
  };

  if (removed) return null;

  const isFreeProduct = toNumber(item.price) === 0 && item.has_discount;

  return (
    <form ref={formRef} onChange={handleChange} id={`item-${item.id}`}>
      <section className="cart-item relative">
        <input type="hidden" name="id" value={item.id} />

        <div className="md:flex md:gap-8 items-start justify-between">
          <div className="flex flex-1 gap-4 min-w-0">
            <Link
              to={item.url}
              className="relative overflow-hidden shrink-0 border border-noir-sand bg-noir-surface w-24 h-24"
            >
              <Image
                src={item.product_image}
                alt={item.product_name}
                className="w-full h-full object-center object-cover"
                aspectRatio="1/1"
                priority={isFirst}
                noWrapper
              />

              {isFreeProduct && (
                <div className="free-ribbon absolute top-2 inset-inline-start-2 bg-noir-charcoal text-noir-ivory text-[10px] uppercase tracking-wider px-1.5 py-0.5">
                  {t('pages.loyalty_program.free_product', 'Free')}
                </div>
              )}
            </Link>

            <CartItemInfo item={item} />
          </div>

          <div className="cart-item__controls mt-4 md:mt-0 flex gap-5 md:gap-6 justify-between items-center md:pt-1">
            <CartItemQuantity item={item} disabled={deleting} onChange={changeQuantity} />

            <p className="flex-none font-semibold text-sm text-noir-ink min-w-[78px] text-end">
              <span className="md:hidden text-noir-muted font-normal">
                {t('blocks.cart.item_total', 'Total')}:{' '}
              </span>
              <span
                className={`inline-block item-total ${!item.is_available ? 'text-[#8B2626]' : ''}`}
              >
                {cartItemTotalLabel(item, format, t)}
              </span>
            </p>

            <button
              type="button"
              className="cart-item__delete shrink-0"
              aria-label={t('common.elements.remove', 'Remove from Bag')}
              aria-busy={deleting}
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? (
                <span className="cart-item__delete-spinner" aria-hidden="true" />
              ) : (
                <TrashIcon aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {actionError && (
          <p role="alert" className="mt-3 text-xs text-[#8B2626]">
            {actionError}
          </p>
        )}

        {item.options && item.options.length > 0 && (
          <ProductOptionsPanel options={item.options as unknown as PanelOption[]}>
            <salla-product-options
              key={JSON.stringify(item.options)}
              options={JSON.stringify(item.options)}
              product-id={item.product_id}
            />
          </ProductOptionsPanel>
        )}
      </section>
    </form>
  );
}
