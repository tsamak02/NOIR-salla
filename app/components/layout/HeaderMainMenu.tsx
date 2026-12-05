import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import { menu } from '@salla.sa/twilight-theme-engine/api/menu';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import type { MenuItem } from '@salla.sa/twilight-theme-engine/types';
import { NoirProductCard } from '../product';
import {
  MORE_MENU_ATTR,
  MORE_MENU_ID,
  fitCount,
  menuProductIds,
  panelColumns,
  pruneUntitled,
  splitMenu,
} from '../../lib/menuOverflow';
import { readOptionValue } from '../../lib/themeSetting';
import { ChevronDownIcon } from '../icons';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const NO_ITEMS: MenuItem[] = [];

interface Measured {
  key: string;
  widths: number[];
  more: number;
  gap: number;
}

function menuKey(items: MenuItem[]): string {
  const text = items
    .map((item) => `${String(item.id)}:${item.title ?? ''}:${item.children?.length ? 1 : 0}`)
    .join('|');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return `${items.length}-${(hash >>> 0).toString(36)}`;
}

const preventJump = (event: MouseEvent<HTMLAnchorElement>) => event.preventDefault();

export function HeaderMainMenu() {
  const { theme } = useTwilight();
  const { t } = useTranslation();
  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const menuStyle = readOptionValue(
    settings.header_menu_style,
    ['single-line', 'wrapped', 'drawer-only'] as const,
    'single-line'
  );

  const { data: rawItems = NO_ITEMS } = useQuery(menu.queries.header());
  const items = useMemo(() => pruneUntitled(rawItems), [rawItems]);

  if (menuStyle === 'drawer-only' || !items.length) {
    return null;
  }

  if (menuStyle === 'wrapped') {
    return (
      <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
        <MenuItems items={items} root />
      </ul>
    );
  }

  return <OneLineMenu items={items} moreTitle={t('common.elements.more', 'More')} />;
}

function OneLineMenu({ items, moreTitle }: { items: MenuItem[]; moreTitle: string }) {
  const key = useMemo(() => menuKey(items), [items]);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const probeRef = useRef<HTMLLIElement>(null);
  const [measured, setMeasured] = useState<Measured | null>(null);
  const [available, setAvailable] = useState(0);

  const current = measured?.key === key ? measured : null;
  const fit = current ? fitCount(current.widths, available, current.more, current.gap) : items.length;
  const shown = useMemo(() => (current ? splitMenu(items, fit, moreTitle) : items), [
    current,
    items,
    fit,
    moreTitle,
  ]);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const list = listRef.current;
    if (current || !root || !list || !items.length) return;
    const width = root.clientWidth;
    setAvailable(width);
    if (width === 0) return;
    const lis = list.querySelectorAll<HTMLElement>(':scope > li');
    setMeasured({
      key,
      widths: Array.from(lis, (li) => li.getBoundingClientRect().width),
      more: probeRef.current?.getBoundingClientRect().width ?? 56,
      gap: parseFloat(getComputedStyle(list).columnGap) || 24,
    });
  }, [current, items, key, available]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setAvailable(root.clientWidth));
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef} className="relative w-full">
      <ul
        ref={listRef}
        className={`flex items-center justify-center gap-6 ${current ? '' : 'overflow-hidden'}`}
      >
        <MenuItems items={shown} root />
      </ul>
      <ul
        className="pointer-events-none invisible absolute top-0 inset-inline-start-0 flex items-center gap-6"
        aria-hidden="true"
      >
        <li ref={probeRef} className="inline-flex items-center gap-1 py-3.5 text-sm font-medium">
          <span>{moreTitle}</span>
          <ChevronDownIcon className="w-3.5 h-3.5" />
        </li>
      </ul>
    </div>
  );
}

function MenuItems({ items, root }: { items: MenuItem[]; root: boolean }) {
  return (
    <>
      {items.map((item) => (
        <MenuEntry key={`${String(item.id)}-${item.url}`} item={item} root={root} />
      ))}
    </>
  );
}

