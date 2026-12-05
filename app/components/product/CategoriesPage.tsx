import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { category } from '@salla.sa/twilight-theme-engine/api/category';
import {
  Breadcrumb,
  Image,
  Link,
  NoContent,
  ProductGridSkeleton,
} from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { Category, Page } from '@salla.sa/twilight-theme-engine/types';
import { SearchIcon } from '../icons';

function matchesCategory(cat: Category, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  if (cat.name.toLowerCase().includes(q)) return true;
  if (cat.description?.toLowerCase().includes(q)) return true;
  const children = cat.sub_categories?.length ? cat.sub_categories : cat.items ?? [];
  return children.some((child) => matchesCategory(child, query));
}

export function CategoriesPage() {
  const { t } = useTranslation();
  const [filterText, setFilterText] = useState('');

  const {
    data: categories = [],
    isLoading,
    isError,
    refetch,
  } = useQuery(category.queries.list());

  const pageMeta: Page = useMemo(
    () => ({
      slug: 'categories',
      title: t('common.titles.categories', 'Categories'),
      url: '/categories',
      breadcrumbs: [
        { name: t('common.titles.home', 'Home'), url: '/' },
        { name: t('common.titles.categories', 'Categories'), url: '/categories' },
      ],
    }),
    [t]
  );

  const visibleCategories = useMemo(
    () => categories.filter((cat) => matchesCategory(cat, filterText.trim())),
    [categories, filterText]
  );

  return (
    <div className="container pt-4 pb-16">
      <Breadcrumb page={pageMeta} />

      <header className="border border-noir-sand bg-noir-surface p-6 sm:p-10 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="noir-eyebrow mb-2">
              {t('blocks.home.featured_categories', 'Featured Categories')}
            </p>
            <h1 className="font-editorial text-2xl sm:text-4xl font-medium text-noir-ink">
              {t('common.titles.categories', 'Categories')}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-noir-muted leading-relaxed">
              {t(
                'pages.categories.directory_subtitle',
                'Explore curated houses of fine perfumery, rare oud, incense, and luxury gifts.'
              )}
            </p>
          </div>

          {categories.length > 0 && (
            <div className="relative w-full md:w-72">
              <label htmlFor="noir-categories-filter" className="sr-only">
                {t('common.elements.search', 'Search')}
              </label>
              <input
                id="noir-categories-filter"
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder={t('pages.categories.filter_placeholder', 'Filter categories...')}
                className="form-input pe-10"
              />
              <SearchIcon
                className="w-4 h-4 text-noir-muted absolute top-1/2 -translate-y-1/2 inset-inline-end-3.5 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      </header>

      {isLoading ? (
        <ProductGridSkeleton />
      ) : isError ? (
        <div className="no-content-placeholder my-8">
          <i className="sicon-grid icon" aria-hidden="true" />
          <p>{t('common.errors.error_occurred', 'Something went wrong')}</p>
          <button type="button" className="noir-btn noir-btn--outline" onClick={() => void refetch()}>
            {t('common.elements.try_again', 'Try Again')}
          </button>
        </div>
      ) : visibleCategories.length === 0 ? (
        <NoContent
          icon="sicon-grid"
          message={
            filterText.trim()
              ? t('pages.categories.no_matching_categories', 'No matching categories found.')
              : t('pages.categories.no_categories', 'No categories available yet.')
          }
          actionLabel={t('common.titles.products', 'Products')}
          actionUrl="/products"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCategories.map((cat, idx) => {
            const subCategories = cat.sub_categories?.length ? cat.sub_categories : cat.items ?? [];
            return (
              <article
                key={String(cat.id)}
                className="border border-noir-sand bg-white flex flex-col justify-between overflow-hidden group"
              >
                <Link to={cat.url} className="block overflow-hidden bg-noir-surface aspect-[4/3]">
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      objectFit="cover"
                      priority={idx < 3}
                      noWrapper
                      className="w-full h-full object-center transition-transform duration-700 ease-noir group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-6 text-center">
                      <span className="font-editorial text-2xl text-noir-ink/80">{cat.name}</span>
                    </div>
                  )}
                </Link>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 border-t border-noir-sand">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="font-editorial text-xl font-medium text-noir-ink">
                        <Link to={cat.url} className="hover:text-noir-gold transition-colors">
                          {cat.name}
                        </Link>
                      </h2>
                      {typeof cat.products_count === 'number' && cat.products_count > 0 && (
                        <span className="text-xs text-noir-muted shrink-0">
                          {cat.products_count}
                        </span>
                      )}
                    </div>

                    {subCategories.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {subCategories.slice(0, 6).map((sub) => (
                          <Link
                            key={String(sub.id)}
                            to={sub.url}
                            className="text-xs px-2.5 py-1 border border-noir-sand bg-noir-surface text-noir-ink hover:border-noir-charcoal hover:text-noir-gold transition-colors"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <Link
                    to={cat.url}
                    className="text-xs font-semibold uppercase tracking-widest text-noir-ink hover:text-noir-gold underline underline-offset-4 self-start"
                  >
                    {t('common.elements.discover', 'Discover Collection')}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
