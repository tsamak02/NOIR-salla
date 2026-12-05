import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouterState } from '@tanstack/react-router';
import {
  advertisement,
  advertisementsFor,
  type Advertisement,
} from '@salla.sa/twilight-theme-engine/api/advertisement';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { whenSallaReady } from '@salla.sa/twilight-theme-engine/utils';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { CloseIcon } from '../icons';

const dismissedKey = (id: number) => `statusAd-${id}`;
const NO_ADS: Advertisement[] = [];

function isDismissed(id: number): boolean {
  try {
    return Boolean(window.localStorage.getItem(dismissedKey(id)));
  } catch {
    return false;
  }
}

function dismiss(id: number): void {
  const storage = window.salla?.storage;
  if (typeof storage?.set === 'function') storage.set(dismissedKey(id), 'dismissed');
  else {
    try {
      window.localStorage.setItem(dismissedKey(id), JSON.stringify('dismissed'));
    } catch {
      /* storage disabled */
    }
  }
}

interface ClientView {
  preview: boolean;
  inApp: boolean;
  dismissed: Set<number>;
}

export function PageAdvertisements() {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const showAnnouncement = settings.header_show_announcement !== false;
  const fallbackText =
    typeof settings.header_announcement_fallback === 'string'
      ? settings.header_announcement_fallback.trim()
      : '';

  const pageSlug = useRouterState({
    select: (s) =>
      s.matches.reduceRight<string | undefined>(
        (found, match) =>
          found ?? (match.loaderData as { page?: { slug?: string } } | undefined)?.page?.slug,
        undefined
      ),
  });

  const { data: ads = NO_ADS } = useQuery({ ...advertisement.queries.list(), retry: 2 });
  const [view, setView] = useState<ClientView | null>(null);
  const [fallbackClosed, setFallbackClosed] = useState(false);

  useEffect(() => {
    const dismissed = new Set(ads.filter((ad) => isDismissed(ad.id)).map((ad) => ad.id));
    setView({ preview: window.self !== window.top, inApp: false, dismissed });
    return whenSallaReady((sdk) => {
      const config = sdk.config as { isMobileApp?: () => boolean; isDebug?: () => boolean };
      const inApp = Boolean(config?.isMobileApp?.());
      const debug = Boolean(config?.isDebug?.());
      if (inApp || debug) {
        setView((current) =>
          current ? { ...current, inApp, preview: current.preview || debug } : current
        );
      }
    });
  }, [ads]);

  if (!showAnnouncement || view?.inApp) return null;

  const shown = advertisementsFor(ads, pageSlug).filter(
    (ad) => view?.preview || !view?.dismissed.has(ad.id)
  );

  const close = (id: number) => {
    dismiss(id);
    setView((current) =>
      current ? { ...current, dismissed: new Set(current.dismissed).add(id) } : current
    );
  };

  if (shown.length > 0) {
    return (
      <div className="noir-announcements">
        {shown.map((ad) => (
          <div
            key={ad.id}
            className="s-advertisement border-b border-noir-sand/40"
            data-id={ad.id}
            data-source="salla-advertisement"
            style={{
              backgroundColor: ad.colors?.bg || '#171717',
              color: ad.colors?.text || '#F6F2EB',
            }}
          >
            <div className="container flex items-center justify-between gap-4 py-2 text-xs tracking-wide">
              <span className="flex-1 text-center font-medium">
                {ad.icon && (
                  <i className={`inline-block align-middle me-2 text-sm ${ad.icon}`} aria-hidden="true" />
                )}
                {ad.url ? (
                  <a
                    href={ad.url}
                    target={ad.target ?? undefined}
                    rel={ad.target === '_blank' ? 'noopener noreferrer' : undefined}
                    className="hover:underline underline-offset-4"
                  >
                    {ad.description}
                  </a>
                ) : (
                  ad.description
                )}
              </span>
              <button
                type="button"
                className="p-1 opacity-75 hover:opacity-100 transition-opacity"
                aria-label={t('common.elements.close', 'Close')}
                onClick={() => close(ad.id)}
              >
                <CloseIcon className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (fallbackText && !fallbackClosed) {
    return (
      <div
        className="bg-noir-charcoal text-noir-ivory border-b border-noir-gold/25"
        data-source="theme-fallback"
      >
        <div className="container flex items-center justify-between gap-4 py-2 text-xs tracking-wide">
          <p className="flex-1 text-center font-medium">{fallbackText}</p>
          <button
            type="button"
            className="p-1 opacity-75 hover:opacity-100 transition-opacity"
            aria-label={t('common.elements.close', 'Close')}
            onClick={() => setFallbackClosed(true)}
          >
            <CloseIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}
