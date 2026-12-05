const YOUTUBE_ID_PATTERN = /^[\w-]{11}$/;

export function extractYoutubeId(input?: string | null): string | null {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_PATTERN.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = url.hostname.toLowerCase();
    if (host.includes('youtu.be')) {
      const id = url.pathname.replace(/^\//, '').split('/')[0];
      return YOUTUBE_ID_PATTERN.test(id) ? id : null;
    }
    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      const vParam = url.searchParams.get('v');
      if (vParam && YOUTUBE_ID_PATTERN.test(vParam)) return vParam;
      const segments = url.pathname.split('/').filter(Boolean);
      const embedIdx = segments.findIndex((seg) => seg === 'embed' || seg === 'shorts' || seg === 'live');
      if (embedIdx >= 0 && segments[embedIdx + 1] && YOUTUBE_ID_PATTERN.test(segments[embedIdx + 1])) {
        return segments[embedIdx + 1];
      }
    }
  } catch {
    return null;
  }

  return null;
}
