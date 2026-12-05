import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { SallaCartSummary } from '@salla.sa/twilight-components-react/cart-summary';
import { SallaSearch } from '@salla.sa/twilight-components-react/search';
import { SallaUserMenu } from '@salla.sa/twilight-components-react/user-menu';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { menu } from '@salla.sa/twilight-theme-engine/api/menu';
import { readOptionValue } from '../../lib/themeSetting';
import { resolveSafeImageUrl } from '../../lib/resolveUrl';
import { useScrollDirection } from '../../hooks/useScrollDirection';
import { BagIcon, HeartIcon, MenuIcon, SearchIcon } from '../icons';
import { StoreSwitchers } from '../common';
import { HeaderMainMenu } from './HeaderMainMenu';
import { HeaderNav } from './HeaderNav';
import { PageAdvertisements } from './PageAdvertisements';

export interface HeaderProps {
  navOpen?: boolean;
  onNavOpenChange?: (open: boolean) => void;
}

const openSearch = () => window.salla?.event?.dispatch('search::open');

/**
 * Resolves a custom logo from theme settings.
 * Supports: image upload (format: "image" → string or object), raw URL text,
 * and falls back to the dashboard store logo.
 */
function resolveCustomLogo(...candidates: Array<unknown>): string | undefined {
  for (const raw of candidates) {
    const safe = resolveSafeImageUrl(raw);
    if (safe) return safe;
  }
  return undefined;
}

