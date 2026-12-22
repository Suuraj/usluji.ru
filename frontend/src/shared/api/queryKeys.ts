import type { operations } from './schema';

type ListQuery = NonNullable<operations['getOrders']['parameters']['query']>;
export type GeoListParams = Pick<ListQuery, 'q' | 'min' | 'category' | 'sort'> &
  Required<Pick<ListQuery, 'lat' | 'lng' | 'radius'>>;

export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (params: GeoListParams) => [...orderKeys.lists(), params] as const,
  user: (id: string) => [...orderKeys.all, 'user', id] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
};

export const profileKeys = {
  all: ['profiles'] as const,
  lists: () => [...profileKeys.all, 'list'] as const,
  list: (params: GeoListParams) => [...profileKeys.lists(), params] as const,
  details: () => [...profileKeys.all, 'detail'] as const,
  detail: (id: string, hideOrders = false) =>
    [...profileKeys.details(), id, { hideOrders }] as const,
};
