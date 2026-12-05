import { useCallback, useEffect, useRef } from 'react';
import { ItemsList } from '@salla.sa/twilight-components-react';
import { blog } from '@salla.sa/twilight-theme-engine/api/blog';
import { parseNextPageToken } from '@salla.sa/twilight-theme-engine/api/product';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useLocation } from '@salla.sa/twilight-theme-engine/providers';
import { Breadcrumb, NoContent } from '@salla.sa/twilight-theme-engine/common';
import type {
  ArticleSummary,
  BlogCategoryLoaderData,
} from '@salla.sa/twilight-theme-engine/routes/blog';
import { BlogArticleCard, BlogListLayout } from './BlogShared';

export function BlogCategoryPage({
  page,
  blogCategory,
  categories = [],
  articles = [],
  cursor,
}: BlogCategoryLoaderData) {
  const { t } = useTranslation();
  const { pathname, searchStr } = useLocation();
  const nextCursorRef = useRef<string | null>(cursor?.next ?? null);

  useEffect(() => {
    nextCursorRef.current = cursor?.next ?? null;
  }, [cursor?.next, blogCategory.id]);

  const loader = useCallback(async () => {
    const result = await blog.articles.list({
      category: blogCategory.id,
      ...parseNextPageToken(nextCursorRef.current),
    });
    nextCursorRef.current = result.cursor?.next ?? null;
    return {
      items: result.data,
      next: result.cursor?.next ?? null,
    };
  }, [blogCategory.id]);

  return (
    <div className="container pt-4 pb-16 sm:pb-24">
      <Breadcrumb page={page} />

      <BlogListLayout categories={categories}>
        <HookSlot name="blog:category.start" />

        <header className="mb-7 pb-5 border-b border-noir-sand">
          <p className="noir-eyebrow mb-1.5">{t('pages.blog_categories.categories', 'Category')}</p>
          <h1 className="font-editorial text-2xl sm:text-4xl font-medium text-noir-ink">
            {blogCategory.name}
          </h1>
        </header>

        {articles.length === 0 ? (
          <NoContent
            icon="sicon-inbox"
            message={t('pages.blog_categories.no_articles', 'No articles in this category yet.')}
            actionLabel={t('blocks.footer.blog', 'Blog')}
            actionUrl="/blog"
          />
        ) : (
          <ItemsList<ArticleSummary>
            key={`blog-cat-${blogCategory.id}`}
            resetKey={`blog-cat-${blogCategory.id}`}
            items={articles}
            loader={cursor?.next ? loader : undefined}
            mode={cursor?.next ? 'infinite' : 'static'}
            pageUrl={pathname + searchStr}
            className="s-blog-list"
            itemsClassName="grid md:grid-cols-2 gap-6"
            empty={
              <NoContent
                icon="sicon-inbox"
                message={t('pages.blog_categories.no_articles', 'No articles found.')}
              />
            }
            t={(key, fallback) => t(key, fallback || key)}
          >
            {(items) =>
              items.map((article) => (
                <BlogArticleCard key={article.id} article={article} showAuthor />
              ))
            }
          </ItemsList>
        )}

        <HookSlot name="blog:category.end" />
      </BlogListLayout>
    </div>
  );
}
