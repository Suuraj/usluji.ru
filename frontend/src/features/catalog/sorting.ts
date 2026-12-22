const byDistance = { id: 'distance', label: 'Сначала ближе' } as const;

export const sorts = {
  orders: [
    { id: 'date', label: 'Сначала новые' },
    { id: 'price_asc', label: 'Сначала дешевле' },
    { id: 'price_desc', label: 'Сначала дороже' },
    byDistance,
  ],
  profiles: [{ id: 'rating', label: 'По рейтингу' }, byDistance],
} as const;

export type CatalogType = keyof typeof sorts;
export type SortOption = (typeof sorts)[CatalogType][number]['id'];
