import { memo } from 'react';
import { ProductCardSkeleton, SkeletonPulse } from '@salla.sa/twilight-theme-engine/common';

export interface ProductListSkeletonProps {
  hideFilters?: boolean;
}

export const ProductListSkeleton = memo(function ProductListSkeleton({
  hideFilters = false,
}: ProductListSkeletonProps) {
  return (
    <div className="container pt-4 pb-16" aria-hidden="true">
      <nav className="breadcrumbs py-4">
        <SkeletonPulse className="h-4 w-48" />
      </nav>

      <div className="border border-noir-sand bg-noir-surface p-6 sm:p-8 mb-8">
        <SkeletonPulse className="h-3 w-24 mb-3" />
        <SkeletonPulse className="h-8 w-56 mb-3" />
        <SkeletonPulse className="h-4 w-96 max-w-full" />
      </div>

      <div className={!hideFilters ? 'md:grid md:grid-cols-[280px_minmax(0,1fr)] gap-8' : ''}>
        {!hideFilters && (
          <div className="hidden md:block border border-noir-sand bg-noir-surface p-5 space-y-4">
            <SkeletonPulse className="h-4 w-28" />
            <SkeletonPulse className="h-24 w-full" />
            <SkeletonPulse className="h-24 w-full" />
          </div>
        )}

        <div>
          <div className="mb-6 flex justify-between items-center pb-4 border-b border-noir-sand/70">
            <SkeletonPulse className="h-5 w-28" />
            <SkeletonPulse className="h-10 w-44" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 6 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
