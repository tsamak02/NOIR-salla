import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, render, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProductPage } from '../../app/components/product/ProductPage';
import { CartPage } from '../../app/components/cart/CartPage';
import { CategoriesPage } from '../../app/components/product/CategoriesPage';
import { ProductListPage } from '../../app/components/product/ProductListPage';
import type { Page, Product } from '@salla.sa/twilight-theme-engine/types';

const navigateMock = vi.fn();
let currentCart = {
  id: 88,
  sub_total: 520,
  total: 520,
  total_discount: 0,
  tax_amount: 78,
  has_shipping: false,
  real_shipping_cost: 0,
  options_total: 0,
  items: [
    {
      id: 701,
      product_id: 901,
      product_name: 'Velvet Oud 100ml',
      product_image: 'https://cdn.example.com/oud.jpg',
      url: '/velvet-oud/p901',
      quantity: 1,
      price: 520,
      product_price: 520,
      total: 520,
      is_available: true,
    },
  ],
  options: [],
};

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({
    theme: { settings: { product_show_related: false, product_show_fragrance_specs: true } },
    store: { settings: { product: { filters: true }, rating: { show_on_product: false }, buy_now: true } },
    currency: { code: 'SAR' },
  }),
  useNavigate: () => navigateMock,
  useLocation: () => ({ pathname: '/categories', searchStr: '' }),
}));

