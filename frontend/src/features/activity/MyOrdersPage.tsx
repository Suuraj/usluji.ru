import { BriefcaseBusiness } from 'lucide-react';
import { useInfiniteUserOrders } from '@/features/orders/queries';
import { useNavigate } from 'react-router';
import { OrderCard } from '@/features/catalog/OrderCard';
import { OrderCardSkeleton } from '@/features/catalog/CatalogCardSkeleton';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Button } from '@/shared/ui/Button';
import { ROUTES } from '@/shared/config/routes';

export function MyOrdersPage({
  userId,
  enabled = true,
}: {
  userId: string;
  enabled?: boolean;
}) {
  const navigate = useNavigate();
  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    refetch,
  } = useInfiniteUserOrders(userId, enabled);
  const orders = data?.pages.flat() ?? [];

  if (isLoading)
    return (
      <div
        role='status'
        aria-label='Загрузка заказов'
        className='grid gap-4 md:grid-cols-2'
      >
        {Array.from({ length: 2 }, (_, index) => (
          <OrderCardSkeleton key={index} />
        ))}
      </div>
    );
  if (isError && !data)
    return (
      <EmptyState
        message='Не удалось загрузить заказы'
        actionLabel='Повторить'
        onAction={() => void refetch()}
      />
    );
  if (orders.length === 0)
    return (
      <EmptyState
        title='У вас пока нет заказов'
        message='Создайте заказ, чтобы найти исполнителя для своей задачи.'
        actionLabel='Создать первый заказ'
        onAction={() => navigate(ROUTES.create)}
      >
        <span className='bg-accent-soft text-primary order-first grid size-12 place-items-center rounded-2xl'>
          <BriefcaseBusiness aria-hidden='true' className='size-5' />
        </span>
      </EmptyState>
    );

  return (
    <>
      <div className='grid gap-4 md:grid-cols-2'>
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
      {hasNextPage && (
        <div className='mt-5 flex flex-col items-center gap-2'>
          {isFetchNextPageError && (
            <p role='alert' className='text-danger text-sm'>
              Не удалось загрузить ещё заказы.
            </p>
          )}
          <Button
            variant='secondary'
            onClick={() => void fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage
              ? 'Загружаем…'
              : isFetchNextPageError
                ? 'Повторить'
                : 'Показать ещё'}
          </Button>
        </div>
      )}
    </>
  );
}
