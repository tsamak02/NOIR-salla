import { createFileRoute } from '@tanstack/react-router';
import { Reviews } from '@salla.sa/twilight-theme-engine/routes/testimonials';
import type { ReviewsPageProps } from '@salla.sa/twilight-theme-engine/routes/testimonials';
import { withHead } from '@salla.sa/twilight-theme-engine/tanstack';
import { ReviewsPage } from '../components/store';

export const Route = createFileRoute('/{-$locale}/reviews')({
  loader: ({ params }): Promise<ReviewsPageProps> => Reviews.loader({ locale: params.locale }),
  head: withHead(Reviews),
  component: ReviewsComponent,
});

function ReviewsComponent() {
  const data: ReviewsPageProps = Route.useLoaderData();
  return <ReviewsPage {...data} />;
}
