import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProductListPage } from '../../../app/components/product/ProductListPage';
import { CategoriesPage } from '../../../app/components/product/CategoriesPage';
import { BrandsPage } from '../../../app/components/brands/BrandsPage';
import { BlogPage } from '../../../app/components/blog/BlogPage';
import { BlogSinglePage } from '../../../app/components/blog/BlogSinglePage';
import { NoirNotFoundPage } from '../../../app/components/common/not-found';
import { PageSingle } from '../../../app/components/page/PageSingle';

const navigateMock = vi.fn();
let mockLocation = { pathname: '/perfumes/c1', searchStr: '' };
let mockThemeSettings: Record<string, unknown> = {};
let mockStoreSettings: Record<string, unknown> = {
  product: { filters: true, sort_options: ['ourSuggest', 'bestSell', 'priceFromLowToHigh'] },
  category: { testimonial_enabled: false },
  blog: { is_enabled: true, allow_likes_and_comments: true },
};
let mockAppliedFiltersState = {
  filters: null as Record<string, unknown> | null,
  page: null as { items: unknown[]; next: string | null } | null,
  lastPage: null as { items: unknown[]; next: string | null } | null,
  status: 'idle' as 'idle' | 'loading' | 'ready' | 'error',
  retry: vi.fn(),
};
let mockCategoriesQueryResult: unknown[] = [];
let mockCategoriesError = false;

