import type { ReactNode } from 'react';
import type {
  InfiniteData,
  UseInfiniteQueryResult,
} from '@tanstack/react-query';
import { OrderGridSkeleton } from '@/features/catalog/CatalogCardSkeleton';
import { LoadMore } from '@/shared/ui/LoadMore';
import { EmptyState } from '@/shared/ui/EmptyState';

export function ActivityGrid<T>({
  query,
  total,
  empty,
  children,
}: {
  query: UseInfiniteQueryResult<InfiniteData<T[]>>;
  total?: number;
  empty: ReactNode;
  children: (item: T) => ReactNode;
}) {
  if (query.isPending) return <OrderGridSkeleton label='Загрузка списка' />;
  if (!query.data)
    return (
      <EmptyState
        message='Не удалось загрузить список'
        actionLabel='Повторить'
        onAction={() => void query.refetch()}
      />
    );

  const items = query.data.pages.flat();
  if (!items.length) return empty;

  return (
    <>
      <div className='card-grid'>{items.map(children)}</div>
      {(total == null || items.length < total) && <LoadMore query={query} />}
    </>
  );
}
