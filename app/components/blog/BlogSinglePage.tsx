import { useMemo } from 'react';
import { SallaComments } from '@salla.sa/twilight-components-react/comments';
import {
  HookSlot,
  useAsset,
  useBlogLike,
  useComments,
  useDate,
} from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { stripUnsafeHtml } from '@salla.sa/twilight-theme-engine/utils';
import { Breadcrumb, Image, Link } from '@salla.sa/twilight-theme-engine/common';
import type { BlogSinglePageProps } from '@salla.sa/twilight-theme-engine/routes/blog';

export function BlogSinglePage({ page, article, related = [] }: BlogSinglePageProps) {
  const { t } = useTranslation();
  const { store } = useTwilight();
  const { cdn } = useAsset();
  const { format: formatDate } = useDate();
  const { active, count, toggle, loading } = useBlogLike(
    Number(article.id) || 0,
    article.stats?.likes ?? 0
  );
  const { commentsKey } = useComments();

  const cleanBody = useMemo(
    () => stripUnsafeHtml(article.description?.replace(/&nbsp;/g, ' ') || ''),
    [article.description]
  );

  return (
    <div key={article.id} className="container pt-4 pb-16 sm:pb-24">
      <Breadcrumb page={page} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="main-content blog-category lg:col-span-8 bg-white border border-noir-sand p-6 sm:p-10">
          <HookSlot name="blog:single.start" />

          <header className="mb-6 pb-6 border-b border-noir-sand">
            <p className="noir-eyebrow mb-2">{t('blocks.footer.blog', 'Journal')}</p>
            <h1 className="font-editorial text-2xl sm:text-4xl font-medium text-noir-ink leading-tight mb-4">
              {article.name}
            </h1>

            <div className="text-noir-muted flex flex-wrap items-center gap-5 text-xs sm:text-sm">
              {article.created_at && (
                <div className="inline-flex items-center gap-1.5">
                  <i className="sicon-calendar-date" aria-hidden="true" />
                  <span>{formatDate(article.created_at)}</span>
                </div>
              )}
              {article.author?.name && (
                <Link
                  to={article.author.url || '#'}
                  className="inline-flex items-center gap-1.5 hover:text-noir-ink transition-colors"
                >
                  <i className="sicon-user" aria-hidden="true" />
                  <span>{article.author.name}</span>
                </Link>
              )}
            </div>
          </header>

          {article.image && (
            <div className="mb-8 border border-noir-sand overflow-hidden bg-noir-surface">
              <Image
                src={article.image}
                alt={article.name}
                className="w-full max-h-[420px] object-cover"
                aspectRatio="16/9"
                priority
                noWrapper
              />
            </div>
          )}

          {store.settings?.blog?.allow_likes_and_comments && (
            <div className="flex items-center gap-4 text-noir-muted text-sm mb-6">
              <button
                type="button"
                id="blog-like"
                data-blog-id={article.id}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 border transition-colors ${
                  active
                    ? 'border-noir-charcoal bg-noir-charcoal text-white font-semibold liked'
                    : 'border-noir-sand bg-noir-surface text-noir-ink hover:border-noir-charcoal'
                }`}
                onClick={toggle}
                disabled={loading}
              >
                {loading ? (
                  <span className="loader loader--small" />
                ) : (
                  <i className="sicon-thumbs-up" aria-hidden="true" />
                )}
                <span>{count}</span>
              </button>

              {(article.stats?.comments ?? 0) > 0 && (
                <div className="inline-flex items-center gap-1.5">
                  <i className="sicon-chat" aria-hidden="true" />
                  <span>{article.stats?.comments}</span>
                </div>
              )}
            </div>
          )}

          <article
            className="content-entry leading-relaxed text-sm sm:text-base text-noir-ink mb-8"
            dangerouslySetInnerHTML={{ __html: cleanBody }}
          />

          {article.tags && article.tags.length > 0 && (
            <div className="pt-5 pb-6 flex flex-wrap items-center gap-2 border-t border-noir-sand">
              {article.tags.map((tag) => (
                <Link
                  key={tag.id}
                  to={tag.url}
                  className="py-1.5 px-3.5 border border-noir-sand bg-noir-surface inline-flex items-center text-noir-muted hover:text-noir-ink hover:border-noir-charcoal text-xs transition-colors"
                >
                  <i className="font-medium sicon-tag me-1.5" aria-hidden="true" />
                  <span className="whitespace-nowrap">{tag.name}</span>
                </Link>
              ))}
            </div>
          )}

          {store.settings?.blog?.allow_likes_and_comments && (
            <div className="pt-6 border-t border-noir-sand">
              <SallaComments key={commentsKey} itemId={Number(article.id) || 0} type={'blog' as never} />
            </div>
          )}

          <HookSlot name="blog:single.end" />
        </div>

        <aside
          aria-label={t('pages.blog_articles.related', 'Related Articles')}
          className="lg:col-span-4 lg:sticky lg:top-24"
        >
          {related.length > 0 && (
            <div className="border border-noir-sand bg-noir-surface p-6">
              <h2 className="noir-eyebrow mb-4 pb-3 border-b border-noir-sand">
                {t('pages.blog_articles.related', 'Related Articles')}
              </h2>
              <HookSlot name="blog:single.related.start" />
              <div className="space-y-4">
                {related.map((relatedArticle) => (
                  <article
                    key={relatedArticle.id}
                    className="flex items-center gap-4 bg-white border border-noir-sand p-3"
                  >
                    <Link
                      to={relatedArticle.url}
                      className="shrink-0 bg-noir-surface h-20 w-20 overflow-hidden flex items-center justify-center"
                    >
                      <span className="sr-only">{relatedArticle.name}</span>
                      {relatedArticle.image ? (
                        <Image
                          className="h-full w-full object-cover"
                          src={relatedArticle.image}
                          alt={relatedArticle.name}
                          aspectRatio="1/1"
                          noWrapper
                        />
                      ) : (
                        <Image
                          className="w-9 opacity-60 object-contain"
                          src={cdn('/images/placeholder.png')}
                          alt={relatedArticle.name}
                          width={36}
                          height={36}
                          noWrapper
                        />
                      )}
                    </Link>

                    <div className="min-w-0">
                      {relatedArticle.created_at && (
                        <div className="flex items-center gap-1.5 text-xs text-noir-muted mb-1">
                          <i className="sicon-calendar-date" aria-hidden="true" />
                          <time>{formatDate(relatedArticle.created_at)}</time>
                        </div>
                      )}
                      <h3 className="font-editorial text-sm font-medium text-noir-ink leading-snug line-clamp-2">
                        <Link
                          to={relatedArticle.url}
                          className="hover:text-noir-gold transition-colors"
                        >
                          {relatedArticle.name}
                        </Link>
                      </h3>
                    </div>
                  </article>
                ))}
              </div>
              <HookSlot name="blog:single.related.end" />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
