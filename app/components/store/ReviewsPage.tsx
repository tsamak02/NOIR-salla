import { SallaReviewsPage } from '@salla.sa/twilight-components-react/reviews-page';
import { Breadcrumb } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { ReviewsPageProps } from '@salla.sa/twilight-theme-engine/routes/testimonials';

export function ReviewsPage({ page }: ReviewsPageProps) {
  const { t } = useTranslation();

  return (
    <div className="container pt-4 pb-16">
      <Breadcrumb page={page} />

      <div className="max-w-4xl mx-auto bg-white border border-noir-sand p-6 sm:p-10 mt-2">
        <header className="mb-6 pb-5 border-b border-noir-sand">
          <p className="noir-eyebrow mb-1.5">
            {t('blocks.home.testimonials', 'Verified Reviews')}
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-noir-ink">
            {page.title}
          </h1>
        </header>

        <SallaReviewsPage />
      </div>
    </div>
  );
}
