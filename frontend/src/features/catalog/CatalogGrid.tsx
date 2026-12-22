import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { SearchX, RefreshCw } from 'lucide-react';
import type { Order, Profile } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { useLocationContext } from '@/features/location/context';
import type { CatalogParams } from './useCatalogParams';
import { CategoryBar } from './CategoryBar';
import { CatalogHero } from './CatalogHero';
import { CatalogToolbar } from './CatalogToolbar';
import { OrderCardSkeleton, ProfileCardSkeleton } from './CatalogCardSkeleton';

type CatalogQuery = Pick<
  UseInfiniteQueryResult,
  | 'isPending'
  | 'isError'
  | 'hasNextPage'
  | 'isFetchingNextPage'
  | 'isFetchNextPageError'
  | 'fetchNextPage'
  | 'refetch'
>;

interface Props<T> {
  params: CatalogParams;
  query: CatalogQuery;
  items: T[];
  renderItem: (item: T) => ReactNode;
  profiles?: boolean;
}

export const gridClassName =
  'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5';

export function CatalogGrid<T extends Order | Profile>({
  query,
  items,
  params,
  renderItem,
  profiles = false,
}: Props<T>) {
  const { location, setRadius } = useLocationContext();
  const filtered = Boolean(
    params.searchQuery || params.category || params.minimum,
  );
  const Skeleton = profiles ? ProfileCardSkeleton : OrderCardSkeleton;
  const showError =
    query.isError && !query.isFetchNextPageError && !items.length;
  return (
    <>
      <CatalogHero
        key={params.searchQuery}
        profiles={profiles}
        params={params}
      />
      <CategoryBar params={params} />
      <CatalogToolbar
        params={params}
        profiles={profiles}
        count={items.length}
        hasMore={query.hasNextPage}
      />
      {query.isPending ? (
        <div
          className={gridClassName}
          aria-label='Загрузка каталога'
          aria-busy='true'
        >
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} />
          ))}
        </div>
      ) : showError ? (
        <EmptyState
          title='Не удалось загрузить каталог'
          message='Проверьте соединение и попробуйте ещё раз.'
        >
          <Button onClick={() => query.refetch()}>
            <RefreshCw size={16} />
            Повторить
          </Button>
        </EmptyState>
      ) : items.length ? (
        <div className={gridClassName}>{items.map(renderItem)}</div>
      ) : (
        <EmptyState
          title={
            filtered
              ? 'Нет совпадений'
              : profiles
                ? 'Пока нет исполнителей рядом'
                : 'Пока нет заказов рядом'
          }
          message='Измените условия поиска или выберите другое место.'
        >
          <SearchX className='text-muted-foreground order-first' size={32} />
          <div className='mt-2 flex flex-wrap justify-center gap-2'>
            {filtered && <Button onClick={params.reset}>Сбросить поиск</Button>}
            {location.radius < 50 && (
              <Button variant='outline' onClick={() => setRadius(50)}>
                Расширить до 50 км
              </Button>
            )}
            {!filtered && (
              <Link to={ROUTES.create} className={buttonVariants()}>
                Создать заказ
              </Link>
            )}
          </div>
        </EmptyState>
      )}
      {!showError && query.hasNextPage && (
        <div className='mt-6 flex flex-col items-center gap-3'>
          {query.isFetchNextPageError && (
            <p role='alert'>Не удалось загрузить следующую страницу</p>
          )}
          <Button
            variant='outline'
            disabled={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          >
            {query.isFetchingNextPage
              ? 'Загрузка…'
              : query.isFetchNextPageError
                ? 'Повторить'
                : 'Загрузить ещё'}
          </Button>
        </div>
      )}
    </>
  );
}
