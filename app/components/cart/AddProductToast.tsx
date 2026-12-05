import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import type { Money } from '@salla.sa/twilight-theme-engine/types';
import { CheckCircleIcon, CloseIcon } from '../icons';

interface ToastProduct {
  id: number;
  name: string;
  image: string;
  price: number | Money;
  originalPrice?: number | Money;
  hasDiscount?: boolean;
  isOnSale?: boolean;
  quantity: number;
  url: string;
  options: Array<{ name: string; value: string; hideValue?: boolean }>;
}

interface ProductAddedEntry {
  id?: string | number;
  cart_item_id?: string | number;
}

interface AddItemResponse {
  data?: {
    cart?: { items?: Array<{ id: string | number; product_id?: string | number }> };
    events?: { 'twilight::api'?: { events?: { 'Product Added'?: ProductAddedEntry[] } } };
  };
}

interface CartOptionDetail {
  name: string;
  is_selected: boolean;
}

interface CartOption {
  type: string;
  name: string;
  details?: CartOptionDetail[];
  value?: string;
}

interface CartItemWithOptions {
  id: string | number;
  product_id: number;
  product_name: string;
  product_image: string;
  url: string;
  quantity: number;
  price: number | Money;
  original_price?: number | Money;
  total: number | Money;
  has_discount?: boolean;
  is_on_sale?: boolean;
  options?: CartOption[];
}

interface CartDetailsResponse {
  data?: {
    cart?: {
      items?: CartItemWithOptions[];
    };
  };
}

const TOAST_DURATION = 5000;
const UPDATE_INTERVAL = 50;
const EMPTY_OPTIONS: ToastProduct['options'] = [];

function extractOptions(options: CartOption[] | undefined): ToastProduct['options'] {
  if (!options?.length) return EMPTY_OPTIONS;

  return options.reduce<ToastProduct['options']>((result, option) => {
    if (option.type === 'splitter') return result;

    if (option.details?.length) {
      const selected = option.details.filter((d) => d.is_selected);
      if (selected.length > 0) {
        result.push({
          name: option.name,
          value: selected.map((d) => d.name).join(', '),
        });
      }
    } else if (option.value) {
      const hideValue = ['image', 'file', 'map'].includes(option.type);
      result.push({ name: option.name, value: option.value, hideValue });
    }

    return result;
  }, []);
}

