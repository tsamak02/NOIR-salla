import { describe, it, expect } from 'vitest';
import { extractIds, extractStringIds } from '../../app/lib/extractIds';
import { resolveLinkUrl, resolveSafeImageUrl } from '../../app/lib/resolveUrl';
import { extractYoutubeId } from '../../app/lib/youtube';
import { sanitizeCssColor, buildNoirThemeStyles } from '../../app/lib/themeVars';
import { readOptionValue } from '../../app/lib/themeSetting';

describe('NOIR utility libraries', () => {
  it('extractIds normalizes numeric ids from Salla arrays, dropdown objects, and single numbers', () => {
    expect(extractIds([{ id: 101 }, { value: '202' }, '303', 404])).toEqual([101, 202, 303, 404]);
    expect(extractIds('invalid')).toEqual([]);
    expect(extractIds(null)).toEqual([]);
  });

  it('extractStringIds keeps stringified ids for brand/blog/category lookups', () => {
    expect(extractStringIds([{ value: 'abc-12' }, { id: 99 }])).toEqual(['abc-12', '99']);
  });

  it('resolveLinkUrl safely extracts valid URLs and rejects unsafe schemes', () => {
    expect(resolveLinkUrl('https://noir.sa/perfumes')).toBe('https://noir.sa/perfumes');
    expect(resolveLinkUrl({ url: '/oud-collection' })).toBe('/oud-collection');
    expect(resolveLinkUrl([{ url: '/gifts' }])).toBe('/gifts');
    expect(resolveLinkUrl('javascript:alert(1)')).toBeUndefined();
    expect(resolveLinkUrl('')).toBeUndefined();
  });

  it('extractYoutubeId handles full URLs, short links, shorts, and bare 11-char IDs', () => {
    expect(extractYoutubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYoutubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYoutubeId('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYoutubeId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYoutubeId('not-a-valid-video')).toBeNull();
  });

  it('sanitizeCssColor validates hex colors and prevents CSS injection', () => {
    expect(sanitizeCssColor('#AA9168', '#171717')).toBe('#AA9168');
    expect(sanitizeCssColor('#f6f2eb', '#FFFFFF')).toBe('#f6f2eb');
    expect(sanitizeCssColor('#171717; body{display:none}', '#171717')).toBe('#171717');
    expect(sanitizeCssColor('javascript:alert(1)', '#FFFFFF')).toBe('#FFFFFF');
  });

  it('buildNoirThemeStyles maps merchant NOIR theme settings to CSS variables safely', () => {
    const cssVars = buildNoirThemeStyles({
      noir_primary_color: '#171717',
      noir_secondary_color: '#AA9168',
      noir_bg_color: '#FFFFFF',
      noir_surface_color: '#F6F2EB',
      noir_text_color: '#171717',
    } as never);

    expect(cssVars['--noir-gold']).toBe('#AA9168');
    expect(cssVars['--noir-bg']).toBe('#FFFFFF');
    expect(cssVars['--noir-surface']).toBe('#F6F2EB');
    expect(cssVars['--noir-charcoal']).toBe('#171717');
  });

  it('readOptionValue extracts enum option from string or Twilight array-object shape', () => {
    expect(readOptionValue('minimal', ['editorial', 'minimal'] as const, 'editorial')).toBe('minimal');
    expect(readOptionValue([{ value: 'minimal' }], ['editorial', 'minimal'] as const, 'editorial')).toBe('minimal');
    expect(readOptionValue('unknown', ['editorial', 'minimal'] as const, 'editorial')).toBe('editorial');
  });

  it('resolveSafeImageUrl validates HTTPS/relative/image-data URLs and rejects unsafe schemes or remote http://', () => {
    expect(resolveSafeImageUrl('https://cdn.salla.sa/logo.png')).toBe('https://cdn.salla.sa/logo.png');
    expect(resolveSafeImageUrl('/__twilight/preview/image/abc.jpg')).toBe('/__twilight/preview/image/abc.jpg');
    expect(resolveSafeImageUrl('data:image/png;base64,AAAA')).toBe('data:image/png;base64,AAAA');
    expect(resolveSafeImageUrl({ src: 'https://cdn.salla.sa/obj.webp' })).toBe('https://cdn.salla.sa/obj.webp');
    expect(resolveSafeImageUrl('javascript:alert(1)')).toBeUndefined();
    expect(resolveSafeImageUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
    expect(resolveSafeImageUrl('http://insecure.example/logo.png')).toBeUndefined();
    expect(resolveSafeImageUrl('//protocol-relative.example/x.png')).toBeUndefined();
  });
});
