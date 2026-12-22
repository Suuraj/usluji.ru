import { useSearchParams } from 'react-router';
import { sorts, type SortOption, type CatalogType } from './sorting';
import { categories } from './categories';

export function useCatalogParams(type: CatalogType | 'map') {
  const [params, setParams] = useSearchParams();
  const searchQuery = params.get('q') ?? '';
  const category =
    categories.find((item) => item.id === params.get('category'))?.id ?? '';
  const allowed = sorts[type === 'profiles' ? 'profiles' : 'orders'];
  const sortBy =
    allowed.find((option) => option.id === params.get('sort'))?.id ??
    allowed[0].id;
  const min = Number(params.get('min'));
  const minimum =
    Number.isFinite(min) && min > 0 && (type !== 'profiles' || min <= 5)
      ? min
      : 0;
  function change(name: string, value: string) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true },
    );
  }
  return {
    searchQuery,
    category,
    sortBy,
    minimum,
    onSearchChange: (q: string) => change('q', q),
    onSortChange: (sort: SortOption) => change('sort', sort),
    onCategoryChange: (id: string) => change('category', id),
    onMinimumChange: (value: number) =>
      change('min', value ? String(value) : ''),
    reset: () => setParams({}, { replace: true }),
  };
}

export type CatalogParams = ReturnType<typeof useCatalogParams>;
