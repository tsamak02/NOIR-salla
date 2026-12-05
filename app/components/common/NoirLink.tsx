import type { ReactNode } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { isExternalHref } from '../../lib/resolveUrl';

export interface NoirLinkProps {
  href?: string | null;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
  onClick?: () => void;
}

export function NoirLink({ href, className, children, ariaLabel, onClick }: NoirLinkProps) {
  if (!href) {
    return (
      <span className={className} aria-label={ariaLabel}>
        {children}
      </span>
    );
  }

  if (isExternalHref(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={ariaLabel}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={href} className={className} aria-label={ariaLabel} onClick={onClick}>
      {children}
    </Link>
  );
}
