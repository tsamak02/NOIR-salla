import { useCallback } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

export function StoreSwitchers({ className = '' }: { className?: string }) {
  const { store } = useTwilight();
  const { t, i18n } = useTranslation();

  const hasLang = Boolean(store.settings?.is_multilingual);
  const hasCurrency = Boolean(store.settings?.currencies_enabled);
  const hasBranches = Boolean(store.scope);

  const openModal = useCallback((type: 'languages' | 'currencies') => {
    window.salla?.event?.dispatch('localization::open', { type });
  }, []);

  const openBranches = useCallback(() => {
    window.salla?.event?.dispatch('scopes::open');
  }, []);

  if (!hasLang && !hasCurrency && !hasBranches) return null;

  return (
    <div className={`flex items-center gap-3 text-xs ${className}`}>
      {hasLang && (
        <button
          type="button"
          onClick={() => openModal('languages')}
          className="inline-flex items-center gap-1 hover:text-noir-gold transition-colors uppercase"
          aria-label={t('common.elements.language', 'Language')}
        >
          <span>{i18n.language === 'ar' ? 'العربية' : 'English'}</span>
        </button>
      )}
      {hasCurrency && (
        <button
          type="button"
          onClick={() => openModal('currencies')}
          className="inline-flex items-center gap-1 hover:text-noir-gold transition-colors"
          aria-label={t('common.elements.currency', 'Currency')}
        >
          <span>{t('common.elements.currency', 'Currency')}</span>
        </button>
      )}
      {hasBranches && (
        <button
          type="button"
          onClick={openBranches}
          className="inline-flex items-center gap-1 hover:text-noir-gold transition-colors"
          aria-label={t('common.elements.branches', 'Branches')}
        >
          <span>{t('common.elements.branches', 'Branches')}</span>
        </button>
      )}
    </div>
  );
}
