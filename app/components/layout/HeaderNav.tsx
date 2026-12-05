import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { menu } from '@salla.sa/twilight-theme-engine/api/menu';
import type { MenuItem } from '@salla.sa/twilight-theme-engine/types';
import { pruneUntitled } from '../../lib/menuOverflow';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { useScrollLock } from '../../hooks/useScrollLock';
import { ChevronEndIcon, ChevronStartIcon, CloseIcon } from '../icons';
import { StoreSwitchers } from '../common';

export interface HeaderNavProps {
  open: boolean;
  onClose: () => void;
  showSwitchers?: boolean;
}

const NO_ITEMS: MenuItem[] = [];

export function HeaderNav({ open, onClose, showSwitchers = true }: HeaderNavProps) {
  const { t } = useTranslation();
  const panelRef = useRef<HTMLDivElement>(null);
  const { data: rawItems = NO_ITEMS } = useQuery(menu.queries.header());
  const rootItems = useMemo(() => pruneUntitled(rawItems), [rawItems]);

  const [stack, setStack] = useState<MenuItem[]>([]);

  useScrollLock(open);
  useDialogFocus(panelRef, open);

  useEffect(() => {
    if (!open) {
      setStack([]);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const currentParent = stack[stack.length - 1];
  const visibleItems = currentParent?.children?.length ? currentParent.children : rootItems;

  return (
    <>
      <div className="noir-drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t('common.elements.menu', 'Menu')}
        className="noir-drawer-panel"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-noir-sand">
          {currentParent ? (
            <button
              type="button"
              onClick={() => setStack((s) => s.slice(0, -1))}
              className="inline-flex items-center gap-2 text-sm font-semibold text-noir-ink hover:text-noir-gold"
            >
              <ChevronStartIcon className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              <span>{currentParent.title}</span>
            </button>
          ) : (
            <span className="noir-eyebrow">{t('common.elements.categories', 'Categories')}</span>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.elements.close', 'Close')}
            className="w-10 h-10 inline-flex items-center justify-center text-noir-ink hover:text-noir-gold"
          >
            <CloseIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 py-4" aria-label={t('common.elements.menu', 'Menu')}>
          <ul className="divide-y divide-noir-sand/60">
            {currentParent && (
              <li>
                <Link
                  to={currentParent.url}
                  onClick={onClose}
                  className="flex items-center justify-between py-3.5 text-sm font-semibold text-[#755E3B]"
                >
                  <span>{t('common.elements.view_all', 'View All')} — {currentParent.title}</span>
                </Link>
              </li>
            )}

            {visibleItems.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              return (
                <li key={`${String(item.id)}-${item.url}`} className="py-1">
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      to={item.url}
                      onClick={onClose}
                      className="flex-1 flex items-center gap-3 py-3 text-[15px] font-medium text-noir-ink hover:text-noir-gold"
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt=""
                          width={40}
                          height={40}
                          loading="lazy"
                          className="w-10 h-10 object-cover border border-noir-sand shrink-0"
                        />
                      )}
                      <span>{item.title}</span>
                    </Link>

                    {hasChildren && (
                      <button
                        type="button"
                        onClick={() => setStack((s) => [...s, item])}
                        aria-label={item.title ?? ''}
                        className="w-11 h-11 inline-flex items-center justify-center text-noir-muted hover:text-noir-ink"
                      >
                        <ChevronEndIcon className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        {showSwitchers && (
          <div className="px-5 py-4 border-t border-noir-sand bg-noir-surface">
            <StoreSwitchers className="justify-between" />
          </div>
        )}
      </aside>
    </>
  );
}