export function Header({ navOpen: navOpenProp, onNavOpenChange }: HeaderProps = {}) {
  const { store, theme } = useTwilight();
  const { t } = useTranslation();
  const wishlist = useWishlist();
  const { scrolled } = useScrollDirection(14);

  const [navOpenState, setNavOpenState] = useState(false);
  const navOpen = navOpenProp ?? navOpenState;
  const setNavOpen = useCallback(
    (open: boolean) => {
      if (navOpenProp === undefined) setNavOpenState(open);
      onNavOpenChange?.(open);
    },
    [navOpenProp, onNavOpenChange]
  );

  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const layout = readOptionValue(
    settings.header_layout,
    ['centered', 'classic', 'minimal'] as const,
    'centered'
  );
  const isSticky = settings.header_is_sticky !== false;
  const logoPosition = readOptionValue(
    settings.header_logo_position,
    ['auto', 'start', 'center'] as const,
    'auto'
  );
  const logoSize = readOptionValue(
    settings.header_logo_size,
    ['sm', 'md', 'lg'] as const,
    'md'
  );
  const menuStyle = readOptionValue(
    settings.header_menu_style,
    ['single-line', 'wrapped', 'drawer-only'] as const,
    'single-line'
  );

  const showSearch = settings.header_show_search !== false;
  const showAccount = settings.header_show_account !== false;
  const showWishlist = settings.header_show_wishlist !== false;
  const showCart = settings.header_show_cart !== false;
  const showImportantLinks = settings.important_links !== false;
  const showSwitchers = settings.header_show_switchers !== false;

  const customHeaderLogo = resolveCustomLogo(
    settings.header_logo_image,
    settings.header_logo_url
  );
  const effectiveLogo: string | undefined = customHeaderLogo || store?.logo;

  const { data: footerLinks = [] } = useQuery({
    queryKey: ['menus', 'footer', 'header-utility'],
    queryFn: () => menu.footer(),
    enabled: showImportantLinks && (layout === 'classic' || layout === 'centered'),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    setNavOpen(false);
  }, [layout, setNavOpen]);

  const effectiveLogoCenter =
    logoPosition === 'center' || (logoPosition === 'auto' && layout === 'centered');

  const logoElement = (
    <Link
      to="/"
      className="inline-flex items-center gap-2 shrink-0 hover:opacity-85 transition-opacity"
      aria-label={store?.name || 'NOIR'}
    >
      {effectiveLogo ? (
        <Image
          src={effectiveLogo}
          alt={store?.name || 'NOIR'}
          priority
          width={150}
          height={48}
          className={`noir-header__logo-img noir-header__logo-img--${logoSize}`}
        />
      ) : (
        <span className="font-editorial text-xl sm:text-2xl tracking-[0.18em] uppercase font-semibold">
          {store?.name || 'NOIR'}
        </span>
      )}
    </Link>
  );

  const actionIcons = (
    <div className="flex items-center gap-1 sm:gap-2">
      {showSearch && (
        <button
          type="button"
          onClick={openSearch}
          aria-label={t('blocks.header.search', 'Search Store')}
          className="noir-header__icon-btn"
        >
          <SearchIcon className="w-5 h-5" aria-hidden="true" />
        </button>
      )}

      {showWishlist && (
        <Link
          to="/account/wishlist"
          aria-label={t('blocks.header.wishlist', 'Wishlist')}
          className="noir-header__icon-btn hidden sm:inline-flex"
        >
          <HeartIcon className="w-5 h-5" aria-hidden="true" />
          {wishlist.count > 0 && (
            <span className="noir-header__badge">{wishlist.count}</span>
          )}
        </Link>
      )}

      {showAccount && (
        <div className="inline-flex items-center">
          <SallaUserMenu avatarOnly showHeader relativeDropdown className="noir-header__icon-btn" />
        </div>
      )}

      {showCart && (
        <SallaCartSummary className="noir-header__icon-btn" aria-label={t('blocks.header.cart', 'Bag')}>
          <BagIcon slot="icon" className="w-5 h-5" aria-hidden="true" />
        </SallaCartSummary>
      )}
    </div>
  );

  return (
    <header
      className={`noir-header ${isSticky ? 'is-sticky' : ''} ${scrolled ? 'is-scrolled' : ''}`}
      data-header-layout={layout}
      suppressHydrationWarning
    >
      <HookSlot name="header:start" />

      <PageAdvertisements />

      {/* Top Utility Row (Classic Desktop) */}
      {layout === 'classic' && (
        <div className="noir-header__utility hidden lg:block">
          <div className="container py-2 flex items-center justify-between gap-6">
            <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
              <salla-bullet-delivery-tag />
              {showImportantLinks &&
                footerLinks.slice(0, 4).map((link) => (
                  <Link
                    key={`${String(link.id)}-${link.url}`}
                    to={link.url}
                    className="hover:text-noir-ink transition-colors whitespace-nowrap"
                  >
                    {link.title}
                  </Link>
                ))}
            </div>
            {showSwitchers && <StoreSwitchers />}
          </div>
        </div>
      )}

      {/* Optional Utility Strip for Centered Layout when Important Links enabled */}
      {layout === 'centered' && showImportantLinks && footerLinks.length > 0 && (
        <div className="noir-header__utility hidden lg:block">
          <div className="container py-1.5 flex items-center justify-center gap-6 overflow-x-auto no-scrollbar">
            {footerLinks.slice(0, 5).map((link) => (
              <Link
                key={`${String(link.id)}-${link.url}`}
                to={link.url}
                className="hover:text-noir-ink transition-colors whitespace-nowrap"
              >
                {link.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Main Header Row */}
      <div className="relative">
        <div className="container py-3.5 lg:py-4">
          {/* Mobile Bar (Dedicated clean mobile bar) */}
          <div className="flex lg:hidden items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setNavOpen(true)}
                aria-label={t('blocks.header.open_menu', 'Open navigation menu')}
                aria-expanded={navOpen}
                className="noir-header__icon-btn"
              >
                <MenuIcon className="w-5 h-5" aria-hidden="true" />
              </button>
              {showSearch && (
                <button
                  type="button"
                  onClick={openSearch}
                  aria-label={t('blocks.header.search', 'Search Store')}
                  className="noir-header__icon-btn"
                >
                  <SearchIcon className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex justify-center">{logoElement}</div>

            <div className="flex items-center gap-1">
              {showAccount && (
                <SallaUserMenu avatarOnly showHeader relativeDropdown className="noir-header__icon-btn" />
              )}
              {showCart && (
                <SallaCartSummary className="noir-header__icon-btn">
                  <BagIcon slot="icon" className="w-5 h-5" aria-hidden="true" />
                </SallaCartSummary>
              )}
            </div>
          </div>

          {/* Desktop Bar */}
          {layout === 'minimal' ? (
            <div className="hidden lg:grid lg:grid-cols-3 items-center gap-6">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setNavOpen(true)}
                  aria-label={t('blocks.header.open_menu', 'Open navigation menu')}
                  aria-expanded={navOpen}
                  className="noir-header__icon-btn gap-2 px-2 text-xs uppercase tracking-widest"
                >
                  <MenuIcon className="w-5 h-5" aria-hidden="true" />
                  <span>{t('common.elements.menu', 'Menu')}</span>
                </button>
                {!effectiveLogoCenter && logoElement}
              </div>

              <div className="flex justify-center">
                {effectiveLogoCenter ? logoElement : showSwitchers ? <StoreSwitchers /> : null}
              </div>

              <div className="flex items-center justify-end gap-4">
                {effectiveLogoCenter && showSwitchers && <StoreSwitchers />}
                {actionIcons}
              </div>
            </div>
          ) : layout === 'centered' ? (
            <div className="hidden lg:block">
              <div className="grid grid-cols-3 items-center gap-6">
                <div className="flex items-center gap-4">
                  {menuStyle === 'drawer-only' && (
                    <button
                      type="button"
                      onClick={() => setNavOpen(true)}
                      aria-label={t('blocks.header.open_menu', 'Open navigation menu')}
                      aria-expanded={navOpen}
                      className="noir-header__icon-btn"
                    >
                      <MenuIcon className="w-5 h-5" aria-hidden="true" />
                    </button>
                  )}
                  {showSwitchers && <StoreSwitchers />}
                  {!effectiveLogoCenter && logoElement}
                </div>

                <div className="flex justify-center">
                  {effectiveLogoCenter && logoElement}
                </div>

                <div className="flex items-center justify-end">{actionIcons}</div>
              </div>

              {menuStyle !== 'drawer-only' && (
                <nav
                  className="mt-2 border-t border-noir-sand/55 pt-1"
                  aria-label={t('common.elements.menu', 'Menu')}
                >
                  <HeaderMainMenu />
                </nav>
              )}
            </div>
          ) : (
            /* Classic Desktop */
            <div className="hidden lg:flex items-center justify-between gap-8">
              <div className="flex items-center gap-4 shrink-0">
                {menuStyle === 'drawer-only' && (
                  <button
                    type="button"
                    onClick={() => setNavOpen(true)}
                    aria-label={t('blocks.header.open_menu', 'Open navigation menu')}
                    aria-expanded={navOpen}
                    className="noir-header__icon-btn"
                  >
                    <MenuIcon className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
                {!effectiveLogoCenter && logoElement}
              </div>

              {effectiveLogoCenter ? (
                <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
                  {logoElement}
                  {menuStyle !== 'drawer-only' && (
                    <nav className="w-full" aria-label={t('common.elements.menu', 'Menu')}>
                      <HeaderMainMenu />
                    </nav>
                  )}
                </div>
              ) : (
                menuStyle !== 'drawer-only' && (
                  <nav className="flex-1 min-w-0" aria-label={t('common.elements.menu', 'Menu')}>
                    <HeaderMainMenu />
                  </nav>
                )
              )}

              <div className="shrink-0">{actionIcons}</div>
            </div>
          )}
        </div>
      </div>

      <HeaderNav open={navOpen} onClose={() => setNavOpen(false)} showSwitchers={showSwitchers} />
      <SallaSearch suppressHydrationWarning />
      <HookSlot name="header:end" />
    </header>
  );
}
