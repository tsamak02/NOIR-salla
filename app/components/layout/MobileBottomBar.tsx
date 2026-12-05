import { useRouterState } from '@tanstack/react-router';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useBottomInset } from '@salla.sa/twilight-theme-engine/hooks/useBottomInset';
import { useUser } from '@salla.sa/twilight-theme-engine/hooks/useUser';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { GridIcon, HeartIcon, HomeIcon, SearchIcon, UserIcon } from '../icons';

export interface MobileBottomBarProps {
  navOpen: boolean;
  onOpenNav: () => void;
  onCloseNav: () => void;
}

export function MobileBottomBar({ navOpen, onOpenNav, onCloseNav }: MobileBottomBarProps) {
  const { theme } = useTwilight();
  const { t } = useTranslation();
  const { isLoggedIn } = useUser();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const enabled = settings.mobile_bottom_bar_enabled !== false;

  const bottomInsetRef = useBottomInset<HTMLElement>();

  if (!enabled) return null;

  const showHome = settings.mobile_bar_show_home !== false;
  const showCategories = settings.mobile_bar_show_categories !== false;
  const showSearch = settings.mobile_bar_show_search !== false;
  const showWishlist = settings.mobile_bar_show_wishlist !== false;
  const showAccount = settings.mobile_bar_show_account !== false;

  const isHome = pathname === '/' || pathname === '/ar' || pathname === '/en';
  const isWishlist = pathname.includes('/wishlist');
  const isAccount = pathname.includes('/account') && !isWishlist;

  return (
    <nav
      ref={bottomInsetRef}
      className="noir-mobile-bar"
      aria-label={t('common.elements.menu', 'Mobile Navigation')}
    >
      <div className="flex items-stretch justify-around">
        {showHome && (
          <Link
            to="/"
            onClick={onCloseNav}
            className={`noir-mobile-bar__item ${isHome && !navOpen ? 'is-active' : ''}`}
          >
            <HomeIcon className="w-5 h-5" aria-hidden="true" />
            <span>{t('common.elements.home', 'Home')}</span>
          </Link>
        )}

        {showCategories && (
          <button
            type="button"
            onClick={() => (navOpen ? onCloseNav() : onOpenNav())}
            className={`noir-mobile-bar__item ${navOpen ? 'is-active' : ''}`}
            aria-expanded={navOpen}
          >
            <GridIcon className="w-5 h-5" aria-hidden="true" />
            <span>{t('common.elements.categories', 'Categories')}</span>
          </button>
        )}

        {showSearch && (
          <button
            type="button"
            onClick={() => window.salla?.event?.dispatch('search::open')}
            className="noir-mobile-bar__item"
          >
            <SearchIcon className="w-5 h-5" aria-hidden="true" />
            <span>{t('common.elements.search', 'Search')}</span>
          </button>
        )}

        {showWishlist && (
          <Link
            to="/account/wishlist"
            onClick={onCloseNav}
            className={`noir-mobile-bar__item ${isWishlist ? 'is-active' : ''}`}
          >
            <HeartIcon className="w-5 h-5" aria-hidden="true" />
            <span>{t('common.elements.wishlist', 'Wishlist')}</span>
          </Link>
        )}

        {showAccount && (
          isLoggedIn ? (
            <Link
              to="/account/profile"
              onClick={onCloseNav}
              className={`noir-mobile-bar__item ${isAccount ? 'is-active' : ''}`}
            >
              <UserIcon className="w-5 h-5" aria-hidden="true" />
              <span>{t('common.elements.account', 'Account')}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => window.salla?.event?.dispatch('login::open')}
              className="noir-mobile-bar__item"
            >
              <UserIcon className="w-5 h-5" aria-hidden="true" />
              <span>{t('common.elements.account', 'Account')}</span>
            </button>
          )
        )}
      </div>
    </nav>
  );
}
