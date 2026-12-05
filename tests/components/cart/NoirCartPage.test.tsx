import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Page } from '@salla.sa/twilight-theme-engine/types';
import { CartPage } from '../../../app/components/cart/CartPage';

const makeCart = () => ({
  id: 12,
  sub_total: 400,
  total: 400,
  total_discount: 0,
  tax_amount: 60,
  has_shipping: false,
  real_shipping_cost: 0,
  options_total: 0,
  items: [
    {
      id: 1,
      product_id: 2,
      product_name: 'Santal Nocturne',
      product_image: 'https://cdn.example.com/p2.jpg',
      url: '/p2',
      quantity: 1,
      price: 400,
      product_price: 400,
      total: 400,
      is_available: true,
    },
  ],
  options: [
    {
      id: 9,
      quantity: 1,
      options: [{ id: 3, name: 'Gift Note', type: 'text', required: false, details: [] }],
    },
  ],
});

let cartData = makeCart();
let cartError: Error | null = null;

vi.mock('@salla.sa/twilight-components-react/conditional-offer', () => ({
  SallaConditionalOffer: () => null,
}));
vi.mock('@salla.sa/twilight-components-react/offer', () => ({ SallaOffer: () => null }));
vi.mock('@salla.sa/twilight-components-react/cart-item-offers', () => ({
  SallaCartItemOffers: () => null,
}));
vi.mock('@salla.sa/twilight-components-react/loyalty', () => ({ SallaLoyalty: () => null }));
vi.mock('@salla.sa/twilight-components-react/gifting', () => ({ SallaGifting: () => null }));
vi.mock('@salla.sa/twilight-components-react/tiered-offer', () => ({ SallaTieredOffer: () => null }));
vi.mock('@salla.sa/twilight-components-react/button', () => ({
  SallaButton: ({ children, onClick, disabled, id }: Record<string, unknown>) => (
    <button id={id ? String(id) : undefined} disabled={Boolean(disabled)} onClick={onClick as never}>
      {children as never}
    </button>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: () => null,
  usePageConfig: () => {},
  useDocumentClass: () => {},
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useMoney', () => ({
  useMoney: () => ({ format: (amount: unknown) => `${amount} SAR` }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useCoupon', () => ({
  useCoupon: () => ({ value: undefined, error: undefined, apply: vi.fn(), remove: vi.fn() }),
}));
vi.mock('@salla.sa/twilight-theme-engine/utils', () => ({
  stripUnsafeHtml: (s: string) => s,
}));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));
vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Breadcrumb: () => null,
  NoContent: ({ message }: { message: string }) => <p data-testid="cart-empty">{message}</p>,
  Link: ({ to, children }: { to?: string; children?: unknown }) => (
    <a href={to}>{children as never}</a>
  ),
  Image: ({ src, alt }: { src?: string; alt?: string }) => <img src={src} alt={alt ?? ''} />,
}));
vi.mock('@salla.sa/twilight-theme-engine/cart', () => ({
  SeoCartWidget: () => null,
}));
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ store: { settings: { cart: { apply_coupon_enabled: true } } } }),
}));
vi.mock('@salla.sa/twilight-theme-engine/skeleton', () => ({
  CartSkeleton: () => <div data-testid="cart-skeleton" />,
}));
vi.mock('@salla.sa/twilight-theme-engine/api/loyalty', () => ({
  loyalty: { queries: { points: () => ({ queryKey: ['points'], queryFn: () => null }) } },
}));
vi.mock('@salla.sa/twilight-theme-engine/api/cart', async (importOriginal) => {
  const { cart } = await importOriginal<typeof import('@salla.sa/twilight-theme-engine/api/cart')>();
  return {
    cart: {
      ...cart,
      queries: {
        ...cart.queries,
        detail: (id: number) => ({
          queryKey: ['cart', id],
          queryFn: () => {
            if (cartError) throw cartError;
            return cartData;
          },
        }),
      },
    },
  };
});

function renderCart() {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <CartPage page={{} as Page} />
    </QueryClientProvider>
  );
}

describe('NOIR CartPage', () => {
  let originalSalla: unknown;
  let getCurrentCartId: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    cartData = makeCart();
    cartError = null;
    getCurrentCartId = vi.fn(() => Promise.resolve(12));
    originalSalla = (window as { salla?: unknown }).salla;
    (window as { salla?: unknown }).salla = {
      onReady: () => Promise.resolve(),
      cart: { api: { getCurrentCartId }, submit: vi.fn() },
      event: { on: vi.fn(), off: vi.fn() },
    };
  });

  afterEach(() => {
    (window as { salla?: unknown }).salla = originalSalla;
  });

  it('renders cart items, cart options element, summary totals, and triggers official cart.submit()', async () => {
    const { getByText, container } = renderCart();

    await waitFor(() => expect(getByText('Santal Nocturne')).toBeTruthy());
    expect(container.querySelector('.cart-options form#item-9 salla-product-options')).toBeTruthy();

    fireEvent.click(getByText('Proceed to Checkout'));
    await waitFor(() =>
      expect(
        (window as unknown as { salla: { cart: { submit: ReturnType<typeof vi.fn> } } }).salla.cart
          .submit
      ).toHaveBeenCalled()
    );
  });

  it('shows friendly error with retry when cart loading fails', async () => {
    cartError = Object.assign(new Error('500'), { response: { status: 500 } });
    const { getByText, queryByTestId } = renderCart();

    await waitFor(() =>
      expect(getByText('Unable to load your shopping bag right now.')).toBeTruthy()
    );
    expect(queryByTestId('cart-skeleton')).toBeNull();

    cartError = null;
    fireEvent.click(getByText('Try Again'));
    await waitFor(() => expect(getByText('Santal Nocturne')).toBeTruthy());
  });

  it('resets stale cart on 404 and displays empty cart state', async () => {
    const reset = vi.fn();
    (window as unknown as { salla: { cart: { reset: () => void } } }).salla.cart.reset = reset;
    cartError = Object.assign(new Error('404'), { response: { status: 404 } });

    const { getByTestId } = renderCart();
    await waitFor(() => expect(getByTestId('cart-empty')).toBeTruthy());
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('blocks checkout and shows alert when an item is no longer available', async () => {
    cartData.items[0].is_available = false;
    const { getByRole, container } = renderCart();

    await waitFor(() => expect(container.querySelector('#cart-submit')).toBeTruthy());
    expect((getByRole('button', { name: 'Proceed to Checkout' }) as HTMLButtonElement).disabled).toBe(
      true
    );
  });
});
