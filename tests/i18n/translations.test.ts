import { describe, it, expect } from 'vitest';
import ar from '../../locales/ar.json';
import en from '../../locales/en.json';

function flattenKeys(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenKeys(v as Record<string, unknown>, key));
    } else {
      out[key] = String(v ?? '');
    }
  }
  return out;
}

describe('NOIR Localization parity (ar.json <-> en.json)', () => {
  it('has identical translation keys and non-empty values in both Arabic and English', () => {
    const arFlat = flattenKeys(ar as Record<string, unknown>);
    const enFlat = flattenKeys(en as Record<string, unknown>);

    const arKeys = Object.keys(arFlat).sort();
    const enKeys = Object.keys(enFlat).sort();

    expect(arKeys).toEqual(enKeys);
    for (const key of arKeys) {
      expect(arFlat[key].trim().length, `Empty AR value for ${key}`).toBeGreaterThan(0);
      expect(enFlat[key].trim().length, `Empty EN value for ${key}`).toBeGreaterThan(0);
    }
  });
});
