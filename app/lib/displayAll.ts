export function showsDisplayAll(
  source: string | undefined,
  count: number,
  limit: number | undefined,
  next: string | null | undefined
): boolean {
  if (source !== 'latest') return true;
  return limit ? count >= limit : Boolean(next);
}
