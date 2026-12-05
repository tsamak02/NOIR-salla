import { useMemo } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { blog } from '@salla.sa/twilight-theme-engine/api/blog';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { HomeComponentsProps } from '@salla.sa/twilight-theme-engine/routes/home';
import type { ArticleSummary } from '@salla.sa/twilight-theme-engine/routes/blog';
import { extractStringIds } from '../../lib/extractIds';
import { sanitizeCssColor } from '../../lib/themeVars';
import { SectionHeader } from '../common';

function stripPlainExcerpt(html?: string): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function NoirBlogSection({ data: rawData }: HomeComponentsProps) {
  const { store } = useTwilight();
  const { t } = useTranslation();
  const data = (rawData ?? {}) as Record<string, unknown>;

  if (data.is_visible === false) return null;
  if (store?.settings?.blog?.is_enabled === false) return null;

  const pickedIds = useMemo(() => extractStringIds(data.posts), [data.posts]);

  const pickedQueries = useQueries({
    queries: pickedIds.slice(0, 4).map((id) => ({
      ...blog.queries.article(id),
      enabled: pickedIds.length > 0,
    })),
  });

  const { data: latestResponse } = useQuery({
    ...blog.queries.articles(),
    enabled: pickedIds.length === 0,
  });

  const articles: ArticleSummary[] = useMemo(() => {
    if (pickedIds.length > 0) {
      return pickedQueries
        .map((q) => q.data)
        .filter((item): item is NonNullable<typeof item> => Boolean(item));
    }
    return (latestResponse?.data ?? []).slice(0, 4);
  }, [pickedIds.length, pickedQueries, latestResponse?.data]);

  if (!articles.length) return null;

  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : t('blocks.home.blog', 'NOIR Journal');
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const bg = sanitizeCssColor(data.background_color, '#F6F2EB');

  const lead = articles[0];
  const secondary = articles.slice(1, 4);

  return (
    <section
      className="noir-home-section border-y border-noir-sand"
      style={{ backgroundColor: bg }}
      data-component="noir-blog"
    >
      <div className="container">
        <SectionHeader
          eyebrow={t('common.titles.blog', 'Journal')}
          title={title}
          description={description}
          actionUrl="/blog"
          actionLabel={t('common.elements.view_all', 'View All')}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured Article */}
          <article className="lg:col-span-6 border border-noir-sand bg-white flex flex-col">
            {lead.image && (
              <Link to={lead.url} className="block overflow-hidden aspect-[16/10] bg-noir-surface">
                <Image
                  src={lead.image}
                  alt={lead.name}
                  objectFit="cover"
                  noWrapper
                  className="w-full h-full hover:scale-105 transition-transform duration-700"
                />
              </Link>
            )}
            <div className="p-6 sm:p-8 flex flex-1 flex-col justify-between gap-4">
              <div>
                {lead.author?.name && (
                  <p className="noir-eyebrow mb-2">{lead.author.name}</p>
                )}
                <h3 className="font-editorial text-xl sm:text-2xl font-medium text-noir-ink leading-snug">
                  <Link to={lead.url} className="hover:text-noir-gold transition-colors">
                    {lead.name}
                  </Link>
                </h3>
                {lead.description && (
                  <p className="mt-3 text-sm text-noir-muted line-clamp-3 leading-relaxed">
                    {stripPlainExcerpt(lead.description)}
                  </p>
                )}
              </div>

              <Link
                to={lead.url}
                className="text-xs font-semibold uppercase tracking-widest text-noir-ink hover:text-noir-gold underline underline-offset-4 self-start"
              >
                {t('blocks.home.read_article', 'Read Story')}
              </Link>
            </div>
          </article>

          {/* Secondary Articles */}
          {secondary.length > 0 && (
            <div className="lg:col-span-6 flex flex-col gap-4">
              {secondary.map((post) => (
                <article
                  key={post.id}
                  className="border border-noir-sand bg-white p-4 sm:p-5 flex gap-4 sm:gap-5 items-center flex-1"
                >
                  {post.image && (
                    <Link
                      to={post.url}
                      className="w-24 sm:w-32 aspect-[4/3] shrink-0 overflow-hidden bg-noir-surface"
                    >
                      <Image
                        src={post.image}
                        alt={post.name}
                        objectFit="cover"
                        noWrapper
                        className="w-full h-full hover:scale-105 transition-transform duration-500"
                      />
                    </Link>
                  )}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    {post.author?.name && (
                      <p className="noir-eyebrow">{post.author.name}</p>
                    )}
                    <h3 className="font-editorial text-base sm:text-lg font-medium text-noir-ink line-clamp-2">
                      <Link to={post.url} className="hover:text-noir-gold transition-colors">
                        {post.name}
                      </Link>
                    </h3>
                    {post.description && (
                      <p className="text-xs text-noir-muted line-clamp-2">
                        {stripPlainExcerpt(post.description)}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
