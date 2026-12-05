import { Suspense, useState } from 'react';
import { SallaAppsIcons } from '@salla.sa/twilight-components-react/apps-icons';
import { SallaContacts } from '@salla.sa/twilight-components-react/contacts';
import { SallaMenu } from '@salla.sa/twilight-components-react/menu';
import { SallaPayments } from '@salla.sa/twilight-components-react/payments';
import { SallaSocial } from '@salla.sa/twilight-components-react/social';
import { SallaTrustBadges } from '@salla.sa/twilight-components-react/trust-badges';
import { useQuery } from '@tanstack/react-query';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { HookSlot, useIsClient } from '@salla.sa/twilight-theme-engine/hooks';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { ImageModal } from '@salla.sa/twilight-theme-engine/modal';
import { MadeWithSalla } from '@salla.sa/twilight-theme-engine/layout';
import { menu } from '@salla.sa/twilight-theme-engine/api/menu';
import { stripUnsafeHtml } from '@salla.sa/twilight-theme-engine/utils';
import { readOptionValue } from '../../lib/themeSetting';
import { resolveSafeImageUrl } from '../../lib/resolveUrl';

const TAX_ICON_URL =
  'https://cdn.salla.network/cdn-cgi/image/fit=scale-down,width=70,height=70,onerror=redirect,format=auto/images/tax.png?v=2.0.5';
const SBC_ICON_URL = 'https://cdn.salla.network/images/sbc.png?v=2.0.5';

/**
 * Resolves a custom footer logo from theme settings.
 * Priority: uploaded image → pasted URL → dashboard store logo.
 */
function resolveCustomFooterLogo(...candidates: Array<unknown>): string | undefined {
  for (const raw of candidates) {
    const safe = resolveSafeImageUrl(raw);
    if (safe) return safe;
  }
  return undefined;
}

function FooterTax() {
  const { store } = useTwilight();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const number = store.settings?.tax?.number;
  const certificate = store.settings?.tax?.certificate;
  if (!number) return null;

  return (
    <div className="flex items-center gap-3">
      {certificate && (
        <>
          <button
            type="button"
            aria-label={t('blocks.footer.tax_number', 'VAT Number')}
            onClick={() => setOpen(true)}
            className="shrink-0 hover:opacity-80 transition-opacity"
          >
            <img
              src={TAX_ICON_URL}
              alt={t('blocks.footer.tax_number', 'VAT Number')}
              width={36}
              height={46}
              loading="lazy"
              decoding="async"
              className="w-9 rounded-tiny"
            />
          </button>
          <Suspense fallback={null}>
            <ImageModal
              isOpen={open}
              onClose={() => setOpen(false)}
              src={certificate}
              alt={t('blocks.footer.tax_number', 'VAT Number')}
              title={t('blocks.footer.tax_number', 'VAT Number')}
            />
          </Suspense>
        </>
      )}
      <div className="text-xs">
        <p className="noir-footer__muted">{t('blocks.footer.tax_number', 'VAT Number')}</p>
        <p className="font-semibold">{number}</p>
      </div>
    </div>
  );
}

