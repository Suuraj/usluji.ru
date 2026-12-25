import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/useAuth';
import {
  useDeleteResponse,
  useOrderResponses,
  useUpdateResponseStatus,
} from '@/features/activity/queries';
import {
  OrderActionsCard,
  type OrderActionCallbacks,
  type OrderViewer,
} from '@/features/orders/OrderActionsCard';
import { OrderDetailsCard } from '@/features/orders/OrderDetailsCard';
import { OrderResponses } from '@/features/orders/OrderResponses';
import { useOrder, useRespondToOrder } from '@/features/orders/queries';
import { BackButton } from '@/shared/ui/BackButton';
import { buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Skeleton } from '@/shared/ui/Skeleton';
import { ROUTES } from '@/shared/config/routes';

const orderLayout =
  'grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-6';

export function OrderDetailPage() {
  const { id = '' } = useParams();
  const { pathname, search } = useLocation();
  const { user } = useAuth();
  const orderQuery = useOrder(id, user?.id);
  const order = orderQuery.data;
  useDocumentTitle(order ? `${order.title} — Услужи` : 'Заказ — Услужи');
  const isOwner = Boolean(order && user?.id === order.user_id);
  const responses = useOrderResponses(id, isOwner);
  const myResponse = order?.my_response;
  const [responseToDelete, setResponseToDelete] = useState<string | null>(null);
  const respondMutation = useRespondToOrder(id);
  const deleteMutation = useDeleteResponse();
  const updateMutation = useUpdateResponseStatus();

  let viewer: OrderViewer;
  if (isOwner) {
    viewer = { kind: 'owner' };
  } else if (!user) {
    viewer = { kind: 'guest', from: pathname + search };
  } else if (myResponse?.type === 'offer') {
    viewer = { kind: 'offer', offer: myResponse };
  } else if (myResponse) {
    viewer = { kind: 'response', response: myResponse };
  } else {
    viewer = { kind: 'available' };
  }

  const actions: OrderActionCallbacks = {
    statusUpdate: updateMutation.isPending
      ? updateMutation.variables
      : undefined,
    isResponding: respondMutation.isPending,
    onStatusUpdate: (responseId, status) =>
      updateMutation.mutate(
        { responseId, status, orderId: id },
        {
          onSuccess: () => toast.success('Статус обновлён'),
        },
      ),
    onRespond: () => respondMutation.mutate(),
    onDeleteResponse: () => setResponseToDelete(myResponse?.id ?? null),
  };

  const handleDeleteResponse = () => {
    if (myResponse?.type !== 'apply' || myResponse.id !== responseToDelete)
      return;

    deleteMutation.mutate(
      { responseId: myResponse.id, orderId: id },
      {
        onSuccess: () => {
          setResponseToDelete(null);
          toast.success('Отклик удалён');
        },
      },
    );
  };

  const showDeleteDialog = Boolean(
    myResponse?.type === 'apply' && myResponse.id === responseToDelete,
  );

  return (
    <div>
      <div className='flex items-start justify-between gap-2'>
        <BackButton fallbackTo={ROUTES.orders} />
        {isOwner && (
          <Link
            to={ROUTES.editOrder(id)}
            className={buttonVariants({ variant: 'secondary' })}
          >
            <Pencil aria-hidden='true' />
            Редактировать
          </Link>
        )}
      </div>
      {orderQuery.isLoading ? (
        <div className={orderLayout} role='status' aria-label='Загрузка заказа'>
          <Card className='space-y-4'>
            <Skeleton className='h-8 w-3/4' />
            <Skeleton className='h-5 w-1/2' />
          </Card>
          <Card className='space-y-4'>
            <Skeleton className='h-6 w-1/2' />
            <Skeleton className='h-10 w-full rounded-xl' />
          </Card>
        </div>
      ) : order ? (
        <div className={orderLayout}>
          <OrderDetailsCard order={order} />
          <aside
            aria-label='Бюджет и действия'
            className='md:sticky md:top-24 md:row-span-2'
          >
            <OrderActionsCard order={order} viewer={viewer} actions={actions} />
          </aside>
          <div className='min-w-0 space-y-6'>
            <Card>
              <h2 className='mb-3'>Описание задачи</h2>
              <p className='card-description whitespace-pre-wrap'>
                {order.description}
              </p>
            </Card>
            {isOwner && (
              <OrderResponses
                responses={responses.data}
                isLoading={responses.isLoading}
                isError={responses.isError}
                retry={() => void responses.refetch()}
                statusUpdate={actions.statusUpdate}
                onStatusUpdate={actions.onStatusUpdate}
              />
            )}
          </div>
        </div>
      ) : (
        <EmptyState
          title='Не удалось открыть заказ'
          message='Возможно, заказ больше недоступен.'
          actionLabel='Повторить попытку'
          onAction={() => void orderQuery.refetch()}
        />
      )}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          if (!deleteMutation.isPending) setResponseToDelete(null);
        }}
        onConfirm={handleDeleteResponse}
        title='Удалить отклик?'
        description='Заказчик больше не увидит этот отклик.'
        confirmLabel='Удалить'
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}
