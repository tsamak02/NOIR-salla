import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { useRouterState } from '@tanstack/react-router';
import themeTranslations from 'virtual:twilight/theme-translations';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useUser } from '@salla.sa/twilight-theme-engine/hooks/useUser';
import { fillComponentTranslations, type ComponentLang } from '../../lib/componentTranslations';
import { readOptionValue } from '../../lib/themeSetting';
import { buildNoirThemeStyles } from '../../lib/themeVars';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileBottomBar } from './MobileBottomBar';

const SallaLoginModal = lazy(() =>
  import('@salla.sa/twilight-components-react/login-modal').then((m) => ({
    default: m.SallaLoginModal,
  }))
);
const SallaScopes = lazy(() =>
  import('@salla.sa/twilight-components-react/scopes').then((m) => ({
    default: m.SallaScopes,
  }))
);
const SallaOfferModal = lazy(() =>
  import('@salla.sa/twilight-components-react/offer-modal').then((m) => ({
    default: m.SallaOfferModal,
  }))
);
const SallaLocalizationModal = lazy(() =>
  import('@salla.sa/twilight-components-react/localization-modal').then((m) => ({
    default: m.SallaLocalizationModal,
  }))
);

function GlobalModals() {
  const { store, currency } = useTwilight();
  const { locale } = useTranslation();
  const { isLoggedIn } = useUser();
  const showLocalization =
    Boolean(store?.settings?.is_multilingual) || Boolean(store?.settings?.currencies_enabled);

  return (
    <>
      <Suspense fallback={null}>
        <SallaOfferModal />
      </Suspense>

      {showLocalization && (
        <Suspense fallback={null}>
          <SallaLocalizationModal
            language={locale}
            currency={currency?.code || 'SAR'}
            suppressHydrationWarning
          />
        </Suspense>
      )}

      {!isLoggedIn && (
        <Suspense fallback={null}>
          <SallaLoginModal
            isEmailAllowed={store?.settings?.auth?.email_allowed}
            isMobileAllowed={store?.settings?.auth?.mobile_allowed}
            suppressHydrationWarning
          />
        </Suspense>
      )}

      {store?.scope && (
        <Suspense fallback={null}>
          <SallaScopes
            selection={store?.scope?.display_as === 'popup' ? 'mandatory' : 'optional'}
            suppressHydrationWarning
          />
        </Suspense>
      )}
    </>
  );
}

export interface ThemeLayoutProps {
  children: ReactNode;
}

export function ThemeLayout({ children }: ThemeLayoutProps) {
  const { theme } = useTwilight();
  const [navOpen, setNavOpen] = useState(false);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    const lang = window.salla?.lang as
      | (ComponentLang & { subscribe?: (fn: () => void) => () => void })
      | undefined;
    if (typeof lang?.subscribe !== 'function' || typeof lang.add !== 'function') return;
    return lang.subscribe(() => fillComponentTranslations(lang, themeTranslations));
  }, []);

  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const themeStyles = buildNoirThemeStyles(settings);
  const bottomBarEnabled = settings.mobile_bottom_bar_enabled !== false;
  const mobileDensity = readOptionValue(
    settings.mobile_spacing_density,
    ['comfortable', 'compact', 'spacious'] as const,
    'comfortable'
  );

  return (
    <>
      <div
        className={`app-inner flex flex-col min-h-screen ${
          bottomBarEnabled ? 'app-inner--has-bottom-bar' : ''
        }`}
        data-mobile-density={mobileDensity}
        style={themeStyles}
        suppressHydrationWarning
      >
        <Header navOpen={navOpen} onNavOpenChange={setNavOpen} />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <Footer />

        <MobileBottomBar
          navOpen={navOpen}
          onOpenNav={() => setNavOpen(true)}
          onCloseNav={() => setNavOpen(false)}
        />
      </div>

      <GlobalModals />
    </>
  );
}