function FooterSbc() {
  const { store } = useTwilight();
  const id = store.settings?.certificate?.id;
  if (!id) return null;

  return (
    <a
      href={`https://eauthenticate.saudibusiness.gov.sa/certificate-details/${encodeURIComponent(id)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity"
    >
      <img
        src={SBC_ICON_URL}
        alt={`SBC ${id}`}
        width={48}
        height={36}
        loading="lazy"
        decoding="async"
        className="h-9 w-12 object-contain"
      />
    </a>
  );
}

export function Footer() {
  const { store, theme } = useTwilight();
  const { t, locale } = useTranslation();
  const isClient = useIsClient();
  const year = new Date().getFullYear();

  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const layout = readOptionValue(
    settings.footer_layout,
    ['editorial', 'columns', 'centered'] as const,
    'editorial'
  );
  const isDark = settings.footer_is_dark !== false;
  const showSocial = settings.footer_show_social !== false;
  const showPayments = settings.footer_show_payments !== false;
  const showLinks = settings.footer_show_links !== false;
  const showContacts = settings.footer_show_contacts !== false;
  const showApps = settings.footer_show_apps !== false;
  const customAbout =
    typeof settings.footer_about_text === 'string' ? settings.footer_about_text.trim() : '';
  const showFooterLogo = settings.footer_show_logo !== false;
  const effectiveFooterLogo =
    resolveCustomFooterLogo(settings.footer_logo_image, settings.footer_logo_url) ||
    store.logo;

  const { data: footerMenuItems, isSuccess: menuLoaded } = useQuery({
    queryKey: ['menus', 'footer', locale],
    queryFn: () => menu.footer(),
    staleTime: 5 * 60 * 1000,
  });

  const hasMenuLinks = showLinks && (!menuLoaded || Boolean(footerMenuItems?.length));
  const hasContacts = showContacts && Object.values(store.contacts ?? {}).some(Boolean);
  const hasApps = showApps && Boolean(store.apps?.appstore || store.apps?.googleplay);
  const isColumnsLayout = layout === 'columns';

  return (
    <footer
      className={`store-footer noir-footer ${isDark ? 'noir-footer--dark' : 'noir-footer--light'}`}
      data-footer-layout={layout}
      suppressHydrationWarning
    >
      <HookSlot name="footer:start" />

      <div className="container py-12 lg:py-16">
        {layout === 'centered' ? (
          <div className="max-w-2xl mx-auto flex flex-col items-center text-center gap-6">
            <Link to="/" className="inline-flex items-center hover:opacity-85 transition-opacity">
              {showFooterLogo && effectiveFooterLogo ? (
                <Image
                  src={effectiveFooterLogo}
                  alt={store.name || 'NOIR'}
                  width={150}
                  height={44}
                  objectFit="contain"
                  className="h-10 w-auto max-w-[180px]"
                />
              ) : (
                <span className="font-editorial text-2xl tracking-[0.2em] uppercase">
                  {store.name || 'NOIR'}
                </span>
              )}
            </Link>

            {customAbout ? (
              <p className="text-sm leading-relaxed noir-footer__muted">{customAbout}</p>
            ) : store.description ? (
              <div
                className="text-sm leading-relaxed noir-footer__muted"
                dangerouslySetInnerHTML={{ __html: stripUnsafeHtml(store.description) }}
              />
            ) : null}

            {hasMenuLinks && (
              <SallaMenu
                source="footer"
                className="noir-footer__menu noir-footer__menu--inline"
                suppressHydrationWarning
              />
            )}

            {showSocial && <SallaSocial />}

            <div className="flex flex-wrap items-center justify-center gap-6">
              <FooterTax />
              <FooterSbc />
              <SallaTrustBadges {...(isDark ? { dark: true } : {})} />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Maison Identity Column */}
            <div className={`${isColumnsLayout ? 'lg:col-span-4' : 'lg:col-span-5'} space-y-5`}>
              <Link to="/" className="inline-flex items-center hover:opacity-85 transition-opacity">
                {showFooterLogo && effectiveFooterLogo ? (
                  <Image
                    src={effectiveFooterLogo}
                    alt={store.name || 'NOIR'}
                    width={150}
                    height={44}
                    objectFit="contain"
                    className="h-10 w-auto max-w-[180px]"
                  />
                ) : (
                  <span className="font-editorial text-2xl tracking-[0.2em] uppercase">
                    {store.name || 'NOIR'}
                  </span>
                )}
              </Link>

              {customAbout ? (
                <p className="text-sm leading-relaxed max-w-md noir-footer__muted">{customAbout}</p>
              ) : store.description ? (
                <div
                  className="text-sm leading-relaxed max-w-md noir-footer__muted"
                  dangerouslySetInnerHTML={{ __html: stripUnsafeHtml(store.description) }}
                />
              ) : null}

              {showSocial && <SallaSocial className="block pt-1" />}

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <FooterTax />
                <FooterSbc />
                <SallaTrustBadges {...(isDark ? { dark: true } : {})} />
              </div>
            </div>

            {/* Store & Policy Links */}
            {hasMenuLinks && (
              <div className={`${isColumnsLayout ? 'lg:col-span-4' : 'lg:col-span-3'} space-y-4`}>
                <h3 className="noir-eyebrow">{t('blocks.footer.pages_links', 'Store & Policies')}</h3>
                <SallaMenu
                  source="footer"
                  className="noir-footer__menu noir-footer__menu--stacked"
                  suppressHydrationWarning
                />
              </div>
            )}

            {/* Contacts & Mobile Apps */}
            {(hasContacts || hasApps) && (
              <div className="lg:col-span-4 space-y-6">
                {hasContacts && (
                  <div className="space-y-4">
                    <h3 className="noir-eyebrow">{t('blocks.footer.contact', 'Contact')}</h3>
                    {isClient && <SallaContacts contacts={store.contacts} hideTitle />}
                  </div>
                )}

                {hasApps && isClient && (
                  <SallaAppsIcons
                    apps={store.apps}
                    appsTitle={t('blocks.footer.download_apps', 'Store Apps')}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t noir-footer__rule">
        <div className="container py-5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs noir-footer__muted">
          <span>
            <HookSlot
              name="copyright"
              context={{ storeName: store.name }}
              fallback={
                <>
                  {t('common.elements.all_rights_reserved', 'All rights reserved')} © {year}{' '}
                  <Link to="/" className="underline underline-offset-4 hover:text-noir-gold">
                    {store.name}
                  </Link>
                  <MadeWithSalla className="ms-2" />
                </>
              }
            />
          </span>

          {showPayments && <SallaPayments />}
        </div>
      </div>

      <HookSlot name="footer:end" />
    </footer>
  );
}
