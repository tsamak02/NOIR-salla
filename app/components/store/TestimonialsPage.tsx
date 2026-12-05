import { useEffect, useState } from 'react';
import { SallaComments } from '@salla.sa/twilight-components-react/comments';
import { Breadcrumb } from '@salla.sa/twilight-theme-engine/common';
import { useComments } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { TestimonialsPageProps } from '@salla.sa/twilight-theme-engine/routes/testimonials';

const buildSortOptions = (t: (key: string, fallback?: string) => string) => [
  { id: 'latest', label: t('pages.testimonials.sort_by_date_desc', 'Latest') },
  { id: 'oldest', label: t('pages.testimonials.sort_by_date_asc', 'Oldest') },
  { id: 'top_rating', label: t('pages.testimonials.sort_by_rating_desc', 'Top rated') },
  { id: 'bottom_rating', label: t('pages.testimonials.sort_by_rating_asc', 'Low rated') },
];

export function TestimonialsPage({ page }: TestimonialsPageProps) {
  const { t } = useTranslation();
  const { commentsKey } = useComments();
  const [selectedSort, setSelectedSort] = useState(() => {
    if (typeof window === 'undefined') return 'latest';
    const params = new URLSearchParams(window.location.search);
    return params.get('sort') || 'latest';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('sort', selectedSort);
    window.history.replaceState(null, '', url.toString());
  }, [selectedSort]);

  return (
    <div className="container pt-4 pb-16">
      <Breadcrumb page={page} />

      <div className="max-w-4xl mx-auto bg-white border border-noir-sand p-6 sm:p-10 mt-2">
        <div className="mb-6 pb-5 border-b border-noir-sand flex flex-wrap justify-between items-end gap-4">
          <div>
            <p className="noir-eyebrow mb-1.5">
              {t('blocks.home.testimonials', 'Customer Reviews')}
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-noir-ink">
              {page.title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <label
              className="hidden sm:block text-xs font-medium text-noir-muted whitespace-nowrap"
              htmlFor="testimonials-filter"
            >
              {t('pages.categories.sorting', 'Sort by')}
            </label>
            <select
              id="testimonials-filter"
              className="form-input !h-10 !w-auto min-w-[160px] pe-9 text-xs sm:text-sm"
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
            >
              {buildSortOptions((key, fallback) => t(key, fallback ?? key)).map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <SallaComments
          key={`${selectedSort}-${commentsKey}`}
          testimonials
          itemId={undefined as never}
          sort={selectedSort}
        />
      </div>
    </div>
  );
}
