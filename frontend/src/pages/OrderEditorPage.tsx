import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/useAuth';
import { loadDraft, saveDraft } from '@/features/orders/orderDraft';
import { OrderFields } from '@/features/orders/OrderFields';
import { OrderFormActions } from '@/features/orders/OrderFormActions';
import { useOrder, useSaveOrder } from '@/features/orders/queries';
import {
  type OrderFormValues,
  type OrderPayload,
  orderSchema,
} from '@/features/orders/schemas';
import type { Order } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { useBack } from '@/shared/lib/useBack';
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { BackButton } from '@/shared/ui/BackButton';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Skeleton } from '@/shared/ui/Skeleton';
import { StatusBanner } from '@/shared/ui/StatusBanner';

export default function OrderEditorPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const { data: order, isLoading, refetch } = useOrder(id, user?.id);
  const title = id ? 'Редактировать заказ' : 'Новый заказ';
  useDocumentTitle(`${title} — Услужи`);

  if (!user) return null;

  return (
    <div>
      <BackButton fallbackTo={id ? ROUTES.order(id) : ROUTES.orders} />
      <h1>{title}</h1>
      {isLoading ? (
        <div
          role='status'
          aria-label='Загрузка заказа'
          className='mt-5 space-y-4'
        >
          <Skeleton className='h-72 rounded-3xl' />
          <Skeleton className='h-56 rounded-3xl' />
        </div>
      ) : id && !order ? (
        <EmptyState
          className='mt-5'
          message='Не удалось загрузить заказ.'
          actionLabel='Повторить'
          onAction={() => void refetch()}
        />
      ) : order && order.user_id !== user.id ? (
        <EmptyState
          className='mt-5'
          message='Редактировать заказ может только его автор.'
        />
      ) : (
        <OrderForm key={id || user.id} order={order} userId={user.id} />
      )}
    </div>
  );
}

function orderValues(order?: Order): OrderFormValues {
  return {
    title: order?.title ?? '',
    description: order?.description ?? '',
    address: order?.address ?? '',
    price: order?.price?.toString() ?? '',
    lat: order?.location?.lat ?? null,
    lng: order?.location?.lng ?? null,
  };
}

function OrderForm({ order, userId }: { order?: Order; userId: string }) {
  const navigate = useNavigate();
  const goBack = useBack(order ? ROUTES.order(order.id) : ROUTES.orders);
  const save = useSaveOrder(order?.id);
  const draftKey = order ? null : 'order-draft:' + userId;
  const [draft] = useState(() => (draftKey ? loadDraft(draftKey) : null));
  const [status, setStatus] = useState<
    'empty' | 'saved' | 'restored' | 'unavailable'
  >(draft ? 'restored' : 'empty');
  const [confirmClear, setConfirmClear] = useState(false);
  const form = useForm<OrderFormValues, unknown, OrderPayload>({
    resolver: zodResolver(orderSchema),
    defaultValues: draft ?? orderValues(order),
  });
  const {
    subscribe,
    formState: { errors, isSubmitting, isDirty },
  } = form;

  useEffect(() => {
    if (!draftKey) return;
    return subscribe({
      formState: { values: true },
      callback: ({ values }) => setStatus(saveDraft(draftKey, values)),
    });
  }, [draftKey, subscribe]);

  function clearDraft() {
    if (!draftKey) return;
    form.reset(orderValues());
    setStatus(saveDraft(draftKey, null));
    setConfirmClear(false);
  }

  async function onSubmit(data: OrderPayload) {
    try {
      const id = await save.mutateAsync(data);
      if (order) {
        toast.success('Изменения сохранены');
        goBack();
        return;
      }
      if (!id) throw new Error('Missing created order ID');
      if (draftKey && saveDraft(draftKey, null) === 'unavailable')
        toast.warning('Черновик не удалось удалить из браузера');
      toast.success('Заказ опубликован');
      navigate(ROUTES.order(id), { replace: true });
    } catch {
      form.setError('root', {
        message: order
          ? 'Не удалось сохранить изменения. Попробуйте ещё раз.'
          : 'Не удалось опубликовать заказ. Попробуйте ещё раз.',
      });
    }
  }

  return (
    <>
      {draftKey && (
        <div className='text-muted-foreground mt-2 flex min-h-11 items-center justify-between gap-2 text-sm'>
          <span role='status'>
            {status === 'empty'
              ? 'Бюджет и место выполнения можно указать по желанию.'
              : status === 'unavailable'
                ? 'Не удалось сохранить черновик в этой вкладке.'
                : status === 'restored'
                  ? 'Черновик восстановлен'
                  : 'Черновик сохранён в этой вкладке'}
          </span>
          {status !== 'empty' && (
            <Button
              variant='ghost'
              size='sm'
              onClick={() => setConfirmClear(true)}
              disabled={isSubmitting}
            >
              Очистить
            </Button>
          )}
          <ConfirmDialog
            isOpen={confirmClear}
            title='Очистить черновик?'
            description='Все поля заказа будут очищены.'
            confirmLabel='Очистить'
            onConfirm={clearDraft}
            onClose={() => setConfirmClear(false)}
          />
        </div>
      )}
      <form
        className='mt-5 space-y-4 sm:mt-7 sm:space-y-5'
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <fieldset
          className='min-w-0 space-y-4 sm:space-y-5'
          disabled={isSubmitting}
        >
          <OrderFields form={form} />
        </fieldset>
        {errors.root?.message && (
          <StatusBanner variant='danger'>{errors.root.message}</StatusBanner>
        )}
        <OrderFormActions
          editing={Boolean(order)}
          isDirty={isDirty}
          isPending={isSubmitting}
          onCancel={order ? goBack : () => navigate(ROUTES.orders)}
        />
      </form>
    </>
  );
}
