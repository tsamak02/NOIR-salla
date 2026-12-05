import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { ProductDetails } from '../../../app/components/product/ProductDetails';
import type { Product } from '@salla.sa/twilight-theme-engine/types';

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: () => null,
}));
vi.mock('@salla.sa/twilight-theme-engine/types/hooks', () => ({
  HookName: { PRODUCT_DESCRIPTION_START: 'p:start', PRODUCT_DESCRIPTION: 'p:desc' },
}));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));
vi.mock('@salla.sa/twilight-theme-engine/api/client', () => ({
  getActiveCurrency: (c?: string) => c ?? 'SAR',
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({ has: () => false }),
}));
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: { product_show_fragrance_specs: true } } }),
}));
vi.mock('@salla.sa/twilight-theme-engine/utils', () => ({
  stripUnsafeHtml: (html: string) => html.replace(/<script[\s\S]*?<\/script>/gi, ''),
}));
vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  CurrencySymbol: ({ currency }: { currency?: string }) => <span>{currency}</span>,
  Link: ({ to, children, ...rest }: { to?: string; children?: unknown }) => (
    <a href={to} {...(rest as object)}>
      {children as never}
    </a>
  ),
  Image: ({ src, alt }: { src?: string; alt?: string }) => <img src={src} alt={alt ?? ''} />,
}));
vi.mock('@salla.sa/twilight-components-react/social-share', () => ({
  SallaSocialShare: () => <div data-testid="social-share" />,
}));
vi.mock('@salla.sa/twilight-components-react/installment', () => ({
  SallaInstallment: () => <div data-testid="installment" />,
}));
vi.mock('@salla.sa/twilight-components-react/metadata', () => ({
  SallaMetadata: () => <div data-testid="salla-metadata" />,
}));

const baseProduct: Product = {
  id: 500,
  name: 'Noir De Santal 100ml',
  subtitle: 'Extrait de Parfum',
  description: '<p>Top: Bergamot</p><script>alert(1)</script>',
  url: '/noir-de-santal/p500',
  type: 'product',
  status: 'sale',
  price: 600,
  sale_price: 480,
  regular_price: 600,
  currency: 'SAR',
  base_currency_price: { currency: 'SAR', amount: 480 },
  max_quantity: 5,
  quantity: -1,
  can_show_remained_quantity: true,
  is_taxable: true,
  has_read_more: false,
  can_add_note: false,
  can_upload_file: false,
  has_custom_form: false,
  has_metadata: true,
  is_on_sale: true,
  is_available: true,
  is_out_of_stock: false,
  is_require_shipping: true,
  has_size_guide: false,
  sku: 'NR-500',
  brand: { id: 1, name: 'Maison NOIR', url: '/brands/1' },
  category: { id: 2, name: 'Unisex Perfumes', url: '/categories/2' },
  image: { url: 'https://cdn.example.com/santal.jpg' },
};

describe('ProductDetails', () => {
  it('displays brand, category, SKU, computed discount, SallaMetadata, and guards unlimited stock (-1)', () => {
    const { getByText, queryByText, getByTestId, container } = render(
      <ProductDetails product={baseProduct} />
    );

    expect(getByText('Noir De Santal 100ml')).toBeTruthy();
    expect(getByText('Maison NOIR')).toBeTruthy();
    expect(getByText('Unisex Perfumes')).toBeTruthy();
    expect(getByText('NR-500')).toBeTruthy();
    expect(getByText('-20%')).toBeTruthy();
    expect(getByTestId('salla-metadata')).toBeTruthy();
    // Unlimited stock (`quantity === -1`) must NOT show "-1 remaining"
    expect(queryByText(/-1/)).toBeNull();
    // Unsafe script tag stripped
    expect(container.querySelector('script')).toBeNull();
  });

  it('hides fragrance SallaMetadata section when product.has_metadata is false', () => {
    const { queryByTestId } = render(
      <ProductDetails product={{ ...baseProduct, has_metadata: false }} />
    );
    expect(queryByTestId('salla-metadata')).toBeNull();
  });
});
