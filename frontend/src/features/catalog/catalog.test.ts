import { describe, expect, it } from 'vitest';
import type { Order, Profile } from '@/shared/api';
import { matchesOrderSearch, matchesProfileSearch } from './catalog';
import { categoryOf } from './categories';

const orders: Order[] = [
  {
    id: '1',
    user_id: 'user-1',
    title: 'Ремонт велосипеда',
    description: 'Настройка тормозов',
    price: 2500,
    distance: 300,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: '2',
    user_id: 'user-2',
    title: 'Ремонт самоката',
    description: 'Замена колеса',
    price: 1000,
    distance: null,
    created_at: '2026-01-02T00:00:00Z',
  },
  {
    id: '3',
    user_id: 'user-3',
    title: 'Доставка продуктов',
    description: 'Из магазина',
    price: null,
    distance: 100,
    created_at: '2026-01-03T00:00:00Z',
  },
];

const profiles: Profile[] = [
  {
    id: '1',
    name: 'Анна',
    role: 'Мастер по ремонту',
    rating: 4.5,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Иван',
    role: 'Мастер по ремонту',
    rating: 4.9,
    created_at: '2026-01-02T00:00:00Z',
  },
];

describe('catalog cards and map', () => {
  it('matches order text literally ignoring case', () => {
    expect(matchesOrderSearch(orders[0], ' РЕМОНТ ')).toBe(true);
    expect(matchesOrderSearch(orders[0], '%')).toBe(false);
  });
  it('matches profile roles', () => {
    expect(matchesProfileSearch(profiles[0], ' ремонт ')).toBe(true);
  });
  it('uses the earliest activity in the title before the description', () => {
    expect(
      categoryOf({
        ...orders[0],
        title: 'Уборка после ремонта',
        description: 'Нужен мастер',
      }).id,
    ).toBe('cleaning');
  });
  it('falls back to the description', () => {
    expect(categoryOf({ ...orders[0], title: 'Помогите' }).id).toBe('tech');
  });
  it('recognizes specializations', () => {
    expect(categoryOf(profiles[0]).id).toBe('repair');
  });
});
