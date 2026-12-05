import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { isLocale } from '@salla.sa/twilight-theme-engine/i18n';

const SHORT_CODE = /^[A-Za-z0-9]{5,10}$/;

export function parseShortLinkPath(pathname: string): { code: string; locale?: string } | null {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 2 && isLocale(segments[0]) && SHORT_CODE.test(segments[1])) {
    return { code: segments[1], locale: segments[0] };
  }
  if (segments.length === 1 && !isLocale(segments[0]) && SHORT_CODE.test(segments[0])) {
    return { code: segments[0] };
  }
  return null;
}

export function slugFromProductUrl(url: string | undefined): string {
  try {
    const segments = new URL(url ?? '', 'https://salla.sa').pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1] ?? '';
    return /^p\d+$/.test(last) && segments.length > 1 ? segments[segments.length - 2] : '-';
  } catch {
    return '-';
  }
}

/**
 * Resolves Salla product short links (e.g. /ar/lvXvzln) that do not match a named route.
 * Returns `true` while lookup is in progress so the 404 screen does not flash prematurely.
 */
export function useProductShortLink(): boolean {
  const pathname = useLocation({ select: (loc) => loc.pathname });
  const navigate = useNavigate();
  const shortLink = parseShortLinkPath(pathname);
  const lookup = shortLink?.code;
  const locale = shortLink?.locale;
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    if (!lookup) return;
    let cancelled = false;
    product
      .find(lookup)
      .then((found) => (found?.id ? `${slugFromProductUrl(found.url)}/p${found.id}` : null))
      .then((path) => {
        if (cancelled) return;
        if (!path) {
          setFailed(lookup);
          return;
        }
        const target = `${locale ? `/${locale}` : ''}/${path}`;
        void navigate({ to: target as never, replace: true });
      })
      .catch(() => {
        if (!cancelled) setFailed(lookup);
      });
    return () => {
      cancelled = true;
    };
  }, [lookup, locale, navigate]);

  return Boolean(lookup && failed !== lookup);
}
