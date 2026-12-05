const IFRAME_ELEMENT = /<iframe\b((?:[^>"']|"[^"]*"|'[^']*')*)>[\s\S]*?<\/iframe\s*>/gi;
const SRC_ATTR = /\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
const YOUTUBE_EMBED =
  /^(?:https?:)?\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})(?:[?#]|$)/i;

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function youtubeFacades(
  html: string,
  playing: ReadonlySet<number>,
  label: string
): string {
  let index = -1;
  return html.replace(IFRAME_ELEMENT, (element, attrs: string) => {
    const src = attrs.match(SRC_ATTR);
    const url = src?.[1] ?? src?.[2];
    const id = url?.match(YOUTUBE_EMBED)?.[1];
    if (!url || !id) return element;
    index += 1;

    if (playing.has(index)) {
      const hashAt = url.search(/#(?!x?[0-9a-f]+;)/i);
      const address = hashAt < 0 ? url : url.slice(0, hashAt);
      const fragment = hashAt < 0 ? '' : url.slice(hashAt);
      const autoplayUrl = `${address}${address.includes('?') ? '&amp;' : '?'}autoplay=1${fragment}`;
      const allow = /\sallow\s*=/i.test(attrs.replace(/"[^"]*"|'[^']*'/g, '""'))
        ? ''
        : ' allow="autoplay; encrypted-media; picture-in-picture; fullscreen"';
      return element.replace(url, () => autoplayUrl).replace(/^<iframe/i, `<iframe${allow}`);
    }

    return (
      `<button type="button" class="video-facade" data-video-index="${index}" aria-label="${escapeAttr(label)}">` +
      `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" decoding="async" width="480" height="360">` +
      `</button>`
    );
  });
}
