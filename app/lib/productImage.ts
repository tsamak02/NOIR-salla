import type { Product } from '@salla.sa/twilight-theme-engine/types';

export function hasValidImageUrl(url?: string | null): url is string {
  return Boolean(url && url.trim() !== '' && !url.includes('placeholder'));
}

export function getPrimaryImage<T extends Pick<Product, 'image'> & { thumbnail?: string | null }>(
  product: T
): { url: string | undefined; isPlaceholder: boolean } {
  const candidate = product.image?.url || product.thumbnail || undefined;
  if (!candidate) {
    return { url: undefined, isPlaceholder: true };
  }
  return {
    url: candidate,
    isPlaceholder: candidate.includes('placeholder'),
  };
}
