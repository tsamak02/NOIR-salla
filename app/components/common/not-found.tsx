import { useState, type FormEvent } from 'react';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useNavigate } from '@salla.sa/twilight-theme-engine/providers';
import { useProductShortLink } from '../../hooks/useProductShortLink';
import { SearchIcon } from '../icons';
import { NoirLink } from './NoirLink';

export function NoirNotFoundPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const resolvingShortLink = useProductShortLink();
  const [query, setQuery] = useState('');

  if (resolvingShortLink) return null;

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
      return;
    }
    window.salla?.event?.dispatch('search::open');
  };

  return (
    <section
      className="noir-home-section bg-noir-surface border-b border-noir-sand"
      aria-labelledby="noir-404-title"
    >
      <div className="container">
        <HookSlot name="notfound:start" />

        <div className="max-w-2xl mx-auto border border-noir-sand bg-white px-6 py-12 sm:px-12 sm:py-16 text-center">
          <p className="noir-eyebrow mb-3" data-testid="error-code">
            404
          </p>

          <p className="font-editorial text-6xl sm:text-7xl font-medium text-noir-charcoal tracking-tight leading-none mb-5">
            404
          </p>

          <h1
            id="noir-404-title"
            className="font-editorial text-2xl sm:text-3xl font-medium text-noir-ink mb-3"
          >
            {t('common.errors.404', 'Page Not Found')}
          </h1>

          <p className="text-sm sm:text-base text-noir-muted leading-relaxed max-w-md mx-auto mb-8">
            {t(
              'pages.not_found.description',
              'The fragrance or page you are looking for may have moved or is no longer available.'
            )}
          </p>

          <HookSlot name="notfound:content" />

          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-md mx-auto mb-8"
            role="search"
            aria-label={t('common.elements.search', 'Search')}
          >
            <label htmlFor="noir-404-search" className="sr-only">
              {t('common.elements.search', 'Search')}
            </label>
            <input
              id="noir-404-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                'common.elements.search_placeholder',
                'Search fragrance, oud, or collection...'
              )}
              className="form-input flex-1"
            />
            <button type="submit" className="noir-btn shrink-0">
              <SearchIcon className="w-4 h-4" aria-hidden="true" />
              <span>{t('common.elements.search', 'Search')}</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-noir-sand/70">
            <NoirLink href="/" className="noir-btn">
              {t('common.elements.back_home', 'Back to Home')}
            </NoirLink>
            <NoirLink href="/categories" className="noir-btn noir-btn--outline">
              {t('common.elements.all_categories', 'All Categories')}
            </NoirLink>
            <NoirLink href="/products" className="noir-btn noir-btn--ivory">
              {t('common.titles.products', 'Products')}
            </NoirLink>
          </div>
        </div>

        <HookSlot name="notfound:end" />
      </div>
    </section>
  );
}

export { NoirNotFoundPage as NotFoundPage };
export default NoirNotFoundPage;
