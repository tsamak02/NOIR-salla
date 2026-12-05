import {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
  type FormEvent,
  type ChangeEvent,
} from 'react';
import { SallaFilters } from '@salla.sa/twilight-components-react/filters';
import { ItemsList, ReviewItemSkeleton } from '@salla.sa/twilight-components-react';
import { HookSlot, useStore } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useNavigate, useLocation, useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { availableSortIds, sortOptions } from '@salla.sa/twilight-theme-engine/utils/sort-options';
import { onSallaEvent, stripUnsafeHtml } from '@salla.sa/twilight-theme-engine/utils';
import { Drawer } from '@salla.sa/twilight-theme-engine/drawer';
import {
  Breadcrumb,
  NoContent,
  ProductCardSkeleton,
  Image,
  Link,
  RenderWhenVisible,
} from '@salla.sa/twilight-theme-engine/common';
import { Testimonials, useReorderButtons } from '@salla.sa/twilight-theme-engine/home';
import { ProductCard } from '@salla.sa/twilight-theme-engine/product';
import { product, parseNextPageToken } from '@salla.sa/twilight-theme-engine/api/product';
import {
  useAppliedFilters,
  type ProductListLoaderData,
} from '@salla.sa/twilight-theme-engine/routes/product-listing';
import type { Brand } from '@salla.sa/twilight-theme-engine/routes/brands';
import type { Category, Product } from '@salla.sa/twilight-theme-engine/types';
import { readOptionValue } from '../../lib/themeSetting';
import { CloseIcon, SearchIcon } from '../icons';

const FILTERED_PRODUCT_IMAGE_SIZES = '(min-width: 1024px) 24vw, (min-width: 640px) 33vw, 50vw';

