type LinkObject = {
  url?: unknown;
  value?: unknown;
  key?: unknown;
  source?: unknown;
};

const KNOWN_SOURCE_ROUTES: Record<string, string> = {
  offers_link: '/offers',
  brands_link: '/brands',
  blog_link: '/blog',
};

function sanitizeHref(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '#') return undefined;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return undefined;
  }
  return trimmed;
}

export function resolveLinkUrl(input: unknown): string | undefined {
  if (!input) return undefined;

  if (typeof input === 'string') {
    if (KNOWN_SOURCE_ROUTES[input]) return KNOWN_SOURCE_ROUTES[input];
    return sanitizeHref(input);
  }

  if (Array.isArray(input)) {
    for (const item of input) {
      const resolved = resolveLinkUrl(item);
      if (resolved) return resolved;
    }
    return undefined;
  }

  if (typeof input === 'object') {
    const obj = input as LinkObject;
    if (typeof obj.url === 'string') return sanitizeHref(obj.url);
    if (typeof obj.value === 'string') {
      if (KNOWN_SOURCE_ROUTES[obj.value]) return KNOWN_SOURCE_ROUTES[obj.value];
      if (obj.value.startsWith('/') || obj.value.startsWith('http')) {
        return sanitizeHref(obj.value);
      }
    }
    if (typeof obj.key === 'string' && KNOWN_SOURCE_ROUTES[obj.key]) {
      return KNOWN_SOURCE_ROUTES[obj.key];
    }
  }

  return undefined;
}

export function isExternalHref(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

const LOCAL_HTTP_PREFIX = /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/|$)/i;

/**
 * Validates custom image inputs (uploaded paths, HTTPS URLs, local dev URLs, or image data URIs).
 * Rejects javascript:/vbscript:/text/html URIs and remote insecure http:// URLs.
 */
export function resolveSafeImageUrl(value: unknown): string | undefined {
  let raw: string | undefined;
  if (typeof value === 'string') {
    raw = value;
  } else if (value && typeof value === 'object') {
    const obj = value as { src?: unknown; url?: unknown; path?: unknown };
    if (typeof obj.src === 'string') raw = obj.src;
    else if (typeof obj.url === 'string') raw = obj.url;
    else if (typeof obj.path === 'string') raw = obj.path;
  }
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith('https://') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('//')) ||
    /^data:image\/(?:png|jpe?g|webp|gif|avif|svg\+xml);/i.test(trimmed) ||
    LOCAL_HTTP_PREFIX.test(trimmed)
  ) {
    return trimmed;
  }
  return undefined;
}
