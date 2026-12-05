import { memo, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { brand } from '@salla.sa/twilight-theme-engine/api/brands';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Breadcrumb, Image, Link, NoContent } from '@salla.sa/twilight-theme-engine/common';
import type { Brand, BrandsPageProps } from '@salla.sa/twilight-theme-engine/routes/brands';
import { SearchIcon } from '../icons';

const PAGES_PER_WAVE = 6;
const fetchPage = (pageNum: number) => brand.list(pageNum).catch(() => brand.list(pageNum));

async function fetchWave(from: number) {
  const settled = await Promise.allSettled(
    Array.from({ length: PAGES_PER_WAVE }, (_, i) => fetchPage(from + i))
  );
  const pages = settled.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
  return {
    items: pages.flatMap((result) => result.items),
    done: pages.length === 0 || pages.some((result) => !result.next),
  };
}

function useAllBrands(first: Brand[], next: string | null | undefined, locale: string) {
  const startPage = Number(next?.match(/[?&]page=(\d+)/)?.[1]) || 0;
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: ['brands', 'after-first-page', locale, startPage],
    queryFn: ({ pageParam }) => fetchWave(pageParam),
    initialPageParam: startPage,
    getNextPageParam: (wave, _waves, from) => (wave.done ? undefined : from + PAGES_PER_WAVE),
    enabled: startPage > 0,
    gcTime: 0,
  });

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return useMemo(() => {
    const extra = data?.pages.flatMap((wave) => wave.items) ?? [];
    return extra.length ? [...first, ...extra] : first;
  }, [first, data]);
}

function byLetter(brands: Brand[], locale: string): [string, Brand[]][] {
  const groups: Record<string, Brand[]> = {};
  for (const item of brands) {
    const key = (locale === 'ar' ? item.ar_char : item.en_char) || '#';
    (groups[key] ??= []).push(item);
  }
  return Object.entries(groups).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}

interface BrandSectionProps {
  char: string;
  brands: Brand[];
  sectionRef: (el: HTMLElement | null) => void;
}

function BrandSection({ char, brands, sectionRef }: BrandSectionProps) {
  return (
    <section
      id={`brand-section-${char}`}
      ref={sectionRef}
      className="pt-14 first:pt-8 md:first:pt-12"
    >
      <div className="flex items-center gap-4 mb-6">
        <span data-id={char} className="brand-char">
          <span className="fix-align">{char}</span>
        </span>
        <div className="bg-noir-sand h-px flex-1" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-5">
        {brands.map((item) => (
          <Link
            key={item.id}
            to={`/brands/${item.id}`}
            preload={false}
            className="brand-item group"
          >
            <div className="w-full h-24 flex items-center justify-center p-2">
              <Image
                className="max-h-full max-w-full transition-transform duration-500 ease-noir group-hover:scale-105"
                objectFit="contain"
                width={320}
                height={200}
                src={item.logo}
                alt={item.name}
                noWrapper
              />
            </div>
            <span className="mt-2 text-xs font-medium text-noir-ink text-center line-clamp-1 group-hover:text-noir-gold transition-colors">
              {item.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export const BrandsPage = memo(function BrandsPage({ page, brands, pagination }: BrandsPageProps) {
  const { t, locale } = useTranslation();
  const allBrands = useAllBrands(brands, pagination?.next, locale);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChar, setSelectedChar] = useState<string | null>(null);
  const [isSticky, setIsSticky] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const onScroll = () => setIsSticky(window.scrollY > 200);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const filteredBrands = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return allBrands;
    return allBrands.filter((item) => item.name.toLowerCase().includes(q));
  }, [allBrands, searchTerm]);

  const brandEntries = useMemo(() => byLetter(filteredBrands, locale), [filteredBrands, locale]);

  const handleBrandClick = useCallback((e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const char = e.currentTarget.dataset.id;
    if (char) {
      setSelectedChar(char);
      sectionRefs.current[char]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="container pt-4 pb-20">
      <Breadcrumb page={page} />

      <header className="border border-noir-sand bg-noir-surface p-6 sm:p-10 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="noir-eyebrow mb-2">{t('blocks.home.perfume_houses', 'Fragrance Houses')}</p>
            <h1 className="font-editorial text-2xl sm:text-4xl font-medium text-noir-ink">
              {page.title}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-noir-muted leading-relaxed">
              {t(
                'pages.brands.subtitle',
                'Explore distinguished fragrance houses and luxury ateliers curated by NOIR.'
              )}
            </p>
          </div>

          {allBrands.length > 0 && (
            <div className="relative w-full md:w-72">
              <label htmlFor="noir-brands-search" className="sr-only">
                {t('common.elements.search', 'Search')}
              </label>
              <input
                id="noir-brands-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('pages.brands.filter_placeholder', 'Search brands...')}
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

      {brandEntries.length > 0 ? (
        <>
          <div className="brands-nav-wrap">
            <ul id="brands-nav" className={`brands-nav ${isSticky ? 'is-sticky' : 'is-not-sticky'}`}>
              {brandEntries.map(([char]) => (
                <li key={char}>
                  <a
                    className={`brands-nav__item ${
                      selectedChar === char ? 'is-selected' : 'unselected'
                    }`}
                    href={`#brand-section-${char}`}
                    onClick={handleBrandClick}
                    data-id={char}
                  >
                    <span className="fix-align">{char}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="px-1 sm:px-2">
            <HookSlot name="brands:index.items.start" />
            {brandEntries.map(([char, brandGroup]) => (
              <BrandSection
                key={char}
                char={char}
                brands={brandGroup}
                sectionRef={(el) => {
                  sectionRefs.current[char] = el;
                }}
              />
            ))}
            <HookSlot name="brands:index.items.end" />
          </div>
        </>
      ) : (
        <NoContent
          icon="sicon-award-ribbon"
          message={t('pages.brands.non_brands', 'No brands found')}
          actionLabel={t('common.elements.back_home', 'Back to Home')}
          actionUrl="/"
        />
      )}
    </div>
  );
});
