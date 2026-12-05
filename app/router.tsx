import { lazy, Suspense } from 'react';
import { createRouter } from '@salla.sa/twilight-theme-engine/tanstack';
import { registry } from '@salla.sa/twilight-theme-engine';
import {
  registerHomeComponents,
  registerHomeComponentConfig,
  DefaultHomeComponents,
} from '@salla.sa/twilight-theme-engine/routes/home';
import type { ProductListLoaderData } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import { SliderSkeleton } from '@salla.sa/twilight-components-react';
import { routeTree } from './routeTree.gen';
import { registerThemeHooks } from './hooks';
import { NoirProductCard } from './components/product/NoirProductCard';
import { ProductListSkeleton } from './components/product/ProductListSkeleton';
import {
  NoirHero,
  NoirFeaturedCategories,
  NoirStoreFeatures,
  NoirFlashDiscounts,
  NoirFeaturedProducts,
  NoirBestSellers,
  NoirNewArrivals,
  NoirEditorialBanner,
  NoirSignatureCollection,
  NoirGiftCollections,
  NoirBrands,
  NoirTestimonials,
  NoirBlogSection,
  NoirYoutube,
} from './components/home';

registerThemeHooks();

const LazyProductListPage = lazy(() =>
  import('./components/product/ProductListPage').then((m) => ({ default: m.ProductListPage }))
);

function NoirProductListRoute(props: ProductListLoaderData) {
  return (
    <Suspense fallback={<ProductListSkeleton />}>
      <LazyProductListPage {...props} />
    </Suspense>
  );
}

// Component registry — only the four keys the engine resolves are used:
// `product:card`, `product:gallery`, `product:list-page`, `product:list-skeleton`.
//
// `product:card` is only honoured by the engine when a component is *overridden*
// (it checks `registry.getOriginal`), so it needs register() followed by override().
registry.register('product:card', NoirProductCard);
registry.override('product:card', NoirProductCard);
// `product:list-page` / `product:list-skeleton` are read directly via
// `registry.resolve`, so a plain register() is enough.
registry.register('product:list-page', NoirProductListRoute);
registry.register('product:list-skeleton', ProductListSkeleton);
// `product:gallery` is intentionally NOT registered: the engine default gallery stays active.

// Home components: the engine defaults are kept as-is (Salla standard sections still
// render with their own components); NOIR adds its own `noir-*` sections next to them.
registerHomeComponents({
  ...DefaultHomeComponents,
  'noir-hero': NoirHero,
  'noir-featured-categories': NoirFeaturedCategories,
  'noir-store-features': NoirStoreFeatures,
  'noir-flash-discounts': NoirFlashDiscounts,
  'noir-featured-products': NoirFeaturedProducts,
  'noir-best-sellers': NoirBestSellers,
  'noir-new-arrivals': NoirNewArrivals,
  'noir-editorial-banner': NoirEditorialBanner,
  'noir-signature-collection': NoirSignatureCollection,
  'noir-gift-collections': NoirGiftCollections,
  'noir-brands': NoirBrands,
  'noir-testimonials': NoirTestimonials,
  'noir-blog': NoirBlogSection,
  'noir-youtube': NoirYoutube,
});

registerHomeComponentConfig({
  'noir-hero': {
    renderOnMount: true,
    height: 'clamp(420px, 68vh, 680px)',
    placeholder: <SliderSkeleton />,
  },
  'noir-featured-categories': {
    height: '220px',
  },
  'noir-store-features': {
    height: '160px',
  },
  'noir-flash-discounts': {
    height: '440px',
  },
  'noir-featured-products': {
    height: '480px',
  },
  'noir-best-sellers': {
    height: '480px',
  },
  'noir-new-arrivals': {
    height: '480px',
  },
  'noir-editorial-banner': {
    height: '440px',
  },
  'noir-signature-collection': {
    height: '520px',
  },
  'noir-gift-collections': {
    height: '460px',
  },
  'noir-brands': {
    height: '220px',
  },
  'noir-testimonials': {
    height: '360px',
  },
  'noir-blog': {
    height: '480px',
  },
  'noir-youtube': {
    height: '420px',
  },
});

let clientRouter: ReturnType<typeof createRouter> | null = null;

export function getRouter() {
  if (typeof window !== 'undefined' && clientRouter) {
    return clientRouter;
  }

  const router = createRouter(routeTree);

  if (typeof window !== 'undefined') {
    clientRouter = router;
  }

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
