export function extractIds(input: unknown): number[] {
  if (!input) return [];
  const rawList = Array.isArray(input) ? input : [input];
  const ids: number[] = [];

  for (const item of rawList) {
    if (typeof item === 'number' && Number.isInteger(item) && item > 0) {
      ids.push(item);
      continue;
    }
    if (typeof item === 'string') {
      const n = Number(item.trim());
      if (Number.isInteger(n) && n > 0) ids.push(n);
      continue;
    }
    if (item && typeof item === 'object') {
      const record = item as { id?: unknown; value?: unknown };
      const candidate = Number(record.id ?? record.value);
      if (Number.isInteger(candidate) && candidate > 0) {
        ids.push(candidate);
      }
    }
  }

  return Array.from(new Set(ids));
}

export function extractStringIds(input: unknown): string[] {
  if (!input) return [];
  const rawList = Array.isArray(input) ? input : [input];
  const ids: string[] = [];
  for (const item of rawList) {
    if (typeof item === 'string' && item.trim()) ids.push(item.trim());
    else if (typeof item === 'number' && Number.isFinite(item)) ids.push(String(item));
    else if (item && typeof item === 'object') {
      const rec = item as { id?: unknown; value?: unknown };
      const val = rec.id ?? rec.value;
      if (typeof val === 'string' || typeof val === 'number') ids.push(String(val));
    }
  }
  return Array.from(new Set(ids));
}

export function extractNestedField<T = unknown>(
  row: Record<string, unknown>,
  collectionKey: string,
  fieldKey: string
): T | undefined {
  const flatKey = `${collectionKey}.${fieldKey}`;
  if (row[flatKey] !== undefined) return row[flatKey] as T;
  if (row[fieldKey] !== undefined) return row[fieldKey] as T;
  return undefined;
}