function MenuEntry({ item, root }: { item: MenuItem; root: boolean }) {
  const children = item.children ?? [];
  const hasChildren = children.length > 0;
  const productIds = hasChildren ? menuProductIds(item) : [];
  const isMega = productIds.length > 0 || (root && children.some((c) => Boolean(c.image || c.children?.length)));
  const isMore = item.id === MORE_MENU_ID;

  const [open, setOpen] = useState(false);
  const [hasOpenedOnce, setHasOpenedOnce] = useState(false);

  const handleOpen = () => {
    setOpen(true);
    setHasOpenedOnce(true);
  };

  if (!root) {
    return (
      <li className="space-y-1.5">
        <Link
          to={item.url}
          {...(item.target && item.target !== '_self'
            ? { target: item.target, rel: 'noopener noreferrer' }
            : {})}
          className="inline-flex items-center gap-2.5 text-sm text-noir-ink hover:text-noir-gold transition-colors py-1"
        >
          {item.image && (
            <img
              src={item.image}
              alt=""
              width={28}
              height={28}
              loading="lazy"
              className="w-7 h-7 object-cover border border-noir-sand shrink-0"
            />
          )}
          <span className={hasChildren ? 'font-semibold' : ''}>{item.title}</span>
        </Link>
        {hasChildren && (
          <ul className="ps-3 border-s border-noir-sand space-y-1">
            <MenuItems items={children} root={false} />
          </ul>
        )}
      </li>
    );
  }

  const columns = panelColumns(children.length);

  return (
    <li
      className={isMega ? 'static' : 'relative'}
      {...(isMore ? { [MORE_MENU_ATTR]: 'true' } : {})}
      onMouseEnter={() => hasChildren && handleOpen()}
      onMouseLeave={() => hasChildren && setOpen(false)}
      onFocus={() => hasChildren && handleOpen()}
    >
      {isMore ? (
        <a
          href="#"
          role="button"
          aria-haspopup="true"
          aria-expanded={open}
          onClick={preventJump}
          className="noir-nav-link"
        >
          <span>{item.title}</span>
          <ChevronDownIcon className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
        </a>
      ) : (
        <Link
          to={item.url}
          {...(item.target && item.target !== '_self'
            ? { target: item.target, rel: 'noopener noreferrer' }
            : {})}
          className="noir-nav-link"
        >
          <span>{item.title}</span>
          {hasChildren && (
            <ChevronDownIcon className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
          )}
        </Link>
      )}

      {hasChildren && open && (
        isMega ? (
          <div className="noir-mega-panel py-8">
            <div className="container grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className={productIds.length ? 'lg:col-span-5' : 'lg:col-span-9'}>
                <ul
                  className="grid gap-x-6 gap-y-4"
                  style={{
                    gridTemplateColumns: `repeat(${Math.max(2, columns)}, minmax(0, 1fr))`,
                  } as CSSProperties}
                >
                  <MenuItems items={children} root={false} />
                </ul>
              </div>

              {productIds.length > 0 && hasOpenedOnce && (
                <div className="lg:col-span-7">
                  <MegaProducts ids={productIds} />
                </div>
              )}

              {!productIds.length && item.image && (
                <div className="lg:col-span-3">
                  <Link to={item.url} className="block overflow-hidden border border-noir-sand">
                    <img
                      src={item.image}
                      alt={item.title ?? ''}
                      width={400}
                      height={300}
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="absolute top-full inset-inline-start-0 z-[70] min-w-[230px] bg-white border border-noir-sand p-4 shadow-dropdown">
            <ul className="space-y-2">
              <MenuItems items={children} root={false} />
            </ul>
          </div>
        )
      )}
    </li>
  );
}

function MegaProducts({ ids }: { ids: number[] }) {
  const { data } = useQuery(
    product.queries.list({ source: 'selected', sourceValue: ids.slice(0, 4), perPage: 4 })
  );
  const products = data?.items ?? [];
  if (!products.length) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {products.slice(0, 3).map((item) => (
        <NoirProductCard key={item.id} product={item} withoutAddButton />
      ))}
    </div>
  );
}
