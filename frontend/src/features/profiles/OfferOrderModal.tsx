import { useState } from 'react';
import { BriefcaseBusiness, Check, Plus, Send } from 'lucide-react';
import { Link } from 'react-router';
import type { Order } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { cn } from '@/shared/lib/cn';
import { formatDate, formatPrice } from '@/shared/lib/format';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { Skeleton } from '@/shared/ui/Skeleton';
import { StatusBanner } from '@/shared/ui/StatusBanner';

type OfferOrderModalProps = {
  isOpen: boolean;
  orders: Order[];
  isLoading: boolean;
  isError: boolean;
  isPending: boolean;
  onClose: () => void;
  onRetry: () => void;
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
  orders,
  isLoading,
  isError,
  isPending,
  onClose,
  onRetry,
  onOffer,
}: Omit<OfferOrderModalProps, 'isOpen'>) {
  const [selectedId, setSelectedId] = useState('');

  if (isLoading) {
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
  if (isError) {
    return (
      <div className='space-y-4'>
        <StatusBanner variant='danger'>
          Не удалось загрузить ваши заказы.
        </StatusBanner>
        <Button variant='secondary' onClick={onRetry}>
          Повторить
        </Button>
      </div>
    );
  }
  if (orders.length === 0) {
    return (
      <div className='bg-surface-muted flex flex-col items-center gap-3 rounded-2xl p-6 text-center'>
        <BriefcaseBusiness aria-hidden='true' className='text-primary size-6' />
        <p className='text-foreground font-bold'>У вас пока нет заказов</p>
        <p className='text-muted-foreground text-sm'>
          Создайте заказ, чтобы предложить его исполнителю.
        </p>
        <Link to={ROUTES.create} onClick={onClose} className={buttonVariants()}>
          <Plus aria-hidden='true' className='size-4' />
          Создать заказ
        </Link>
      </div>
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
              <span className='border-border bg-surface-muted hover:border-primary peer-checked:border-primary peer-checked:bg-accent-soft peer-focus-visible:ring-ring flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition-colors peer-focus-visible:ring-2 peer-disabled:cursor-wait'>
                <span
                  className={cn(
                    'border-border bg-surface mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border',
                    selectedId === order.id &&
                      'border-primary bg-primary text-primary-foreground',
                  )}
                >
                  {selectedId === order.id && (
                    <Check aria-hidden='true' className='size-3' />
                  )}
                </span>
                <span className='min-w-0'>
                  <span className='text-foreground block text-sm font-bold break-words'>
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
        </div>
      </fieldset>
      <div className='mt-5 flex flex-wrap justify-end gap-2'>
        <Button variant='secondary' disabled={isPending} onClick={onClose}>
          Отмена
        </Button>
        <Button type='submit' disabled={!selectedOrder || isPending}>
          <Send aria-hidden='true' className='size-4' />
          {isPending ? 'Отправляем…' : 'Отправить предложение'}
        </Button>
      </div>
    </form>
  );
}
