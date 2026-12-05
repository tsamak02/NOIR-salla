import type { CSSProperties } from 'react';
import { readOptionValue } from './themeSetting';

const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function sanitizeCssColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return HEX_COLOR.test(trimmed) ? trimmed : fallback;
}

export function buildNoirThemeStyles(settings: Record<string, unknown>): CSSProperties {
  const charcoal = sanitizeCssColor(settings.noir_primary_color, '#171717');
  const gold = sanitizeCssColor(settings.noir_secondary_color, '#AA9168');
  const bg = sanitizeCssColor(settings.noir_bg_color, '#FFFFFF');
  const surface = sanitizeCssColor(settings.noir_surface_color, '#F6F2EB');
  const ink = sanitizeCssColor(settings.noir_text_color, '#171717');
  const btnBg = sanitizeCssColor(settings.noir_button_bg_color, '#171717');
  const btnText = sanitizeCssColor(settings.noir_button_text_color, '#FFFFFF');
  const headerBg = sanitizeCssColor(settings.header_bg_color, bg);
  const headerInk = sanitizeCssColor(settings.header_text_color, ink);
  const footerBg = sanitizeCssColor(
    settings.footer_bg_color,
    settings.footer_is_dark === false ? '#F6F2EB' : '#171717'
  );
  const footerInk = sanitizeCssColor(
    settings.footer_text_color,
    settings.footer_is_dark === false ? '#171717' : '#F6F2EB'
  );

  const typographyPreset = readOptionValue(
    settings.noir_typography_preset,
    ['editorial', 'modern', 'salla'] as const,
    'editorial'
  );
  const displayFont =
    typographyPreset === 'editorial'
      ? "var(--font-main), 'Iowan Old Style', 'Palatino Linotype', Georgia, serif"
      : typographyPreset === 'modern'
        ? "var(--font-main), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        : 'var(--font-main)';

  return {
    '--noir-charcoal': charcoal,
    '--noir-ivory': '#F6F2EB',
    '--noir-sand': '#DCD1C0',
    '--noir-gold': gold,
    '--noir-white': '#FFFFFF',
    '--noir-muted': '#77736C',
    '--noir-bg': bg,
    '--noir-surface': surface,
    '--noir-ink': ink,
    '--noir-accent': gold,
    '--noir-btn-bg': btnBg,
    '--noir-btn-text': btnText,
    '--noir-header-bg': headerBg,
    '--noir-header-ink': headerInk,
    '--noir-footer-bg': footerBg,
    '--noir-footer-ink': footerInk,
    '--noir-font-display': displayFont,
    '--main-text-color': ink,
  } as CSSProperties;
}
