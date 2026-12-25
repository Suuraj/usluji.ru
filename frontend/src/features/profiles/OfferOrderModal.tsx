import { useState } from 'react';
import { BriefcaseBusiness, Check } from 'lucide-react';
import { Link } from 'react-router';
import { useUserOrders } from '@/features/orders/queries';
import { LoadMore } from '@/shared/ui/LoadMore';
import { ROUTES } from '@/shared/config/routes';
import { cn } from '@/shared/lib/cn';
import { formatDate, formatPrice } from '@/shared/lib/format';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { Skeleton } from '@/shared/ui/Skeleton';
import { StatusBanner } from '@/shared/ui/StatusBanner';

type OfferOrderModalProps = {
  isOpen: boolean;
  userId: string;
  isPending: boolean;
  onClose: () => void;
  onOffer: (orderId: string) => void;
};

export function OfferOrderModal({
  isOpen,
  onClose,
  isPending,
  ...props
}: OfferOrderModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isPending) onClose();
      }}
      title='Предложить заказ'
    >
      {isOpen && (
        <OfferOrderForm {...props} isPending={isPending} onClose={onClose} />
      )}
    </Modal>
  );
}

function OfferOrderForm({
  userId,
  isPending,
  onClose,
  onOffer,
}: Omit<OfferOrderModalProps, 'isOpen'>) {
  const [selectedId, setSelectedId] = useState('');

  const query = useUserOrders(userId);

  if (query.isPending) {
    return (
      <div
        role='status'
        aria-label='Загрузка ваших заказов'
        className='space-y-2'
      >
        <Skeleton className='h-16 w-full' />
        <Skeleton className='h-16 w-full' />
      </div>
    );
  }
  if (!query.data) {
    return (
      <div className='space-y-4'>
        <StatusBanner variant='danger'>
          Не удалось загрузить ваши заказы.
        </StatusBanner>
        <Button variant='secondary' onClick={() => void query.refetch()}>
          Повторить
        </Button>
      </div>
    );
  }
  const orders = query.data.pages.flat();
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={BriefcaseBusiness}
        title='У вас пока нет заказов'
        message='Создайте заказ, чтобы отправить предложение.'
        className='border-0 py-4 shadow-none sm:py-4'
      >
        <Link to={ROUTES.create} onClick={onClose} className={buttonVariants()}>
          Создать заказ
        </Link>
      </EmptyState>
    );
  }

  const selectedOrder = orders.find((order) => order.id === selectedId);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (selectedOrder && !isPending) onOffer(selectedOrder.id);
      }}
    >
      <fieldset disabled={isPending}>
        <legend className='text-muted-foreground mb-4 text-sm'>
          Выберите заказ, который хотите предложить.
        </legend>
        <div className='max-h-[45dvh] space-y-2 overflow-y-auto p-1'>
          {orders.map((order) => (
            <label key={order.id} className='block'>
              <input
                type='radio'
                name='offer-order'
                value={order.id}
                checked={selectedId === order.id}
                onChange={() => setSelectedId(order.id)}
                className='peer sr-only'
              />
              <span className='bg-surface-muted hover:border-primary peer-checked:border-primary peer-checked:bg-accent-soft peer-focus-visible:ring-ring flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition-colors peer-focus-visible:ring-2 peer-disabled:cursor-wait'>
                <span
                  className={cn(
                    'bg-surface mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border',
                    selectedId === order.id &&
                      'border-primary bg-primary text-primary-foreground',
                  )}
                >
                  {selectedId === order.id && (
                    <Check aria-hidden='true' className='size-3' />
                  )}
                </span>
                <span className='min-w-0'>
                  <span className='block text-sm font-bold break-words'>
                    {order.title}
                  </span>
                  <span className='text-muted-foreground mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs'>
                    <span>{formatPrice(order.price) ?? 'Цена договорная'}</span>
                    <time dateTime={order.created_at}>
                      {formatDate(order.created_at)}
                    </time>
                  </span>
                </span>
              </span>
            </label>
          ))}
          <LoadMore query={query} />
        </div>
      </fieldset>
      <div className='mt-5 flex flex-wrap justify-end gap-2'>
        <Button variant='secondary' disabled={isPending} onClick={onClose}>
          Отмена
        </Button>
        <Button type='submit' disabled={!selectedOrder || isPending}>
          {isPending ? 'Отправляем…' : 'Отправить предложение'}
        </Button>
      </div>
    </form>
  );
}
