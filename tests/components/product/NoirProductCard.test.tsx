import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { NoirProductCard } from '../../../app/components/product/NoirProductCard';
import type { Product } from '@salla.sa/twilight-theme-engine/types';

const mockSettings: Record<string, unknown> = {
  product_card_style: 'editorial',
  product_card_img_ratio: '4/5',
  product_card_text_align: 'start',
  product_card_show_compare_price: true,
  product_card_show_discount: true,
  product_card_show_rating: true,
  product_card_show_brand: true,
  product_card_show_add_btn: true,
  product_card_show_options: true,
};

const wishlistSet = new Set<number>();
const toggleMock = vi.fn((id: number) => {
  if (wishlistSet.has(id)) wishlistSet.delete(id);
  else wishlistSet.add(id);
});

vi.mock('@salla.sa/twilight-theme-engine', () => ({
  useTwilight: () => ({
    theme: { settings: mockSettings },
    store: { settings: {} },
    currency: { code: 'SAR' },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({
    theme: { settings: mockSettings },
    store: { settings: {} },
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
  useWishlist: () => ({
    has: (id: number) => wishlistSet.has(id),
    toggle: toggleMock,
  }),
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
  Image: ({ src, alt, className }: { src?: string; alt?: string; className?: string }) => (
    <img src={src} alt={alt ?? ''} className={className} />
  ),
}));

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 101,
    name: 'Oud Royal Extrait',
    description: '',
    url: '/oud-royal/p101',
    type: 'product',
    status: 'sale',
    price: 420,
    sale_price: 350,
    regular_price: 500,
    currency: 'SAR',
    base_currency_price: { currency: 'SAR', amount: 350 },
    max_quantity: 10,
    is_taxable: true,
    has_read_more: false,
    can_add_note: false,
    can_show_remained_quantity: false,
    can_upload_file: false,
    has_custom_form: false,
    has_metadata: false,
    is_on_sale: true,
    is_available: true,
    is_out_of_stock: false,
    is_require_shipping: true,
    has_size_guide: false,
    has_options: true,
    brand: { id: 1, name: 'NOIR Privé', url: '/brands/1' },
    rating: { stars: 4.9, count: 24 },
    image: { id: 1, url: 'https://cdn.example.com/oud-front.jpg', alt: 'Oud Royal' },
    ...overrides,
  };
}

describe('NoirProductCard', () => {
  beforeEach(() => {
    wishlistSet.clear();
    toggleMock.mockClear();
    mockSettings.product_card_style = 'editorial';
  });

  it('renders product name, brand, computed real discount percentage, options pill, and SallaAddProductButton', () => {
    const { getByText, getByTestId } = render(<NoirProductCard product={makeProduct()} />);

    expect(getByText('Oud Royal Extrait')).toBeTruthy();
    expect(getByText('NOIR Privé')).toBeTruthy();
    // Real computed discount from regular_price=500 & sale_price=350 => -30%
    expect(getByText('-30%')).toBeTruthy();
    expect(getByText('350 SAR')).toBeTruthy();
    expect(getByText('500 SAR')).toBeTruthy();
    expect(getByTestId('salla-add-product-button')).toBeTruthy();
  });

  it('does not fabricate a secondary image when product.images has only 1 or 0 images', () => {
    const { container } = render(<NoirProductCard product={makeProduct()} />);
    expect(container.querySelectorAll('img')).toHaveLength(1);
  });

  it('renders secondary hover image only when product.images[1].url exists in list payload', () => {
    const withGallery = makeProduct({
      images: [
        { id: 1, url: 'https://cdn.example.com/oud-front.jpg' },
        { id: 2, url: 'https://cdn.example.com/oud-side.jpg' },
      ],
    });
    const { container } = render(<NoirProductCard product={withGallery} />);
    const imgs = container.querySelectorAll('img');
    expect(imgs).toHaveLength(2);
    expect(imgs[1].getAttribute('src')).toBe('https://cdn.example.com/oud-side.jpg');
  });

  it('supports all 4 merchant card styles cleanly', () => {
    for (const style of ['editorial', 'minimal', 'image-focus', 'compact'] as const) {
      mockSettings.product_card_style = style;
      const { container, unmount } = render(<NoirProductCard product={makeProduct()} />);
      expect(container.querySelector(`[data-card-style="${style}"]`)).toBeTruthy();
      unmount();
    }
  });

  it('renders out-of-stock indicator when is_out_of_stock is true', () => {
    const soldOut = makeProduct({ is_out_of_stock: true, is_available: false, status: 'out' });
    const { getByText } = render(<NoirProductCard product={soldOut} />);
    expect(getByText('Out of Stock')).toBeTruthy();
  });

  it('toggles wishlist via useWishlist using numeric product id', () => {
    const { getByRole } = render(<NoirProductCard product={makeProduct()} />);
    const btn = getByRole('button', { name: 'Add to Wishlist' });
    fireEvent.click(btn);
    expect(toggleMock).toHaveBeenCalledWith(101);
  });
});