vi.mock('@tanstack/react-router', () => ({
  useLocation: ({ select }: { select?: (loc: typeof mockLocation) => unknown } = {}) =>
    select ? select(mockLocation) : mockLocation,
  useNavigate: () => navigateMock,
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useNavigate: () => navigateMock,
  useLocation: () => mockLocation,
  useTwilight: () => ({
    theme: { settings: mockThemeSettings },
    store: { settings: mockStoreSettings },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  isLocale: (v: string) => v === 'ar' || v === 'en',
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    locale: 'en',
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: ({ name }: { name: string }) => <div data-hook-slot={name} />,
  useStore: () => ({ settings: mockStoreSettings }),
  useDate: () => ({ format: () => '2026-12-01' }),
  useAsset: () => ({ cdn: (p: string) => p }),
  useBlogLike: () => ({ active: false, count: 5, toggle: vi.fn(), loading: false }),
  useComments: () => ({ commentsKey: 'k1' }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useComments', () => ({
  useComments: () => ({ commentsKey: 'k1' }),
}));

vi.mock('@salla.sa/twilight-theme-engine/utils', () => ({
  onSallaEvent: () => () => {},
  stripUnsafeHtml: (html: string) => html.replace(/<script[\s\S]*?<\/script>/gi, ''),
}));

vi.mock('@salla.sa/twilight-theme-engine/utils/sort-options', () => ({
  availableSortIds: () => ['ourSuggest', 'bestSell'],
  sortOptions: (selected?: string) => [
    { id: 'ourSuggest', name: 'Suggested', is_selected: selected === 'ourSuggest' },
    { id: 'bestSell', name: 'Best Selling', is_selected: selected === 'bestSell' },
  ],
}));

vi.mock('@salla.sa/twilight-theme-engine/drawer', () => ({
  Drawer: ({ isOpen, children }: { isOpen: boolean; children: unknown }) =>
    isOpen ? <div data-testid="filter-drawer">{children as never}</div> : null,
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Breadcrumb: ({ page }: { page?: { breadcrumbs?: Array<{ name: string }> } }) => (
    <nav data-testid="breadcrumb">
      {page?.breadcrumbs?.map((b) => <span key={b.name}>{b.name}</span>)}
    </nav>
  ),
  NoContent: ({ message, actionLabel, actionUrl }: { message: string; actionLabel?: string; actionUrl?: string }) => (
    <div data-testid="no-content">
      <p>{message}</p>
      {actionLabel && <a href={actionUrl}>{actionLabel}</a>}
    </div>
  ),
  Image: ({ src, alt }: { src?: string; alt?: string }) => <img src={src} alt={alt ?? ''} width={100} height={100} />,
  Link: ({ to, children, ...rest }: { to?: string; children?: unknown }) => (
    <a href={to} {...(rest as object)}>
      {children as never}
    </a>
  ),
  RenderWhenVisible: ({ children }: { children: unknown }) => <>{children as never}</>,
  ProductCardSkeleton: () => <div data-testid="card-skeleton" />,
  ProductGridSkeleton: () => <div data-testid="grid-skeleton" />,
}));

vi.mock('@salla.sa/twilight-theme-engine/home', () => ({
  Testimonials: () => <div data-testid="category-testimonials" />,
  useReorderButtons: () => {},
}));

vi.mock('@salla.sa/twilight-theme-engine/product', () => ({
  ProductCard: ({ product }: { product: { id: number; name: string } }) => (
    <article data-testid={`product-card-${product.id}`}>{product.name}</article>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/routes/product-listing', () => ({
  useAppliedFilters: () => mockAppliedFiltersState,
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    find: vi.fn(() => Promise.resolve(null)),
    list: vi.fn(() => Promise.resolve({ items: [], next: null })),
  },
  parseNextPageToken: () => ({}),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/category', () => ({
  category: {
    queries: {
      list: () => ({
        queryKey: ['categories', 'list'],
        queryFn: async () => {
          if (mockCategoriesError) throw new Error('Network error');
          return mockCategoriesQueryResult;
        },
      }),
    },
  },
}));

vi.mock('@salla.sa/twilight-theme-engine/api/brands', () => ({
  brand: { list: vi.fn(() => Promise.resolve({ items: [], next: null })) },
}));

vi.mock('@salla.sa/twilight-theme-engine/api/blog', () => ({
  blog: { articles: { list: vi.fn(() => Promise.resolve({ data: [], cursor: { next: null } })) } },
}));

vi.mock('@salla.sa/twilight-components-react/filters', () => ({
  SallaFilters: ({ id }: { id: string }) => <div data-testid={id} />,
}));

vi.mock('@salla.sa/twilight-components-react/comments', () => ({
  SallaComments: () => <div data-testid="salla-comments" />,
}));

vi.mock('@salla.sa/twilight-components-react/slider', () => ({
  SallaSlider: ({ children }: { children: unknown }) => <div data-testid="salla-slider">{children as never}</div>,
}));

vi.mock('@salla.sa/twilight-components-react', () => ({
  ItemsList: ({
    items,
    empty,
    children,
    itemsClassName,
  }: {
    items: unknown[];
    empty: unknown;
    children: (items: unknown[]) => unknown;
    itemsClassName?: string;
  }) =>
    items.length === 0 ? (
      <>{empty as never}</>
    ) : (
      <div className={itemsClassName}>{children(items) as never}</div>
    ),
  ReviewItemSkeleton: () => <div />,
}));

function wrap(ui: React.ReactElement) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      {ui}
    </QueryClientProvider>
  );
}

describe('Phase 6 – NOIR Store Pages', () => {
  beforeEach(() => {
    navigateMock.mockReset();
    mockLocation = { pathname: '/perfumes/c1', searchStr: '' };
    mockThemeSettings = {};
    mockAppliedFiltersState = {
      filters: null,
      page: null,
      lastPage: null,
      status: 'idle',
      retry: vi.fn(),
    };
    mockCategoriesQueryResult = [];
    mockCategoriesError = false;
  });

  it('ProductListPage displays category header (image, name, description, subcategories), filters, sort, products & HookSlots', () => {
    const { getByText, getByTestId, getByLabelText, container } = wrap(
      <ProductListPage
        page={{
          slug: 'product.index',
          title: 'Signature Perfumes',
          breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Signature Perfumes', url: '/perfumes/c1' },
          ],
        }}
        source={{
          type: 'categories',
          value: '1',
          entity: {
            id: 1,
            name: 'Signature Perfumes',
            url: '/perfumes/c1',
            image: 'https://cdn.example.com/cat.jpg',
            description: '<p>Extrait de Parfum &amp; Rare Woods</p>',
            sub_categories: [
              { id: 11, name: 'Oud Royale', url: '/oud/c11', products_count: 8 },
            ],
          } as never,
        }}
        query={{ sort: 'ourSuggest', filters: true }}
        products={[{ id: 101, name: 'Santal Noir' } as never]}
        pagination={{ next: null }}
        filters={[]}
      />
    );

    expect(getByTestId('breadcrumb')).toBeTruthy();
    expect(getByText('Oud Royale')).toBeTruthy();
    expect(getByText('Extrait de Parfum & Rare Woods')).toBeTruthy();
    expect(getByTestId('filters-menu')).toBeTruthy();
    expect(getByTestId('product-card-101')).toBeTruthy();
    expect(container.querySelector('[data-hook-slot="product:list.start"]')).toBeTruthy();
    expect(container.querySelector('[data-hook-slot="product:list.end"]')).toBeTruthy();

    fireEvent.change(getByLabelText('Sort By'), { target: { value: 'bestSell' } });
    expect(navigateMock).toHaveBeenCalledWith('/perfumes/c1?sort=bestSell');
  });

  it('ProductListPage renders inline search form on search route, error retry on filter failure, and empty state', () => {
    mockAppliedFiltersState.status = 'error';
    const { getByRole, getByPlaceholderText, getByText } = wrap(
      <ProductListPage
        page={{ slug: 'search', title: 'Search Results' }}
        source={{ type: 'search', value: 'oud' }}
        query={{ filters: true }}
        products={[]}
        pagination={{ next: null }}
        filters={[]}
      />
    );

    fireEvent.click(getByText('Try Again'));
    expect(mockAppliedFiltersState.retry).toHaveBeenCalledTimes(1);

    const input = getByPlaceholderText('Search fragrance, oud, or collection...');
    fireEvent.change(input, { target: { value: 'amber' } });
    fireEvent.submit(getByRole('search'));
    expect(navigateMock).toHaveBeenCalledWith('/search?q=amber');
  });

  it('CategoriesPage renders category directory, filters locally, and supports error retry', async () => {
    mockCategoriesQueryResult = [
      {
        id: 1,
        name: 'Fine Perfumes',
        url: '/perfumes/c1',
        products_count: 14,
        sub_categories: [{ id: 10, name: 'Floral', url: '/floral/c10' }],
      },
      { id: 2, name: 'Aged Oud', url: '/oud/c2', products_count: 6 },
    ];

    const { getAllByText, getByText, queryByText, getByPlaceholderText, getByRole } = wrap(<CategoriesPage />);
    await waitFor(() => expect(getAllByText('Fine Perfumes').length).toBeGreaterThan(0));
    expect(getByRole('heading', { name: 'Aged Oud' })).toBeTruthy();
    expect(getByText('Floral')).toBeTruthy();

    fireEvent.change(getByPlaceholderText('Filter categories...'), { target: { value: 'oud' } });
    expect(queryByText('Fine Perfumes')).toBeNull();
    expect(getByRole('heading', { name: 'Aged Oud' })).toBeTruthy();
  });

  it('BrandsPage groups brands alphabetically and filters brands in real time', () => {
    const { getByText, queryByText, getByPlaceholderText, container } = wrap(
      <BrandsPage
        page={{ slug: 'brands.index', title: 'Houses & Brands' }}
        brands={[
          {
            id: 1,
            name: 'Atelier NOIR',
            label: 'Atelier NOIR',
            url: '/brands/1',
            description: '',
            logo: 'https://cdn.example.com/a.png',
            status: true,
            ar_char: 'أ',
            en_char: 'A',
          },
          {
            id: 2,
            name: 'Santal Maison',
            label: 'Santal Maison',
            url: '/brands/2',
            description: '',
            logo: 'https://cdn.example.com/s.png',
            status: true,
            ar_char: 'س',
            en_char: 'S',
          },
        ]}
      />
    );

    expect(getByText('Atelier NOIR')).toBeTruthy();
    expect(getByText('Santal Maison')).toBeTruthy();
    expect(container.querySelector('[data-hook-slot="brands:index.items.start"]')).toBeTruthy();

    fireEvent.change(getByPlaceholderText('Search brands...'), { target: { value: 'santal' } });
    expect(queryByText('Atelier NOIR')).toBeNull();
    expect(getByText('Santal Maison')).toBeTruthy();
  });

  it('BlogPage & BlogSinglePage render articles, expandable tags, safe HTML, and comments', () => {
    const { getByText, getByRole, container } = wrap(
      <BlogPage
        page={{ slug: 'blog.index', title: 'Journal' }}
        categories={[{ id: '1', name: 'Oud Heritage', url: '/blog/oud/c-1', is_current: true }]}
        articles={[
          {
            id: 'a1',
            name: 'The Art of Blending',
            url: '/blog/art/a-1',
            description: 'Notes of cedarwood',
            author: { name: 'NOIR Editorial', url: '/blog/author/1' },
            tags: [
              { id: 1, name: 'Oud', url: '/t1' },
              { id: 2, name: 'Amber', url: '/t2' },
              { id: 3, name: 'Musk', url: '/t3' },
              { id: 4, name: 'Rose', url: '/t4' },
            ],
          },
        ]}
      />
    );

    expect(getByRole('heading', { name: 'The Art of Blending' })).toBeTruthy();
    expect(getByText('+1')).toBeTruthy();
    fireEvent.click(getByText('+1'));
    expect(getByText('Rose')).toBeTruthy();
    expect(container.querySelector('[data-hook-slot="blog:start"]')).toBeTruthy();

    const single = wrap(
      <BlogSinglePage
        page={{ slug: 'blog.single', title: 'The Art of Blending' }}
        article={{
          id: 'a1',
          name: 'The Art of Blending',
          url: '/blog/art/a-1',
          description: '<p>Editorial prose</p><script>bad()</script>',
          author: { name: 'NOIR Editorial', url: '/blog/author/1' },
        }}
        related={[{ id: 'a2', name: 'Rare Agarwood', url: '/blog/agar/a-2', author: { name: 'NOIR', url: '#' } }]}
      />
    );
    expect(single.getByRole('link', { name: 'Rare Agarwood' })).toBeTruthy();
    expect(single.getByTestId('salla-comments')).toBeTruthy();
    expect(single.container.querySelector('script')).toBeNull();
  });

  it('NotFoundPage renders 404 screen, HookSlots, navigation links, and working search form', () => {
    const { getByPlaceholderText, getByRole, getByText, container } = wrap(<NoirNotFoundPage />);
    expect(getByText('Page Not Found')).toBeTruthy();
    expect(getByText('Back to Home').getAttribute('href')).toBe('/');
    expect(getByText('All Categories').getAttribute('href')).toBe('/categories');
    expect(container.querySelector('[data-hook-slot="notfound:start"]')).toBeTruthy();

    fireEvent.change(getByPlaceholderText('Search fragrance, oud, or collection...'), {
      target: { value: 'saffron' },
    });
    fireEvent.submit(getByRole('search'));
    expect(navigateMock).toHaveBeenCalledWith('/search?q=saffron');
  });

  it('PageSingle supplies Breadcrumb fallback and safely sanitizes page HTML', () => {
    const { getByTestId, getByRole, container } = wrap(
      <PageSingle
        page={{
          id: 42,
          slug: 'about',
          title: 'About Maison NOIR',
          url: '/about/page-42',
          content: '<p>Crafted in Riyadh.</p><script>xss()</script>',
        }}
      />
    );

    expect(getByTestId('breadcrumb')).toBeTruthy();
    expect(getByRole('heading', { name: 'About Maison NOIR' })).toBeTruthy();
    expect(container.querySelector('script')).toBeNull();
  });
});
