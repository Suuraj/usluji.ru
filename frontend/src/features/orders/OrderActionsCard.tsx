import { ArrowDown } from 'lucide-react';
import { Link } from 'react-router';
import type { Order } from '@/shared/api';
import { RESPONSE_STATUS_META } from '@/shared/config/response-status';
import { ROUTES } from '@/shared/config/routes';
import { formatPrice } from '@/shared/lib/format';
import { AuthorLink } from './AuthorLink';
import { Badge } from '@/shared/ui/Badge';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { TelegramLink } from '@/shared/ui/TelegramLink';

type MyResponse = NonNullable<Order['my_response']>;

export type OrderViewer =
  | { kind: 'owner' }
  | { kind: 'guest'; from: string }
  | { kind: 'offer'; offer: MyResponse }
  | { kind: 'response'; response: MyResponse }
  | { kind: 'available' };

export type OrderResponseDecision = 'accepted' | 'rejected';

export type OrderActionCallbacks = {
  statusUpdate?: { responseId: string; status: OrderResponseDecision };
  isResponding: boolean;
  onStatusUpdate: (responseId: string, status: OrderResponseDecision) => void;
  onRespond: () => void;
  onDeleteResponse: () => void;
};

export function OrderActionsCard({
  order,
  viewer,
  actions,
}: {
  order: Order;
  viewer: OrderViewer;
  actions: OrderActionCallbacks;
}) {
  return (
    <Card>
      <p className='text-muted-foreground text-sm font-medium'>Бюджет</p>
      <p className='mt-1 text-2xl font-bold wrap-anywhere'>
        {formatPrice(order.price) ?? 'По договорённости'}
      </p>
      <div className='mt-4'>
        <OrderAction viewer={viewer} actions={actions} />
      </div>
      <div className='mt-5 flex items-center gap-3 border-t pt-4'>
        <AuthorLink item={order} />
        {order.tg_username && <TelegramLink username={order.tg_username} />}
      </div>
    </Card>
  );
}

function OrderAction({
  viewer,
  actions,
}: {
  viewer: OrderViewer;
  actions: OrderActionCallbacks;
}) {
  switch (viewer.kind) {
    case 'owner':
      return (
        <Button
          variant='secondary'
          className='w-full'
          aria-controls='order-responses'
          onClick={() => {
            const section = document.getElementById('order-responses');
            section?.focus({ preventScroll: true });
            section?.scrollIntoView({ block: 'start' });
          }}
        >
          К откликам
          <ArrowDown aria-hidden='true' />
        </Button>
      );
    case 'guest':
      return (
        <Link
          to={ROUTES.login}
          replace
          state={{ from: viewer.from }}
          className={buttonVariants({ className: 'w-full' })}
        >
          Войти, чтобы откликнуться
        </Link>
      );
    case 'offer':
      return (
        <div className='space-y-3'>
          <p className='text-sm font-bold'>Предложение от заказчика</p>
          <Badge variant={RESPONSE_STATUS_META[viewer.offer.status].tone}>
            {RESPONSE_STATUS_META[viewer.offer.status].offer}
          </Badge>
          {viewer.offer.status === 'pending' && (
            <ResponseDecisionButtons
              responseId={viewer.offer.id}
              onStatusUpdate={actions.onStatusUpdate}
              statusUpdate={actions.statusUpdate}
            />
          )}
        </div>
      );
    case 'response':
      return (
        <div className='space-y-3'>
          <p className='text-sm font-bold'>Ваш отклик</p>
          <Badge variant={RESPONSE_STATUS_META[viewer.response.status].tone}>
            {RESPONSE_STATUS_META[viewer.response.status].apply}
          </Badge>
          <Link
            to={ROUTES.activity + '?tab=responses'}
            className='text-primary block text-sm font-medium hover:underline'
          >
            Все мои отклики
          </Link>
          {viewer.response.status !== 'accepted' && (
            <Button
              variant='ghost'
              className='text-danger block px-0'
              onClick={actions.onDeleteResponse}
            >
              Удалить отклик
            </Button>
          )}
        </div>
      );
    case 'available':
      return (
        <Button
          className='w-full'
          onClick={actions.onRespond}
          disabled={actions.isResponding}
          aria-busy={actions.isResponding}
        >
          {actions.isResponding ? 'Отправляем отклик' : 'Откликнуться'}
        </Button>
      );
  }
}

export function ResponseDecisionButtons({
  responseId,
  onStatusUpdate,
  statusUpdate,
}: Pick<OrderActionCallbacks, 'onStatusUpdate' | 'statusUpdate'> & {
  responseId: string;
}) {
  const pendingStatus =
    statusUpdate?.responseId === responseId ? statusUpdate.status : undefined;

  return (
    <div className='flex flex-wrap gap-2'>
      <Button
        size='sm'
        onClick={() => onStatusUpdate(responseId, 'accepted')}
        disabled={Boolean(statusUpdate)}
        aria-busy={pendingStatus === 'accepted'}
      >
        {pendingStatus === 'accepted' ? 'Принимаем…' : 'Принять'}
      </Button>
      <Button
        variant='outline'
        size='sm'
        onClick={() => onStatusUpdate(responseId, 'rejected')}
        disabled={Boolean(statusUpdate)}
        aria-busy={pendingStatus === 'rejected'}
      >
        {pendingStatus === 'rejected' ? 'Отклоняем…' : 'Отклонить'}
      </Button>
    </div>
  );
}