export function ProductListPage({
  page,
  source,
  query,
  products,
  pagination,
  filters,
}: ProductListLoaderData) {
  const { t } = useTranslation();
  const store = useStore();
  const { theme } = useTwilight();
  const navigate = useNavigate();
  const location = useLocation();

  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const showBreadcrumbs = settings.product_index_show_breadcrumbs !== false;
  const showDescription = settings.product_list_show_description !== false;
  const filtersAllowedByTheme = settings.product_list_show_filters !== false;
  const desktopColumns = readOptionValue(settings.product_list_columns, ['3', '4'] as const, '3');
  const mobileColumns = readOptionValue(settings.mobile_product_columns, ['2', '1'] as const, '2');

  const selectedSort = query.sort;
  const [filtersOpen, setFiltersOpen] = useState(false);

  const isCategory = source.type === 'categories';
  const category = isCategory ? (source.entity as Category | undefined) : null;
  const subCategories = useMemo(
    () => (category?.sub_categories?.length ? category.sub_categories : category?.items ?? []),
    [category]
  );

  const isBrand = source.type === 'brands';
  const brand = isBrand ? (source.entity as Brand | undefined) : null;
  const isSearch = source.type === 'search';
  const isReorder = source.type === 'reorder';
  useReorderButtons(isReorder);

  const [searchInput, setSearchInput] = useState(() => (isSearch ? source.value ?? '' : ''));
  useEffect(() => {
    if (isSearch) {
      setSearchInput(source.value ?? '');
    }
  }, [isSearch, source.value]);

  const showFilters = Boolean(
    query.filters && store?.settings?.product?.filters && filtersAllowedByTheme
  );

  const sortIds = availableSortIds(source.type, store?.settings?.product?.sort_options);
  const sortOptionsWithTrans = useMemo(
    () => sortOptions(selectedSort, (key, fallback) => t(key, fallback), sortIds),
    [selectedSort, t, sortIds]
  );
  const shownSort = sortOptionsWithTrans.some((option) => option.is_selected) ? selectedSort : '';

  const {
    filters: appliedFilters,
    page: filteredPage,
    lastPage,
    status: filterStatus,
    retry: retryFilters,
  } = useAppliedFilters(source, selectedSort, showFilters);

  const shownPage = filterStatus === 'ready' ? filteredPage : lastPage;
  const shownProducts =
    filterStatus === 'error'
      ? []
      : filterStatus === 'idle'
        ? products
        : (shownPage?.items ?? products);
  const shownNext =
    filterStatus === 'idle'
      ? pagination?.next
      : filterStatus === 'ready'
        ? filteredPage?.next
        : null;
  const filteredKey =
    filterStatus === 'idle'
      ? ''
      : `-${filterStatus}${filterStatus === 'ready' ? JSON.stringify(appliedFilters) : ''}`;

  useEffect(() => {
    const handleFiltersChanged = () => setFiltersOpen(false);
    return onSallaEvent('salla-filters::changed', handleFiltersChanged);
  }, []);

  const handleSortChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const newSort = event.target.value;
      const params = new URLSearchParams(location.searchStr);
      params.set('sort', newSort);
      params.delete('page');
      navigate(`${location.pathname}?${params.toString()}`);
    },
    [navigate, location.pathname, location.searchStr]
  );

  const handleSearchSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const q = searchInput.trim();
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (shownSort) params.set('sort', shownSort);
      const qs = params.toString();
      navigate(qs ? `/search?${qs}` : '/search');
    },
    [navigate, searchInput, shownSort]
  );

  const listKey = `${source.type}:${source.value ?? ''}`;
  const nextCursorRef = useRef<string | null>(shownNext ?? null);
  useEffect(() => {
    nextCursorRef.current = shownNext ?? null;
  }, [shownNext]);

  const loader = useCallback(async () => {
    const { cursor, page: nextPage } = parseNextPageToken(nextCursorRef.current);
    const result = await product.list({
      source: source.type,
      sourceValue: source.value,
      ...(cursor && { cursor }),
      ...(nextPage !== undefined && { page: nextPage }),
      sort: selectedSort,
      ...(appliedFilters && { filterable: true, filters: appliedFilters }),
    });

    nextCursorRef.current = result.next;
    window.salla?.event?.dispatch?.('products::fetched', { result, source });
    return result;
  }, [source, selectedSort, appliedFilters]);

  const cleanCategoryDesc = useMemo(
    () => (category?.description ? stripUnsafeHtml(category.description) : ''),
    [category?.description]
  );
  const cleanBrandDesc = useMemo(
    () => (brand?.description ? stripUnsafeHtml(brand.description) : ''),
    [brand?.description]
  );

  const gridColumnsClass = [
    mobileColumns === '1' ? 'grid-cols-1' : 'grid-cols-2',
    desktopColumns === '4' ? 'sm:grid-cols-3 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3',
  ].join(' ');

  const sourceEyebrow = isCategory
    ? t('common.titles.categories', 'Categories')
    : isBrand
      ? t('common.titles.brands', 'Brands')
      : isSearch
        ? t('common.titles.search', 'Search')
        : source.type === 'offers'
          ? t('blocks.home.flash_discounts', 'Offers')
          : source.type === 'sales'
            ? t('blocks.home.best_sellers', 'Best Sellers')
            : source.type === 'tags'
              ? t('pages.categories.tagged_products', 'Curated Tag')
              : t('common.titles.products', 'Collection');

  const emptyMessage = isSearch
    ? source.value
      ? t('pages.products.no_search_results', 'No products match your search query.')
      : t('pages.products.enter_search_query', 'Type a fragrance name, note, or keyword to search.')
    : t('pages.categories.no_products', 'No products found in this category');

  return (
    <div
      key={listKey}
      className="container pt-4 pb-14 sm:pb-20"
      data-source={isReorder ? 'reorder' : source.type}
    >
      {showBreadcrumbs && <Breadcrumb page={page} />}

      {/* Category Editorial Header (Name, Image, Description & Sub-categories) */}
      {isCategory && category && (
        <header className="noir-listing-hero border border-noir-sand bg-noir-surface mb-8 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div
              className={`p-6 sm:p-8 lg:p-10 flex flex-col justify-center ${
                category.image ? 'lg:col-span-8' : 'lg:col-span-12'
              }`}
            >
              <p className="noir-eyebrow mb-2">{sourceEyebrow}</p>
              <h1
                className="font-editorial text-2xl sm:text-4xl font-medium text-noir-ink leading-tight"
                id="page-main-title"
              >
                {category.name}
              </h1>

              {showDescription && cleanCategoryDesc && (
                <div
                  className="mt-3 text-sm text-noir-muted leading-relaxed max-w-2xl content-entry"
                  dangerouslySetInnerHTML={{ __html: cleanCategoryDesc }}
                />
              )}

              {subCategories.length > 0 && (
                <nav
                  aria-label={t('pages.categories.subcategories', 'Subcategories')}
                  className="mt-5 flex flex-wrap gap-2"
                >
                  {subCategories.map((sub) => (
                    <Link
                      key={String(sub.id)}
                      to={sub.url}
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium border border-noir-sand bg-white text-noir-ink hover:border-noir-charcoal hover:text-noir-gold transition-colors"
                    >
                      <span>{sub.name}</span>
                      {typeof sub.products_count === 'number' && sub.products_count > 0 && (
                        <span className="text-[11px] text-noir-muted">({sub.products_count})</span>
                      )}
                    </Link>
                  ))}
                </nav>
              )}
            </div>

            {category.image && (
              <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-s border-noir-sand bg-white min-h-[180px] max-h-[280px] overflow-hidden">
                <Image
                  src={category.image}
                  alt={category.name}
                  objectFit="cover"
                  priority
                  noWrapper
                  className="w-full h-full object-center"
                />
              </div>
            )}
          </div>
        </header>
      )}

      {/* Brand Editorial Header */}
      {isBrand && brand && (
        <header className="mb-8 border border-noir-sand bg-noir-surface overflow-hidden">
          {brand.banner && (
            <div className="w-full max-h-[260px] overflow-hidden border-b border-noir-sand bg-white">
              <Image
                width={1200}
                height={300}
                className="w-full h-full object-cover"
                src={brand.banner}
                alt={brand.name}
                priority
                noWrapper
              />
            </div>
          )}
          <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-start">
            {brand.logo && (
              <div className="w-36 h-24 shrink-0 border border-noir-sand bg-white p-3 flex items-center justify-center">
                <Image
                  className="max-h-full max-w-full"
                  objectFit="contain"
                  src={brand.logo}
                  alt={brand.name}
                  aspectRatio="5/3"
                  noWrapper
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="noir-eyebrow mb-1.5">{sourceEyebrow}</p>
              <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-noir-ink mb-2" id="page-main-title">
                {brand.name}
              </h1>
              {showDescription && cleanBrandDesc && (
                <div
                  className="text-sm text-noir-muted leading-relaxed content-entry"
                  dangerouslySetInnerHTML={{ __html: cleanBrandDesc }}
                />
              )}
            </div>
          </div>
        </header>
      )}

      {/* Generic / Search / Offers / Latest / Best-Sellers Header */}
      {!isCategory && !isBrand && (
        <header className="mb-7 pb-6 border-b border-noir-sand">
          <p className="noir-eyebrow mb-2">{sourceEyebrow}</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <h1 className="font-editorial text-2xl sm:text-4xl font-medium text-noir-ink" id="page-main-title">
              {page.title}
            </h1>

            {isSearch && (
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-stretch gap-2 w-full md:max-w-md"
                role="search"
                aria-label={t('common.elements.search', 'Search')}
              >
                <label htmlFor="noir-search-page-input" className="sr-only">
                  {t('common.elements.search', 'Search')}
                </label>
                <input
                  id="noir-search-page-input"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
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
            )}
          </div>
        </header>
      )}

      <HookSlot name="product:list.start" />

      <div className={showFilters ? 'md:grid md:grid-cols-[280px_minmax(0,1fr)] gap-8 items-start' : ''}>
        {showFilters && (
          <aside
            aria-label={t('pages.categories.filters', 'Filters')}
            className="hidden md:block md:sticky md:top-24 border border-noir-sand bg-noir-surface p-5"
          >
            <h2 className="noir-eyebrow mb-4 pb-3 border-b border-noir-sand">
              {t('pages.categories.filters', 'Filters')}
            </h2>
            <SallaFilters id="filters-menu" filters={filters as never} />
          </aside>
        )}

        <div className="min-w-0">
          {/* Toolbar: Results Count + Mobile Filter Trigger + Sort */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-noir-sand/70">
            <div className="flex items-center gap-3">
              {showFilters && (
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="filters-trigger md:hidden noir-btn noir-btn--outline !min-h-[40px] !py-1.5 !px-3.5 text-xs"
                >
                  <i className="sicon-filter text-base" aria-hidden="true" />
                  <span>{t('pages.categories.filters', 'Filters')}</span>
                </button>
              )}

              <p className="text-xs text-noir-muted">
                {shownProducts.length > 0
                  ? t('pages.categories.showing_count', 'Showing :count items').replace(
                      ':count',
                      String(shownProducts.length)
                    )
                  : ''}
              </p>
            </div>

            {sortOptionsWithTrans.length > 0 && (
              <div className="flex items-center gap-3 ms-auto">
                <label
                  className="text-xs font-medium text-noir-muted whitespace-nowrap"
                  htmlFor="product-sort"
                >
                  {t('pages.categories.sorting', 'Sort By')}
                </label>
                <select
                  id="product-sort"
                  className="form-input !h-10 !w-auto min-w-[170px] pe-9 text-xs sm:text-sm"
                  value={shownSort}
                  onChange={handleSortChange}
                >
                  {shownSort === '' && (
                    <option value="" disabled hidden>
                      {t('pages.categories.sorting', 'Sort By')}
                    </option>
                  )}
                  {sortOptionsWithTrans.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <HookSlot name="product:list.items.start" />

          <div
            className={`min-h-[360px] transition-opacity duration-200${
              filterStatus === 'loading' ? ' opacity-60' : ''
            }`}
            aria-busy={filterStatus === 'loading'}
          >
            {filterStatus === 'error' ? (
              <div className="no-content-placeholder my-6">
                <i className="sicon-shopping-bag icon" aria-hidden="true" />
                <p>{t('common.errors.error_occurred', 'Something went wrong')}</p>
                <button type="button" className="noir-btn noir-btn--outline" onClick={retryFilters}>
                  {t('common.elements.try_again', 'Try Again')}
                </button>
              </div>
            ) : (
              <ItemsList<Product>
                key={`${listKey}-${selectedSort}${filteredKey}`}
                resetKey={`${listKey}-${selectedSort}${filteredKey}`}
                items={shownProducts}
                loader={loader}
                mode={shownNext ? 'infinite' : 'static'}
                pageUrl={location.pathname + location.searchStr}
                className="s-products-list flex-1 min-w-0"
                itemsClassName={`grid gap-4 sm:gap-6 ${gridColumnsClass}`}
                skeleton={<ProductCardSkeleton />}
                skeletonType="item"
                skeletonCount={8}
                empty={
                  <NoContent
                    icon="sicon-shopping-bag"
                    message={emptyMessage}
                    actionLabel={t('common.elements.continue_shopping', 'Continue Shopping')}
                    actionUrl={isSearch ? '/products' : '/'}
                  />
                }
                t={(key, fallback) => t(key, fallback || key)}
              >
                {(items) =>
                  items.map((prod, idx) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      index={idx}
                      imagePriority={idx < 4}
                      sizes={showFilters ? FILTERED_PRODUCT_IMAGE_SIZES : undefined}
                    />
                  ))
                }
              </ItemsList>
            )}
          </div>

          <HookSlot name="product:list.items.end" />
        </div>
      </div>

      {showFilters && (
        <Drawer isOpen={filtersOpen} onClose={() => setFiltersOpen(false)} size="md">
          <div className="p-5 bg-noir-surface min-h-full">
            <div className="flex justify-between items-center pb-4 mb-4 border-b border-noir-sand">
              <h3 className="font-editorial text-lg font-medium text-noir-ink">
                {t('pages.categories.filters', 'Filters')}
              </h3>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label={t('common.elements.close', 'Close')}
                className="w-9 h-9 inline-flex items-center justify-center border border-noir-sand bg-white text-noir-ink hover:border-noir-charcoal"
              >
                <CloseIcon className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <SallaFilters id="filters-menu-mobile" filters={filters as never} />
          </div>
        </Drawer>
      )}

      {isCategory && store?.settings?.category?.testimonial_enabled && (
        <div className="mt-12">
          <RenderWhenVisible placeholder={<ReviewItemSkeleton />}>
            <Testimonials data={{}} />
          </RenderWhenVisible>
        </div>
      )}

      <HookSlot name="product:list.end" />
    </div>
  );
}