export function AddProductToast() {
  const { t, isRTL } = useTranslation();
  const { format } = useMoney();

  const [product, setProduct] = useState<ToastProduct | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [progressPercent, setProgressPercent] = useState(100);
  const [isPaused, setIsPaused] = useState(false);

  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const remainingTimeRef = useRef(TOAST_DURATION);

  const clearTimers = useCallback(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  }, []);

  const close = useCallback(() => {
    clearTimers();
    setIsVisible(false);
    setTimeout(() => setProduct(null), 250);
  }, [clearTimers]);

  const startAutoHideTimer = useCallback(() => {
    clearTimers();
    setIsPaused(false);
    remainingTimeRef.current = TOAST_DURATION;
    setProgressPercent(100);

    progressIntervalRef.current = setInterval(() => {
      if (isPaused) return;
      remainingTimeRef.current = Math.max(0, remainingTimeRef.current - UPDATE_INTERVAL);
      setProgressPercent((remainingTimeRef.current / TOAST_DURATION) * 100);
      if (remainingTimeRef.current <= 0) {
        close();
      }
    }, UPDATE_INTERVAL);
  }, [isPaused, clearTimers, close]);

  const handleProductAdded = useCallback(
    async (cartItemId: string | number | undefined, productId: string) => {
      try {
        const salla = window.salla as {
          cart?: {
            api?: {
              details?: (id?: null, include?: string[]) => Promise<CartDetailsResponse>;
            };
          };
        };

        const cartResponse = await salla?.cart?.api?.details?.(null, ['options']);
        const cartItem = cartItemId
          ? cartResponse?.data?.cart?.items?.find((item) => String(item.id) === String(cartItemId))
          : cartResponse?.data?.cart?.items
              ?.filter((item) => String(item.product_id) === productId)
              .at(-1);
        if (!cartItem) return;

        setProduct({
          id: cartItem.product_id,
          name: cartItem.product_name,
          image: cartItem.product_image,
          price: cartItem.total,
          originalPrice: cartItem.original_price
            ? typeof cartItem.original_price === 'number'
              ? cartItem.original_price * cartItem.quantity
              : cartItem.original_price
            : undefined,
          hasDiscount: cartItem.has_discount,
          isOnSale: cartItem.is_on_sale,
          quantity: cartItem.quantity,
          url: cartItem.url,
          options: extractOptions(cartItem.options),
        });
        setIsVisible(true);
        startAutoHideTimer();
      } catch {
        // Non-blocking toast lookup error; cart badge still updates via SDK.
      }
    },
    [startAutoHideTimer]
  );

  const handlerRef = useRef(handleProductAdded);
  useEffect(() => {
    handlerRef.current = handleProductAdded;
  }, [handleProductAdded]);

  useEffect(() => {
    type EventBus = {
      on?: (name: string, cb: (...args: unknown[]) => void) => void;
      off?: (name: string, cb: (...args: unknown[]) => void) => void;
    };
    let boundTo: EventBus | undefined;
    let cancelled = false;

    const onItemAdded = (...args: unknown[]) => {
      const [response, addedId] = args as [AddItemResponse | undefined, unknown];
      if (addedId == null) return;
      const productId = String(addedId);
      const entry = response?.data?.events?.['twilight::api']?.events?.['Product Added']
        ?.filter((item) => String(item.id) === productId)
        .at(-1);
      const line = response?.data?.cart?.items
        ?.filter((item) => String(item.product_id) === productId)
        .at(-1);
      void handlerRef.current(entry?.cart_item_id ?? line?.id, productId);
    };

    const bus = (): EventBus | undefined => (window.salla as { event?: EventBus })?.event;

    const bind = () => {
      if (boundTo || cancelled) return;
      const event = bus();
      if (!event?.on) return;
      boundTo = event;
      boundTo.on?.('cart::item.added', onItemAdded);
    };

    bind();
    document.addEventListener('theme::ready', bind);
    void (window.salla as { onReady?: () => Promise<unknown> })?.onReady?.().then(bind);

    return () => {
      cancelled = true;
      document.removeEventListener('theme::ready', bind);
      boundTo?.off?.('cart::item.added', onItemAdded);
      clearTimers();
    };
  }, [clearTimers]);

  useEffect(() => {
    if (isPaused && progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    } else if (!isPaused && isVisible && !progressIntervalRef.current) {
      progressIntervalRef.current = setInterval(() => {
        remainingTimeRef.current = Math.max(0, remainingTimeRef.current - UPDATE_INTERVAL);
        setProgressPercent((remainingTimeRef.current / TOAST_DURATION) * 100);
        if (remainingTimeRef.current <= 0) {
          close();
        }
      }, UPDATE_INTERVAL);
    }
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
    };
  }, [isPaused, isVisible, close]);

  const handleCheckout = useCallback(() => {
    window.salla?.cart?.submit?.();
    close();
  }, [close]);

  const status = (
    <div className="sr-only" role="status">
      {isVisible && product
        ? `${t('pages.cart.item_added', 'Added to your shopping bag')}: ${product.name}`
        : null}
    </div>
  );

  if (!isVisible || !product) {
    return status;
  }

  const visibleOptions = product.options.slice(0, 3);
  const cartUrl =
    (window.salla as { url?: { get?: (key: string) => string | undefined } })?.url?.get?.('cart') ||
    '/cart';

  const formatMoney = (value: number | Money): React.ReactNode =>
    typeof value === 'object' && value.formatted
      ? value.formatted
      : format(typeof value === 'object' ? value.amount : value);

  const priceDisplay = formatMoney(product.price);
  const originalPriceDisplay = product.originalPrice ? formatMoney(product.originalPrice) : null;

  return (
    <>
      {status}
      <div
        className={`s-add-product-toast ${isVisible ? 's-add-product-toast--visible' : ''}`}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        <div className="s-add-product-toast__progress">
          <div
            className="s-add-product-toast__progress-bar"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="s-add-product-toast__header">
          <div className="s-add-product-toast__header-content">
            <CheckCircleIcon className="s-add-product-toast__icon" aria-hidden="true" />
            <span className="s-add-product-toast__title">
              {t('pages.cart.item_added', 'Added to your shopping bag')}
            </span>
          </div>
          <button
            type="button"
            className="s-add-product-toast__close"
            aria-label={t('common.elements.close', 'Close')}
            onClick={close}
          >
            <CloseIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="s-add-product-toast__divider" />

        <div className="s-add-product-toast__body">
          <Link to={product.url} className="s-add-product-toast__image" onClick={close}>
            <img src={product.image} alt={product.name} width={72} height={72} loading="lazy" />
          </Link>
          <div className="s-add-product-toast__details">
            <Link to={product.url} className="s-add-product-toast__name" onClick={close}>
              {product.name}
            </Link>
            {visibleOptions.length > 0 && (
              <div className="s-add-product-toast__options">
                {visibleOptions.map((opt, idx) => (
                  <span key={idx}>{opt.hideValue ? opt.name : `${opt.name}: ${opt.value}`}</span>
                ))}
              </div>
            )}
          </div>
          <div className="s-add-product-toast__price">
            {(product.hasDiscount || product.isOnSale) && originalPriceDisplay ? (
              <>
                <div className="s-add-product-toast__price-sale">{priceDisplay}</div>
                <div className="s-add-product-toast__price-original">{originalPriceDisplay}</div>
              </>
            ) : (
              <div>{priceDisplay}</div>
            )}
          </div>
        </div>

        <div className="s-add-product-toast__actions">
          <button
            type="button"
            className="s-add-product-toast__button s-add-product-toast__button--primary"
            onClick={handleCheckout}
          >
            <span>{t('pages.cart.complete_order', 'Proceed to Checkout')}</span>
          </button>
          <Link
            to={cartUrl}
            className="s-add-product-toast__button s-add-product-toast__button--outline"
            onClick={close}
          >
            <span>{t('pages.cart.view_cart', 'View Bag')}</span>
          </Link>
        </div>
      </div>
    </>
  );
}
