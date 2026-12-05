import { useMemo } from 'react';
import { SallaComments } from '@salla.sa/twilight-components-react/comments';
import type { StaticPage } from '@salla.sa/twilight-theme-engine/routes/page';
import { Breadcrumb } from '@salla.sa/twilight-theme-engine/common';
import { useComments } from '@salla.sa/twilight-theme-engine/hooks/useComments';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { stripUnsafeHtml } from '@salla.sa/twilight-theme-engine/utils';
import { BlockHookSlot } from '../common';

export type PageWithType = StaticPage & { type?: string };

export interface PageSingleProps {
  page: PageWithType;
}

export function PageSingle({ page }: PageSingleProps) {
  const { t } = useTranslation();
  const { commentsKey } = useComments();

  const cleanContent = useMemo(
    () => (page.content ? stripUnsafeHtml(page.content.replace(/&nbsp;/g, ' ')) : ''),
    [page.content]
  );

  const pageWithBreadcrumbs = useMemo(() => {
    if (page.breadcrumbs && page.breadcrumbs.length > 0) return page;
    return {
      ...page,
      breadcrumbs: [
        { name: t('common.titles.home', 'Home'), url: '/' },
        { name: page.title, url: page.url || '#' },
      ],
    };
  }, [page, t]);

  if (page.type === 'customised') {
    return (
      <BlockHookSlot
        name="information_page.information_page"
        wrapper="s-information-page"
        className="!mt-0"
        scope={page.id != null ? { page_id: page.id } : undefined}
      />
    );
  }

  return (
    <div key={page.id ?? page.slug} className="container pt-4 pb-12 sm:pb-16">
      <Breadcrumb page={pageWithBreadcrumbs} />

      <div className="flex justify-center mt-4">
        <article className="content content--single-page w-full lg:w-9/12 border border-noir-sand bg-white p-6 sm:p-10">
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-noir-ink mb-6 pb-4 border-b border-noir-sand">
            {page.title}
          </h1>
          {cleanContent && (
            <div
              className="content-entry text-sm sm:text-base text-noir-ink/90 leading-8"
              dangerouslySetInnerHTML={{ __html: cleanContent }}
            />
          )}
          {page.id != null && (
            <div className="mt-8 pt-6 border-t border-noir-sand">
              <SallaComments key={commentsKey} itemId={Number(page.id)} type={'page' as never} />
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
