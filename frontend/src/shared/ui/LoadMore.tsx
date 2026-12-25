import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { Button } from './Button';

type PageQuery = Pick<
  UseInfiniteQueryResult,
  | 'hasNextPage'
  | 'isFetching'
  | 'isFetchingNextPage'
  | 'isFetchNextPageError'
  | 'fetchNextPage'
>;

export function LoadMore({ query }: { query: PageQuery }) {
  if (!query.hasNextPage) return null;

  return (
    <div className='mt-5 flex flex-col items-center gap-2'>
      {query.isFetchNextPageError && (
        <p role='alert' className='text-danger text-sm'>
          Не удалось загрузить следующую страницу.
        </p>
      )}
      <Button
        variant='outline'
        onClick={() => void query.fetchNextPage()}
        disabled={query.isFetching}
      >
        {query.isFetchingNextPage
          ? 'Загрузка…'
          : query.isFetchNextPageError
            ? 'Повторить'
            : 'Загрузить ещё'}
      </Button>
    </div>
  );
}
