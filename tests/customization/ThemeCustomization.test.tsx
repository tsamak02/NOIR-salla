import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import manifest from '../../twilight.json';
import { buildNoirThemeStyles } from '../../app/lib/themeVars';
import { Header } from '../../app/components/layout/Header';
import { Footer } from '../../app/components/layout/Footer';

const VALID_TYPES = new Set(['string', 'boolean', 'collection', 'number', 'items', 'static']);
const VALID_FORMATS: Record<string, Set<string>> = {
  boolean: new Set(['switch']),
  items: new Set(['dropdown', 'dropdown-list', 'variable-list']),
  string: new Set(['text', 'textarea', 'hidden', 'image', 'url', 'email', 'color', 'icon', 'line']),
  number: new Set(['integer', 'number', 'numeric', 'text']),
  static: new Set(['title', 'line', 'description']),
  collection: new Set(['collection']),
};

let mockSettings: Record<string, unknown> = {};

vi.mock('@tanstack/react-router', () => ({
  useRouterState: () => '/',
}));

vi.mock('@salla.sa/twilight-theme-engine', () => ({
  useTwilight: () => ({
    store: {
      name: 'Maison NOIR',
      description: 'Fine perfumery',
      logo: 'https://cdn.example.com/logo.png',
      contacts: { email: 'care@noir.sa' },
      apps: { appstore: 'https://apps.apple.com/app/noir' },
      settings: { is_multilingual: true, currencies_enabled: true },
    },
    theme: { settings: mockSettings },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k, locale: 'en' }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: ({ fallback }: { fallback?: unknown }) => <>{(fallback as never) ?? null}</>,
  useIsClient: () => true,
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({ count: 2 }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Image: ({ src, alt }: { src?: string; alt?: string }) => (
    <img src={src} alt={alt ?? ''} width={150} height={48} />
  ),
  Link: ({ to, children, ...rest }: { to?: string; children?: unknown }) => (
    <a href={to} {...(rest as object)}>
      {children as never}
    </a>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/menu', () => ({
  menu: {
    footer: () => Promise.resolve([{ id: 1, title: 'Privacy Policy', url: '/privacy/page-1' }]),
    queries: { header: () => ({ queryKey: ['menu-header'], queryFn: () => Promise.resolve([]) }) },
  },
}));

vi.mock('@salla.sa/twilight-theme-engine/api/advertisement', () => ({
  advertisementsFor: () => [],
  advertisement: { queries: { list: () => ({ queryKey: ['ads'], queryFn: () => Promise.resolve([]) }) } },
}));

vi.mock('@salla.sa/twilight-theme-engine/utils', () => ({
  stripUnsafeHtml: (s: string) => s,
  whenSallaReady: () => () => {},
}));

vi.mock('@salla.sa/twilight-theme-engine/modal', () => ({ ImageModal: () => null }));
vi.mock('@salla.sa/twilight-theme-engine/layout', () => ({ MadeWithSalla: () => null }));

vi.mock('@salla.sa/twilight-components-react/cart-summary', () => ({
  SallaCartSummary: ({ children }: { children?: unknown }) => <div data-testid="cart-summary">{children as never}</div>,
}));
vi.mock('@salla.sa/twilight-components-react/search', () => ({ SallaSearch: () => null }));
vi.mock('@salla.sa/twilight-components-react/user-menu', () => ({
  SallaUserMenu: () => <div data-testid="user-menu" />,
}));
vi.mock('@salla.sa/twilight-components-react/apps-icons', () => ({
  SallaAppsIcons: () => <div data-testid="footer-apps" />,
}));
vi.mock('@salla.sa/twilight-components-react/contacts', () => ({
  SallaContacts: () => <div data-testid="footer-contacts" />,
}));
vi.mock('@salla.sa/twilight-components-react/menu', () => ({
  SallaMenu: () => <div data-testid="footer-menu" />,
}));
vi.mock('@salla.sa/twilight-components-react/payments', () => ({
  SallaPayments: () => <div data-testid="footer-payments" />,
}));
vi.mock('@salla.sa/twilight-components-react/social', () => ({
  SallaSocial: () => <div data-testid="footer-social" />,
}));
vi.mock('@salla.sa/twilight-components-react/trust-badges', () => ({
  SallaTrustBadges: () => <div />,
}));

function wrap(ui: React.ReactElement) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      {ui}
    </QueryClientProvider>
  );
}

describe('Phase 7 – Twilight Manifest & Live Theme Customization', () => {
  it('uses only valid Salla Twilight field types and formats across all settings & home components', () => {
    const checkField = (field: { id: string; type: string; format: string }) => {
      expect(VALID_TYPES.has(field.type), `Invalid type ${field.type} on ${field.id}`).toBe(true);
      expect(
        VALID_FORMATS[field.type]?.has(field.format),
        `Invalid format ${field.format} for type ${field.type} on ${field.id}`
      ).toBe(true);
    };

    for (const s of manifest.settings as Array<{ id: string; type: string; format: string }>) {
      checkField(s);
    }
    for (const c of manifest.components as Array<{ fields: Array<{ id: string; type: string; format: string }> }>) {
      for (const f of c.fields) checkField(f);
    }
  });

  it('sanitizes custom colors and maps typography presets via buildNoirThemeStyles (including Twilight array shape)', () => {
    const styles = buildNoirThemeStyles({
      noir_primary_color: '#1F1F1F',
      noir_secondary_color: 'javascript:alert(1)',
      noir_typography_preset: [{ value: 'modern' }],
    }) as Record<string, string>;

    expect(styles['--noir-charcoal']).toBe('#1F1F1F');
    expect(styles['--noir-gold']).toBe('#AA9168');
    expect(styles['--noir-font-display']).toContain('-apple-system');

    const sallaPreset = buildNoirThemeStyles({
      noir_typography_preset: [{ value: 'salla' }],
    }) as Record<string, string>;
    expect(sallaPreset['--noir-font-display']).toBe('var(--font-main)');
  });

  it('Header respects layout, sticky, search, wishlist, account, cart & switcher toggles', () => {
    mockSettings = {
      header_layout: 'minimal',
      header_is_sticky: false,
      header_show_search: false,
      header_show_wishlist: false,
      header_show_cart: false,
      header_show_account: false,
      header_show_switchers: false,
    };

    const { container, queryByTestId, queryByLabelText } = wrap(<Header />);
    const headerEl = container.querySelector('header');
    expect(headerEl?.getAttribute('data-header-layout')).toBe('minimal');
    expect(headerEl?.classList.contains('is-sticky')).toBe(false);
    expect(queryByLabelText('Search Store')).toBeNull();
    expect(queryByLabelText('Wishlist')).toBeNull();
    expect(queryByTestId('cart-summary')).toBeNull();
    expect(queryByTestId('user-menu')).toBeNull();
  });

  it('Footer respects layout, light/dark mode, about text, links, contacts, social, payments & apps toggles', () => {
    mockSettings = {
      footer_layout: 'columns',
      footer_is_dark: false,
      footer_about_text: 'Bespoke Riyadh Perfumery',
      footer_show_social: false,
      footer_show_payments: false,
      footer_show_links: false,
      footer_show_contacts: false,
      footer_show_apps: false,
    };

    const { container, getByText, queryByTestId } = wrap(<Footer />);
    const footerEl = container.querySelector('footer');
    expect(footerEl?.getAttribute('data-footer-layout')).toBe('columns');
    expect(footerEl?.classList.contains('noir-footer--light')).toBe(true);
    expect(getByText('Bespoke Riyadh Perfumery')).toBeTruthy();
    expect(queryByTestId('footer-social')).toBeNull();
    expect(queryByTestId('footer-payments')).toBeNull();
    expect(queryByTestId('footer-menu')).toBeNull();
    expect(queryByTestId('footer-contacts')).toBeNull();
    expect(queryByTestId('footer-apps')).toBeNull();
  });
});
