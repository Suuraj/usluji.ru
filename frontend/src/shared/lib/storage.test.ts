import { afterEach, describe, expect, it, vi } from 'vitest';
import { getJson } from '@/shared/lib/storage';

describe('getJson', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns null when local storage contains invalid JSON', () => {
    vi.stubGlobal('window', {
      localStorage: { getItem: () => '{invalid json' },
    });

    expect(getJson('settings')).toBeNull();
  });
});
