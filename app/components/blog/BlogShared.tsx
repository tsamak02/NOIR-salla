import { useState, type ReactNode } from 'react';
import { useDate } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import type {
  ArticleSummary,
  BlogCategoryType,
  BlogTagType,
} from '@salla.sa/twilight-theme-engine/routes/blog';

const BLOG_CARD_VISIBLE_TAGS = 3;

export function BlogTags({
  tags,
  visible = BLOG_CARD_VISIBLE_TAGS,
}: {
  tags: BlogTagType[];
  visible?: number;
}) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  if (tags.length === 0) return null;
  const hiddenCount = Math.max(0, tags.length - visible);
  const shown = expanded ? tags : tags.slice(0, visible);

  return (
    <div className="s-blog-tags px-5 py-3.5 flex flex-wrap items-center gap-2 border-t border-noir-sand/80">
      {shown.map((tag) => (
        <Link
          key={tag.id}
          to={tag.url}
          className="s-blog-tags-item py-1 px-3 border border-noir-sand bg-noir-surface inline-flex items-center max-w-full text-noir-muted hover:text-noir-ink hover:border-noir-charcoal text-xs transition-colors"
        >
          <i className="font-medium sicon-tag me-1.5" aria-hidden="true" />
          <span className="truncate">{tag.name}</span>
        </Link>
      ))}

      {hiddenCount > 0 && (
        <button
          type="button"
          className="s-blog-tags-more py-1 px-3 text-xs font-semibold text-noir-ink hover:text-noir-gold"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? t('common.elements.show_less', 'Show less') : `+${hiddenCount}`}
        </button>
      )}
    </div>
  );
}

export function BlogListLayout({
  categories = [],
  children,
}: {
  categories?: BlogCategoryType[];
  children: ReactNode;
}) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {categories.length > 0 && (
        <nav
          aria-label={t('pages.blog_categories.categories', 'Categories')}
          className="lg:col-span-3 lg:sticky lg:top-24 border border-noir-sand bg-noir-surface p-5"
        >
          <h2 className="noir-eyebrow mb-4 pb-3 border-b border-noir-sand">
            {t('pages.blog_categories.categories', 'Categories')}
          </h2>
          <ul className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
            {categories.map((cat) => (
              <li key={cat.id} className="shrink-0">
                <Link
                  to={cat.url}
                  className={`block px-3 py-2 text-sm border transition-colors ${
                    cat.is_current
                      ? 'border-noir-charcoal bg-noir-charcoal text-white font-medium'
                      : 'border-transparent text-noir-ink hover:border-noir-sand hover:bg-white'
                  }`}
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className={categories.length > 0 ? 'lg:col-span-9 min-w-0' : 'lg:col-span-12 min-w-0'}>
        {children}
      </div>
    </div>
  );
}

export function BlogArticleCard({
  article,
  showAuthor = true,
  priority = false,
}: {
  article: ArticleSummary;
  showAuthor?: boolean;
  priority?: boolean;
}) {
  const { format: formatDate } = useDate();

  return (
    <article className="list-block post-entry relative h-full bg-white border border-noir-sand transition-colors duration-300 hover:border-noir-charcoal overflow-hidden flex flex-col">
      <Link
        to={article.url}
        className="post-entry__image relative overflow-hidden w-full aspect-[16/10] bg-noir-surface flex items-center justify-center group"
      >
        {article.image ? (
          <Image
            className="h-full w-full object-cover transition-transform duration-700 ease-noir group-hover:scale-105"
            src={article.image}
            alt={article.name}
            aspectRatio="16/10"
            priority={priority}
            noWrapper
          />
        ) : (
          <span className="font-editorial text-xl text-noir-muted px-4 text-center">
            {article.name}
          </span>
        )}
      </Link>

      <div className="flex-1 p-5 sm:p-6 flex flex-col">
        <div className="mb-3 text-noir-muted flex flex-wrap items-center gap-4 text-xs">
          {article.created_at && (
            <div className="inline-flex items-center gap-1.5">
              <i className="sicon-calendar-date" aria-hidden="true" />
              <span>{formatDate(article.created_at)}</span>
            </div>
          )}

          {showAuthor && article.author?.name && (
            <Link
              to={article.author.url || '#'}
              className="inline-flex items-center gap-1.5 hover:text-noir-ink transition-colors"
            >
              <i className="sicon-user" aria-hidden="true" />
              <span>{article.author.name}</span>
            </Link>
          )}
        </div>

        <h3 className="post-entry__title font-editorial text-lg font-medium text-noir-ink leading-snug mb-2.5">
          <Link to={article.url} className="hover:text-noir-gold transition-colors">
            {article.name}
          </Link>
        </h3>

        {article.description && (
          <p className="text-sm text-noir-muted leading-relaxed line-clamp-3 mb-4 flex-1">
            {article.description}
          </p>
        )}

        {((article.stats?.likes ?? 0) > 0 || (article.stats?.comments ?? 0) > 0) && (
          <div className="post-entry__icons flex items-center gap-4 text-noir-muted text-xs pt-2 mt-auto">
            {(article.stats?.likes ?? 0) > 0 && (
              <div className="flex items-center gap-1">
                <i className="sicon-thumbs-up" aria-hidden="true" />
                <span>{article.stats?.likes}</span>
              </div>
            )}
            {(article.stats?.comments ?? 0) > 0 && (
              <div className="flex items-center gap-1">
                <i className="sicon-chat" aria-hidden="true" />
                <span>{article.stats?.comments}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {article.tags && article.tags.length > 0 && <BlogTags tags={article.tags} />}
    </article>
  );
}
