import { describe, expect, it } from 'vitest';
import { getNextPageParam, PAGE_SIZE } from '@/shared/api/pagination';

describe('getNextPageParam', () => {
  it('returns the next page when the current page is full', () => {
    const lastPage = Array.from({ length: PAGE_SIZE }, (_, index) => index);

    expect(getNextPageParam(lastPage, [lastPage])).toBe(2);
  });

  it('stops pagination when the current page is not full', () => {
    expect(getNextPageParam([1, 2], [[1, 2]])).toBeUndefined();
  });
});
