import { useState } from 'react';
import { PAGE_SIZE } from '@/shared/api/pagination';
import { Link } from 'react-router';
import { useSavedOrders } from '@/features/catalog/useSavedOrders';
import { OrderCard } from '@/features/catalog/OrderCard';
import { OrderCardSkeleton } from '@/features/catalog/CatalogCardSkeleton';
import { gridClassName } from '@/features/catalog/CatalogGrid';
import { useOrderCard } from '@/features/orders/queries';
import { useAuth } from '@/features/auth/useAuth';
import { ROUTES } from '@/shared/config/routes';
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { PageHeader } from '@/shared/ui/PageHeader';
import { EmptyState } from '@/shared/ui/EmptyState';

function SavedOrder({ id }: { id: string }) {
  const { toggle, busy } = useSavedOrders();
  const query = useOrderCard(id);
  if (query.isPending) return <OrderCardSkeleton />;
  if (query.data) return <OrderCard order={query.data} />;
  return (
    <EmptyState
      message={
        query.isError ? 'Заказ не удалось загрузить' : 'Заказ больше недоступен'
      }
    >
      {query.isError && (
        <Button onClick={() => query.refetch()}>Повторить</Button>
      )}
      <Button disabled={busy} variant='ghost' onClick={() => toggle(id)}>
        Убрать из закладок
      </Button>
    </EmptyState>
  );
}

export default function SavedPage() {
  const { user } = useAuth();
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { ids, loading, error, retry, busy, localCount, transfer } =
    useSavedOrders();
  useDocumentTitle('Сохранённые заказы — Услужи');
  return (
    <>
      <PageHeader
        title='Сохранённые заказы'
        description={
          user
            ? 'Закладки синхронизируются между устройствами.'
            : 'Закладки доступны в этом браузере. Войдите, чтобы перенести их в аккаунт.'
        }
      />
      {localCount > 0 && (
        <div className='bg-accent-soft mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4'>
          <span>Закладки в этом браузере · {localCount}</span>
          <Button disabled={busy || loading || error} onClick={transfer}>
            Перенести в аккаунт
          </Button>
        </div>
      )}
      {loading ? (
        <OrderCardSkeleton />
      ) : error ? (
        <EmptyState message='Не удалось загрузить закладки'>
          <Button onClick={() => retry()}>Повторить</Button>
        </EmptyState>
      ) : ids.length ? (
        <>
          <div className={gridClassName}>
            {ids.slice(0, limit).map((id) => (
              <SavedOrder key={id} id={id} />
            ))}
          </div>
          {ids.length > limit && (
            <Button
              className='mx-auto mt-6 flex'
              variant='secondary'
              onClick={() => setLimit((n) => n + PAGE_SIZE)}
            >
              Показать ещё
            </Button>
          )}
        </>
      ) : (
        <EmptyState
          title='Здесь появятся ваши закладки'
          message='Нажмите на значок закладки в карточке заказа, чтобы вернуться к нему позже.'
        >
          <Link className={buttonVariants()} to={ROUTES.orders}>
            Найти заказ
          </Link>
        </EmptyState>
      )}
    </>
  );
}
