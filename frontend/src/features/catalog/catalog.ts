import type { Order, Profile } from '@/shared/api';

export function matchesOrderSearch(order: Order, searchQuery: string) {
  return matchesCatalogSearch(
    [order.title, order.description, order.address],
    searchQuery,
  );
}

export function matchesProfileSearch(profile: Profile, searchQuery: string) {
  return matchesCatalogSearch(
    [profile.name, profile.role, profile.description, profile.address],
    searchQuery,
  );
}

function matchesCatalogSearch(
  searchFields: (string | null | undefined)[],
  searchQuery: string,
) {
  const query = searchQuery.trim().toLocaleLowerCase('ru');
  if (!query) return true;
  return searchFields.some((field) =>
    field?.toLocaleLowerCase('ru').includes(query),
  );
}
