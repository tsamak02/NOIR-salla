import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NoirHero } from '../../../app/components/home/NoirHero';
import { NoirFlashDiscounts } from '../../../app/components/home/NoirFlashDiscounts';
import { NoirBestSellers } from '../../../app/components/home/NoirBestSellers';
import { NoirYoutube } from '../../../app/components/home/NoirYoutube';
import { NoirBlogSection } from '../../../app/components/home/NoirBlogSection';

let mockStoreBlogEnabled = true;
let mockProductsResult = { items: [] as unknown[] };
let mockArticlesResult = { data: [] as unknown[] };

vi.mock('@salla.sa/twilight-theme-engine', () => ({
  useTwilight: () => ({
    theme: { settings: {} },
    store: { settings: { blog: { is_enabled: mockStoreBlogEnabled } } },
    currency: { code: 'SAR' },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({
    theme: { settings: {} },
    store: { settings: { blog: { is_enabled: mockStoreBlogEnabled } } },
    currency: { code: 'SAR' },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  useNumber: () => ({ format: (n: unknown) => String(n) }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({ has: () => false, toggle: vi.fn() }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useMoney', () => ({
  useMoney: () => ({ format: (val: unknown) => `${val} SAR` }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, ...rest }: { to?: string; children?: unknown }) => (
    <a href={to} {...(rest as object)}>
      {children as never}
    </a>
  ),
  Image: ({ src, mobileSrc, alt }: { src?: string; mobileSrc?: string; alt?: string }) => (
    <img src={src} data-mobile-src={mobileSrc} alt={alt ?? ''} />
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      list: (params: Record<string, unknown>) => ({
        queryKey: ['products', params],
        queryFn: () => Promise.resolve(mockProductsResult),
      }),
    },
  },
}));

vi.mock('@salla.sa/twilight-theme-engine/api/blog', () => ({
  blog: {
    queries: {
      articles: () => ({
        queryKey: ['blog-articles'],
        queryFn: () => Promise.resolve(mockArticlesResult),
      }),
      article: (id: string) => ({
        queryKey: ['blog-article', id],
        queryFn: () => Promise.resolve(null),
      }),
    },
  },
}));

function wrap(ui: React.ReactElement) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      {ui}
    </QueryClientProvider>
  );
}

describe('NOIR Homepage Components', () => {
  beforeEach(() => {
    mockStoreBlogEnabled = true;
    mockProductsResult = { items: [] };
    mockArticlesResult = { data: [] };
  });

  it('NoirHero renders desktop + mobile images and primary/secondary CTAs, shows default copy on a fresh install, and hides when switched off', () => {
    // Fresh install: nothing configured yet -> NOIR default copy on the charcoal surface (no image).
    const pristine = render(<NoirHero data={{} as never} />);
    expect(pristine.container.querySelector('section[data-component="noir-hero"]')).not.toBeNull();
    expect(pristine.container.querySelector('h2')?.textContent?.trim().length).toBeGreaterThan(0);
    expect(pristine.container.querySelector('img')).toBeNull();
    pristine.unmount();

    // Merchant explicitly hides the section.
    const hidden = render(<NoirHero data={{ is_visible: false } as never} />);
    expect(hidden.container.firstChild).toBeNull();
    hidden.unmount();

    const { getByText, container } = render(
      <NoirHero
        data={{
          image: 'https://cdn.example.com/hero-d.jpg',
          mobile_image: 'https://cdn.example.com/hero-m.jpg',
          title: 'Santal Nocturne',
          description: 'Pure Aged Woods & Amber',
          primary_btn_text: 'Explore',
          primary_btn_url: '/santal',
        } as never}
      />
    );
    expect(getByText('Santal Nocturne')).toBeTruthy();
    expect(getByText('Pure Aged Woods & Amber')).toBeTruthy();
    expect(getByText('Explore').getAttribute('href')).toBe('/santal');
    expect(container.querySelector('img')?.getAttribute('src')).toBe(
      'https://cdn.example.com/hero-d.jpg'
    );
    expect(container.querySelector('img')?.getAttribute('data-mobile-src')).toBe(
      'https://cdn.example.com/hero-m.jpg'
    );
  });

  it('NoirFlashDiscounts shows SallaCountDown ONLY when an actual future discount_ends date exists', async () => {
    const futureDate = new Date(Date.now() + 86400_000).toISOString();
    mockProductsResult = {
      items: [
        {
          id: 7,
          name: 'Amber Night',
          url: '/amber/p7',
          price: 200,
          sale_price: 200,
          regular_price: 300,
          currency: 'SAR',
          is_on_sale: true,
          is_available: true,
          is_out_of_stock: false,
          discount_ends: futureDate,
          image: { url: 'https://cdn.example.com/a.jpg' },
        },
      ],
    };

    const first = wrap(<NoirFlashDiscounts data={{ title: 'Flash' } as never} />);
    await waitFor(() => expect(first.getByTestId('salla-countdown')).toBeTruthy());
    cleanup();

    // Without discount_ends, never show a fake countdown
    mockProductsResult = {
      items: [
        {
          id: 8,
          name: 'Musk Pure',
          url: '/musk/p8',
          price: 200,
          sale_price: 200,
          regular_price: 300,
          currency: 'SAR',
          is_on_sale: true,
          is_available: true,
          is_out_of_stock: false,
          image: { url: 'https://cdn.example.com/m.jpg' },
        },
      ],
    };
    const withoutDate = wrap(<NoirFlashDiscounts data={{ title: 'Flash' } as never} />);
    await waitFor(() => expect(withoutDate.getByText('Musk Pure')).toBeTruthy());
    expect(withoutDate.queryByTestId('salla-countdown')).toBeNull();
  });

  it('NoirBestSellers does not mislabel manually picked products as Best Sellers when no title is set', async () => {
    mockProductsResult = {
      items: [
        {
          id: 9,
          name: 'Oud Incense',
          url: '/oud/p9',
          price: 150,
          sale_price: null,
          regular_price: 150,
          currency: 'SAR',
          is_on_sale: false,
          is_available: true,
          is_out_of_stock: false,
          image: { url: 'https://cdn.example.com/o.jpg' },
        },
      ],
    };

    const { getByRole } = wrap(<NoirBestSellers data={{ source: 'selected', products: [9] } as never} />);
    await waitFor(() =>
      expect(getByRole('heading', { name: 'Curated Selection' })).toBeTruthy()
    );
  });

  it('NoirYoutube renders thumbnail facade initially and loads embed iframe only on user click', () => {
    const { container, getByRole } = render(
      <NoirYoutube data={{ url: 'https://youtu.be/dQw4w9WgXcQ', title: 'Maison Film' } as never} />
    );
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('img')?.getAttribute('src')).toContain('dQw4w9WgXcQ');

    fireEvent.click(getByRole('button', { name: 'Maison Film' }));
    const iframe = container.querySelector('iframe');
    expect(iframe).toBeTruthy();
    expect(iframe?.getAttribute('src')).toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ');
  });

  it('NoirBlogSection hides completely when blog is disabled or empty', async () => {
    mockStoreBlogEnabled = false;
    const disabled = wrap(<NoirBlogSection data={{} as never} />);
    expect(disabled.container.firstChild).toBeNull();

    mockStoreBlogEnabled = true;
    mockArticlesResult = { data: [] };
    const empty = wrap(<NoirBlogSection data={{} as never} />);
    await waitFor(() => expect(empty.container.querySelector('[data-component="noir-blog"]')).toBeNull());
  });
});
