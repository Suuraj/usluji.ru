import { ArrowDown, LoaderCircle, Send, Star } from 'lucide-react';
import { Link } from 'react-router';
import type { Order, Response } from '@/shared/api';
import { RESPONSE_STATUS_META } from '@/shared/config/response-status';
import { ROUTES } from '@/shared/config/routes';
import { formatPrice } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Skeleton } from '@/shared/ui/Skeleton';
import { StatusBanner } from '@/shared/ui/StatusBanner';
import { TelegramLink } from '@/shared/ui/TelegramLink';

export type OrderViewer =
  | { kind: 'owner' }
  | { kind: 'guest'; from: string }
  | { kind: 'offer'; offer: Response }
  | { kind: 'response'; response: Response }
  | { kind: 'available' }
  | { kind: 'loading' }
  | { kind: 'error'; retry: () => void };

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
  const authorName = order.user_name || 'Заказчик';

  return (
    <Card className='bg-surface rounded-3xl p-5 sm:p-6'>
      <p className='text-muted-foreground text-sm font-medium'>Бюджет</p>
      <p className='mt-1 text-[1.65rem] leading-tight font-extrabold tracking-tight wrap-anywhere'>
        {formatPrice(order.price) ?? 'По договорённости'}
      </p>
      <div className='mt-4'>
        <OrderAction viewer={viewer} actions={actions} />
      </div>
      <div className='border-border mt-5 flex items-center gap-3 border-t pt-4'>
        <Link
          to={ROUTES.profile(order.user_id)}
          className='group focus-visible:ring-primary flex min-w-0 flex-1 items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:outline-none'
        >
          <Avatar
            src={order.photo_url}
            name={authorName}
            className='size-10 shrink-0'
          />
          <div className='min-w-0'>
            <p className='text-muted-foreground text-xs'>Заказчик</p>
            <p className='group-hover:text-primary truncate text-sm font-bold transition-colors'>
              {authorName}
            </p>
            {order.user_rating != null && (
              <Badge variant='rating' className='mt-1 gap-1'>
                <Star aria-hidden='true' className='size-3' />
                {order.user_rating.toFixed(1)}
              </Badge>
            )}
          </div>
        </Link>
        {order.tg_username?.trim() && (
          <TelegramLink
            username={order.tg_username}
            className='size-10 shrink-0 sm:size-10'
          />
        )}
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
          <ArrowDown aria-hidden='true' className='size-4' />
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
            {RESPONSE_STATUS_META[viewer.offer.status].label}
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
            {RESPONSE_STATUS_META[viewer.response.status].label}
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
          {actions.isResponding ? (
            <LoaderCircle aria-hidden='true' className='size-4 animate-spin' />
          ) : (
            <Send aria-hidden='true' className='size-4' />
          )}
          {actions.isResponding ? 'Отправляем отклик' : 'Откликнуться'}
        </Button>
      );
    case 'loading':
      return (
        <div role='status' aria-label='Проверка откликов и предложений'>
          <Skeleton className='h-10 w-full rounded-xl' />
        </div>
      );
    case 'error':
      return (
        <div className='space-y-2'>
          <StatusBanner variant='danger'>
            Не удалось проверить ваши отклики и предложения.
          </StatusBanner>
          <Button variant='secondary' className='w-full' onClick={viewer.retry}>
            Повторить попытку
          </Button>
        </div>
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