vi.mock('@salla.sa/twilight-theme-engine', () => ({
  useTwilight: () => ({
    theme: { settings: {} },
    store: { settings: { product: { filters: true } } },
    currency: { code: 'SAR' },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k, locale: 'ar' }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: () => null,
  usePageConfig: () => {},
  useDocumentClass: () => {},
  useStore: () => ({ settings: { product: { filters: true } } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useProduct', () => ({
  useProduct: (p: Product) => ({ product: p }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useComments', () => ({
  useComments: () => ({ commentsKey: 'c1' }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({ has: () => false, toggle: vi.fn() }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useMoney', () => ({
  useMoney: () => ({ format: (val: unknown) => `${val} SAR` }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useCoupon', () => ({
  useCoupon: () => ({ value: undefined, error: undefined, apply: vi.fn(), remove: vi.fn() }),
}));
vi.mock('@salla.sa/twilight-theme-engine/api/client', () => ({
  getActiveCurrency: (c?: string) => c ?? 'SAR',
}));
vi.mock('@salla.sa/twilight-theme-engine/native-app', () => ({
  hapticImpact: () => {},
  isNativeApp: () => false,
}));
vi.mock('@salla.sa/twilight-theme-engine/utils', () => ({
  onSallaEvent: () => () => {},
  stripUnsafeHtml: (s: string) => s,
}));
vi.mock('@salla.sa/twilight-theme-engine/utils/sort-options', () => ({
  availableSortIds: () => ['ourSuggest'],
  sortOptions: () => [{ id: 'ourSuggest', name: 'Suggested', is_selected: true }],
}));
vi.mock('@salla.sa/twilight-theme-engine/drawer', () => ({ Drawer: () => null }));
vi.mock('@salla.sa/twilight-theme-engine/home', () => ({
  PageBlocks: () => null,
  Testimonials: () => null,
  useReorderButtons: () => {},
}));
vi.mock('@salla.sa/twilight-theme-engine/routes/product-listing', () => ({
  useAppliedFilters: () => ({ filters: null, page: null, lastPage: null, status: 'idle', retry: vi.fn() }),
}));
vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Breadcrumb: () => <nav data-testid="breadcrumb" />,
  CurrencySymbol: ({ currency }: { currency?: string }) => <span>{currency}</span>,
  NoContent: ({ message }: { message: string }) => <p>{message}</p>,
  RenderWhenVisible: ({ children }: { children: unknown }) => <>{children as never}</>,
  Link: ({ to, children, ...rest }: { to?: string; children?: unknown }) => (
    <a href={to} {...(rest as object)}>
      {children as never}
    </a>
  ),
  Image: ({ src, alt }: { src?: string; alt?: string }) => <img src={src} alt={alt ?? ''} width={200} height={200} />,
  ProductCardSkeleton: () => <div />,
  ProductGridSkeleton: () => <div />,
}));
vi.mock('@salla.sa/twilight-theme-engine/product', () => ({
  ProductCard: ({ product }: { product: { id: number; name: string } }) => (
    <a href={`/velvet-oud/p${product.id}`}>{product.name}</a>
  ),
}));
vi.mock('@salla.sa/twilight-theme-engine/cart', () => ({ SeoCartWidget: () => null }));
vi.mock('@salla.sa/twilight-theme-engine/skeleton', () => ({ CartSkeleton: () => <div /> }));
vi.mock('@salla.sa/twilight-theme-engine/api/category', () => ({
  category: {
    queries: {
      list: () => ({
        queryKey: ['cats'],
        queryFn: () => Promise.resolve([{ id: 1, name: 'Oud & Woods', url: '/oud/c1', products_count: 5 }]),
      }),
    },
  },
}));
vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: { list: vi.fn(() => Promise.resolve({ items: [], next: null })) },
  parseNextPageToken: () => ({}),
}));
vi.mock('@salla.sa/twilight-theme-engine/api/loyalty', () => ({
  loyalty: { queries: { points: () => ({ queryKey: ['pts'], queryFn: () => null }) } },
}));
vi.mock('@salla.sa/twilight-theme-engine/api/cart', async (importOriginal) => {
  const { cart } = await importOriginal<typeof import('@salla.sa/twilight-theme-engine/api/cart')>();
  return {
    cart: {
      ...cart,
      queries: {
        ...cart.queries,
        detail: (id: number) => ({ queryKey: ['cart', id], queryFn: () => currentCart }),
      },
    },
  };
});

vi.mock('@salla.sa/twilight-components-react', () => ({
  ItemsList: ({ items, children }: { items: unknown[]; children: (i: unknown[]) => unknown }) => (
    <div>{children(items) as never}</div>
  ),
  ReviewItemSkeleton: () => <div />,
}));
vi.mock('@salla.sa/twilight-components-react/filters', () => ({ SallaFilters: () => <div /> }));
vi.mock('@salla.sa/twilight-components-react/slider', () => ({
  SallaSlider: ({ children }: { children: unknown }) => <div>{children as never}</div>,
}));
vi.mock('@salla.sa/twilight-components-react/social-share', () => ({ SallaSocialShare: () => <div /> }));
vi.mock('@salla.sa/twilight-components-react/rating-stars', () => ({ SallaRatingStars: () => <div /> }));
vi.mock('@salla.sa/twilight-components-react/installment', () => ({ SallaInstallment: () => <div /> }));
vi.mock('@salla.sa/twilight-components-react/metadata', () => ({ SallaMetadata: () => <div /> }));
vi.mock('@salla.sa/twilight-components-react/quick-order', () => ({ SallaQuickOrder: () => <div /> }));
vi.mock('@salla.sa/twilight-components-react/offer', () => ({ SallaOffer: () => null }));
vi.mock('@salla.sa/twilight-components-react/comments', () => ({ SallaComments: () => null }));
vi.mock('@salla.sa/twilight-components-react/conditional-offer', () => ({ SallaConditionalOffer: () => null }));
vi.mock('@salla.sa/twilight-components-react/cart-item-offers', () => ({ SallaCartItemOffers: () => null }));
vi.mock('@salla.sa/twilight-components-react/loyalty', () => ({ SallaLoyalty: () => null }));
vi.mock('@salla.sa/twilight-components-react/gifting', () => ({ SallaGifting: () => null }));
vi.mock('@salla.sa/twilight-components-react/tiered-offer', () => ({ SallaTieredOffer: () => null }));
vi.mock('@salla.sa/twilight-components-react/product-options', () => ({
  SallaProductOptionsCore: () => <salla-product-options />,
}));
vi.mock('@salla.sa/twilight-components-react/quantity-input', () => ({
  SallaQuantityInput: () => <salla-quantity-input />,
}));
vi.mock('@salla.sa/twilight-components-react/add-product-button', () => ({
  SallaAddProductButton: ({ children }: { children?: unknown }) => (
    <button type="submit">{children as never}</button>
  ),
}));
vi.mock('@salla.sa/twilight-components-react/button', () => ({
  SallaButton: ({ children, onClick, id }: { children?: unknown; onClick?: () => void; id?: string }) => (
    <button id={id} onClick={onClick}>
      {children as never}
    </button>
  ),
}));
vi.mock('@salla.sa/twilight-components-react/product-size-guide', () => ({ SallaProductSizeGuide: () => null }));
vi.mock('@salla.sa/twilight-components-react/file-upload', () => ({ SallaFileUpload: () => null }));
vi.mock('@salla.sa/twilight-components-react/count-down', () => ({ SallaCountDown: () => null }));
vi.mock('@salla.sa/twilight-components-react/multiple-bundle-product', () => ({
  SallaMultipleBundleProduct: () => null,
}));

function wrap(ui: React.ReactElement) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      {ui}
    </QueryClientProvider>
  );
}

