import { useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import { extractYoutubeId } from '../../lib/youtube';
import { sanitizeCssColor } from '../../lib/themeVars';
import { PlayIcon } from '../icons';
import { SectionHeader } from '../common';

export function NoirYoutube({ data: rawData }: HomeComponentsProps) {
  const { t } = useTranslation();
  const data = (rawData ?? {}) as Record<string, unknown>;
  const [playing, setPlaying] = useState(false);

  if (data.is_visible === false) return null;

  const rawInput =
    (typeof data.youtube_id === 'string' && data.youtube_id) ||
    (typeof data.url === 'string' && data.url) ||
    '';
  const videoId = extractYoutubeId(rawInput);

  if (!videoId) return null;

  const title = typeof data.title === 'string' ? data.title.trim() : '';
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const bg = sanitizeCssColor(data.background_color, '#FFFFFF');

  return (
    <section
      className="noir-home-section"
      style={{ backgroundColor: bg }}
      data-component="noir-youtube"
    >
      <div className="container">
        {(title || description) && (
          <SectionHeader title={title} description={description} align="center" />
        )}

        <div className="max-w-5xl mx-auto border border-noir-sand bg-noir-charcoal aspect-video relative overflow-hidden">
          {playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
              title={title || t('blocks.home.play_video', 'Video')}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={title || t('blocks.home.play_video', 'Play Video')}
              className="group relative w-full h-full block text-start"
            >
              <img
                src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                alt={title || ''}
                width={480}
                height={360}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-500"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-[#171717]/25">
                <span className="w-16 h-16 flex items-center justify-center bg-noir-charcoal/90 border border-noir-gold text-noir-ivory group-hover:bg-noir-gold group-hover:text-noir-charcoal transition-colors">
                  <PlayIcon className="w-6 h-6 ms-0.5" aria-hidden="true" />
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
