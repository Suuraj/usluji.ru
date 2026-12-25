import { describe, expect, it } from 'vitest';
import {
  formatDistance,
  formatPlace,
  formatPrice,
  formatPostedAt,
} from '@/shared/lib/format';

describe('formatPrice', () => {
  it('formats a price with the Russian locale and returns null for missing values', () => {
    expect(formatPrice(1234)).toBe('1 234 ₽');
    expect(formatPrice(null)).toBeNull();
  });
});

describe('formatDistance', () => {
  it('uses meters below one kilometer and rounded kilometers otherwise', () => {
    expect(formatDistance(999)).toBe('999 м');
    expect(formatDistance(1500)).toBe('2 км');
    expect(formatDistance(undefined)).toBeNull();
  });
});

describe('formatPlace', () => {
  it('only separates an address and distance when both are present', () => {
    expect(formatPlace({ address: 'Москва', distance: 300 })).toBe(
      'Москва · 300 м',
    );
    expect(formatPlace({ address: 'Москва' })).toBe('Москва');
    expect(formatPlace({ distance: 0 })).toBe('0 м');
    expect(formatPlace({})).toBe('');
  });
});

describe('formatPostedAt', () => {
  const time = '2026-03-03T11:00:00Z';
  it('handles clock skew and switches from minutes to hours', () => {
    expect(formatPostedAt(time, Date.parse(time) - 1000)).toBe('только что');
    expect(formatPostedAt(time, Date.parse(time) + 59 * 60000)).toBe(
      '59 мин назад',
    );
    expect(formatPostedAt(time, Date.parse(time) + 60 * 60000)).toBe(
      '1 ч назад',
    );
  });
});
