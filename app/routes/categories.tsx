import { createFileRoute } from '@tanstack/react-router';
import { getTwilightContext } from '@salla.sa/twilight-theme-engine/tanstack';
import { category } from '@salla.sa/twilight-theme-engine/api/category';
import { CategoriesPage, ProductListSkeleton } from '../components/product';

export const Route = createFileRoute('/{-$locale}/categories')({
  loader: async () => {
    const { queryClient, i18n } = getTwilightContext();
    await queryClient.ensureQueryData(category.queries.list());
    return {
      title: i18n.t('common.titles.categories') || 'Categories',
      description: i18n.t('pages.categories.directory_subtitle') || '',
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.title ?? 'Categories' },
      ...(loaderData?.description
        ? [{ name: 'description', content: loaderData.description }]
        : []),
    ],
  }),
  pendingComponent: () => <ProductListSkeleton hideFilters />,
  component: CategoriesPage,
});
