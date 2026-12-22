export const PAGE_SIZE = 20;

export function getNextPageParam<T>(
  lastPage: T[],
  pages: T[][],
): number | undefined {
  return lastPage.length === PAGE_SIZE ? pages.length + 1 : undefined;
}
