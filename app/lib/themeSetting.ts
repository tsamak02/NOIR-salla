export function readOptionValue<T extends string>(
  raw: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const candidate =
    typeof first === 'string'
      ? first
      : (first as { value?: unknown } | undefined)?.value;
  if (typeof candidate === 'string' && (allowed as readonly string[]).includes(candidate)) {
    return candidate as T;
  }
  return fallback;
}