describe('Phase 8 – Storefront Customer Journey Integration', () => {
  const onSubmitSpy = vi.fn();
  const cartSubmitSpy = vi.fn();
  let originalSalla: unknown;

  beforeEach(() => {
    navigateMock.mockReset();
    onSubmitSpy.mockReset();
    cartSubmitSpy.mockReset();
    originalSalla = (window as { salla?: unknown }).salla;
    (window as { salla?: unknown }).salla = {
      onReady: () => Promise.resolve(),
      config: { set: vi.fn(), get: vi.fn() },
      form: { onSubmit: onSubmitSpy },
      cart: { api: { getCurrentCartId: () => Promise.resolve(88) }, submit: cartSubmitSpy },
      event: { on: vi.fn(), off: vi.fn() },
    };
  });

  afterEach(() => {
    cleanup();
    (window as { salla?: unknown }).salla = originalSalla;
  });

  it('completes journey: categories -> search -> product options & add-to-cart -> cart checkout', async () => {
    // 1. Categories Directory
    const cats = wrap(<CategoriesPage />);
    await waitFor(() => expect(cats.getByRole('heading', { name: 'Oud & Woods' })).toBeTruthy());
    cleanup();

    // 2. Search Listing
    const search = wrap(
      <ProductListPage
        page={{ slug: 'search', title: 'Search' }}
        source={{ type: 'search', value: 'Velvet Oud' }}
        query={{ filters: false }}
        products={[{ id: 901, name: 'Velvet Oud 100ml' } as never]}
        pagination={{ next: null }}
        filters={[]}
      />
    );
    expect(search.getByText('Velvet Oud 100ml').getAttribute('href')).toBe('/velvet-oud/p901');
    cleanup();

    // 3. Product Page -> select options -> Add to Bag
    const prod = wrap(
      <ProductPage
        page={{ slug: 'product.single', title: 'Velvet Oud 100ml' }}
        product={{
          id: 901,
          name: 'Velvet Oud 100ml',
          url: '/velvet-oud/p901',
          type: 'product',
          status: 'sale',
          price: 520,
          regular_price: 520,
          currency: 'SAR',
          base_currency_price: { currency: 'SAR', amount: 520 },
          is_available: true,
          is_out_of_stock: false,
          is_on_sale: false,
          is_require_shipping: true,
          has_options: true,
          has_metadata: true,
          options: [{ id: 1, name: 'Size', type: 'radio', required: true, details: [] }],
          image: { url: 'https://cdn.example.com/oud.jpg' },
        } as never}
      />
    );
    fireEvent.click(prod.getByRole('button', { name: 'Add to Bag' }));
    expect(onSubmitSpy).toHaveBeenCalledWith('cart.addItem', expect.anything());
    cleanup();

    // 4. Cart Page -> Proceed to Checkout via official Salla checkout
    const cart = wrap(<CartPage page={{} as Page} />);
    await waitFor(() => expect(cart.getByText('Velvet Oud 100ml')).toBeTruthy());
    fireEvent.click(cart.getByText('Proceed to Checkout'));
    await waitFor(() => expect(cartSubmitSpy).toHaveBeenCalledTimes(1));
  });
});
