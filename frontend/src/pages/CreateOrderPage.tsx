import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/useAuth';
import { loadDraft, saveDraft } from '@/features/orders/orderDraft';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { Button } from '@/shared/ui/Button';
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { CreateOrderActions } from '@/features/orders/CreateOrderActions';
import { CreateOrderFields } from '@/features/orders/CreateOrderFields';
import { useCreateOrder } from '@/features/orders/queries';
import {
  type CreateOrderFormValues,
  type CreateOrderPayload,
  createOrderSchema,
} from '@/features/orders/schemas';
import { ROUTES } from '@/shared/config/routes';
import { BackButton } from '@/shared/ui/BackButton';
import { StatusBanner } from '@/shared/ui/StatusBanner';

const emptyOrder: CreateOrderFormValues = {
  title: '',
  description: '',
  address: '',
  price: null,
  lat: null,
  lng: null,
};

export function CreateOrderPage() {
  useDocumentTitle('Новый заказ — Услужи');
  const { user } = useAuth();
  return user ? (
    <OrderForm key={user.id} draftKey={'order-draft:' + user.id} />
  ) : null;
}

function OrderForm({ draftKey }: { draftKey: string }) {
  const navigate = useNavigate();
  const [draft] = useState(() => loadDraft(draftKey));
  const [status, setStatus] = useState<
    'empty' | 'saved' | 'restored' | 'unavailable'
  >(draft ? 'restored' : 'empty');
  const [confirmClear, setConfirmClear] = useState(false);
  const createOrderMutation = useCreateOrder();
  const form = useForm<CreateOrderFormValues, unknown, CreateOrderPayload>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: draft ?? emptyOrder,
  });

  const { subscribe } = form;
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values }) => setStatus(saveDraft(draftKey, values)),
      }),
    [draftKey, subscribe],
  );

  function clearDraft() {
    form.reset(emptyOrder);
    setStatus(saveDraft(draftKey, null));
    setConfirmClear(false);
  }

  const onSubmit = async (data: CreateOrderPayload) => {
    try {
      const created = await createOrderMutation.mutateAsync({
        ...data,
        address: data.address ?? null,
        price: data.price ?? null,
        lat: data.lat ?? null,
        lng: data.lng ?? null,
      });
      if (!created?.id) throw new Error('Missing created order ID');
      if (saveDraft(draftKey, null) === 'unavailable')
        toast.warning('Черновик не удалось удалить из браузера');
      toast.success('Заказ опубликован');
      navigate(ROUTES.order(created.id), { replace: true });
    } catch {
      form.setError('root', {
        message: 'Не удалось опубликовать заказ. Попробуйте ещё раз.',
      });
    }
  };

  const { errors, isSubmitting } = form.formState;

  return (
    <div>
      <BackButton fallbackTo={ROUTES.orders} />
      <header className='mb-5 sm:mb-7'>
        <h1 className='text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl'>
          Новый заказ
        </h1>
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
        </div>
      </header>
      <ConfirmDialog
        isOpen={confirmClear}
        title='Очистить черновик?'
        description='Все поля заказа будут очищены.'
        confirmLabel='Очистить'
        onConfirm={clearDraft}
        onClose={() => setConfirmClear(false)}
      />
      <form
        className='space-y-4 sm:space-y-5'
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <fieldset
          className='min-w-0 space-y-4 sm:space-y-5'
          disabled={createOrderMutation.isPending}
        >
          <CreateOrderFields form={form} />
        </fieldset>
        {errors.root?.message && (
          <StatusBanner variant='danger'>{errors.root.message}</StatusBanner>
        )}
        <CreateOrderActions
          isPending={isSubmitting}
          onCancel={() => navigate(ROUTES.orders)}
        />
      </form>
    </div>
  );
}
