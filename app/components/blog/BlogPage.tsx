import { SallaSlider } from '@salla.sa/twilight-components-react/slider';
import { HookSlot, useDate } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Breadcrumb, Image, Link, NoContent } from '@salla.sa/twilight-theme-engine/common';
import type { BlogPageProps } from '@salla.sa/twilight-theme-engine/routes/blog';
import { BlogArticleCard, BlogListLayout } from './BlogShared';

export function BlogPage({
  page,
  categories = [],
  articles = [],
  slides = [],
}: BlogPageProps) {
  const { t } = useTranslation();
  const { format: formatDate } = useDate();

  return (
    <div className="container pt-4 pb-16 sm:pb-24">
      <Breadcrumb page={page} />

      <BlogListLayout categories={categories}>
        <HookSlot name="blog:start" />

        {slides.length > 0 && (
          <SallaSlider
            id="blog-home-slider"
            type="blog"
            autoPlay
            autoHeight
            showControls={false}
            pagination
            className="blog-slider block border border-noir-sand overflow-hidden mb-8"
            sliderConfig={{ watchOverflow: true }}
          >
            <div slot="items">
              {slides.map((article, index) => (
                <div
                  key={article.id}
                  className="swiper-slide has-overlay blog-slider__slide h-[300px] md:h-[400px] relative bg-noir-surface flex justify-center"
                >
                  <Image
                    className="object-cover h-full w-full"
                    src={article.image}
                    alt={article.name}
                    aspectRatio="3/1"
                    priority={index === 0}
                    noWrapper
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                  <div className="absolute z-10 bottom-0 inset-x-0 p-6 sm:p-10">
                    <div className="blog-slider__content relative max-w-2xl text-white">
                      <div className="mb-2.5 flex flex-wrap items-center gap-4 text-xs text-white/85">
                        {article.created_at && (
                          <span className="inline-flex items-center gap-1.5">
                            <i className="sicon-calendar-date" aria-hidden="true" />
                            <span>{formatDate(article.created_at)}</span>
                          </span>
                        )}
                        {article.author?.name && (
                          <Link
                            to={article.author.url || '#'}
                            className="inline-flex items-center gap-1.5 hover:underline"
                          >
                            <i className="sicon-user" aria-hidden="true" />
                            <span>{article.author.name}</span>
                          </Link>
                        )}
                      </div>

                      <h2 className="font-editorial text-xl sm:text-3xl font-medium leading-snug mb-2">
                        <Link to={article.url} className="hover:text-noir-sand transition-colors">
                          {article.name}
                        </Link>
                      </h2>

                      {article.description && (
                        <p className="line-clamp-2 text-sm text-white/85">{article.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </SallaSlider>
        )}

        <header className={slides.length > 0 ? 'sr-only' : 'mb-7 pb-5 border-b border-noir-sand'}>
          <p className="noir-eyebrow mb-1.5">{t('blocks.home.editorial_journal', 'The Journal')}</p>
          <h1 className="font-editorial text-2xl sm:text-4xl font-medium text-noir-ink">
            {t('blocks.footer.blog', 'Blog')}
          </h1>
        </header>

        {articles.length > 0 ? (
          <>
            <HookSlot name="blog:items.start" />
            <div className="grid md:grid-cols-2 gap-6">
              {articles.map((article, idx) => (
                <BlogArticleCard key={article.id} article={article} priority={idx < 2} />
              ))}
            </div>
            <HookSlot name="blog:items.end" />
          </>
        ) : (
          !slides.length && (
            <NoContent
              icon="sicon-inbox"
              message={t('pages.blog_categories.no_articles', 'No articles published yet.')}
              actionLabel={t('common.elements.back_home', 'Back to Home')}
              actionUrl="/"
            />
          )
        )}

        <HookSlot name="blog:end" />
      </BlogListLayout>
    </div>
  );
}
