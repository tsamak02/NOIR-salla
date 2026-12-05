import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

export interface DigitalFilesSettingsProps {
  count?: number;
  formats?: string | string[];
  download_period?: string;
  access_new_files?: boolean;
}

export function DigitalFilesSettings({
  count,
  formats,
  download_period,
  access_new_files,
}: DigitalFilesSettingsProps) {
  const { t } = useTranslation();

  if (!count && !formats && !download_period && !access_new_files) {
    return null;
  }

  const formatsDisplay = Array.isArray(formats) ? formats.join(', ') : formats || '-';

  return (
    <section className="border border-noir-sand bg-noir-surface p-5 mb-5 last:mb-0">
      <p className="noir-eyebrow mb-3">
        {t('pages.products.digital_files_title', 'Digital File Information')}
      </p>
      <ul className="space-y-3 text-sm">
        <li className="flex items-center justify-between border-b border-noir-sand/60 pb-2">
          <span className="flex items-center gap-2.5 text-noir-muted">
            <i className="sicon-page" aria-hidden="true" />
            <span>{t('pages.products.number_of_files', 'Number of Files')}</span>
          </span>
          <span className="font-medium text-noir-ink">{count || '-'}</span>
        </li>

        <li className="flex items-center justify-between border-b border-noir-sand/60 pb-2">
          <span className="flex items-center gap-2.5 text-noir-muted">
            <i className="sicon-file-archive" aria-hidden="true" />
            <span>{t('pages.products.file_formats', 'File Formats')}</span>
          </span>
          <span className="font-medium text-noir-ink">{formatsDisplay}</span>
        </li>

        <li className="flex items-center justify-between border-b border-noir-sand/60 pb-2 last:border-b-0 last:pb-0">
          <span className="flex items-center gap-2.5 text-noir-muted">
            <i className="sicon-calendar" aria-hidden="true" />
            <span>{t('pages.products.file_expiration_period', 'Access Duration')}</span>
          </span>
          <span className="font-medium text-noir-ink">{download_period || '-'}</span>
        </li>

        {access_new_files && (
          <li className="flex items-center justify-between pt-1">
            <span className="flex items-center gap-2.5 text-noir-muted">
              <i className="sicon-rotate" aria-hidden="true" />
              <span>{t('pages.products.free_access_to_new_files', 'Complimentary Future Updates')}</span>
            </span>
            <i className="sicon-check-circle text-lg text-noir-gold" aria-hidden="true" />
          </li>
        )}
      </ul>
    </section>
  );
}
