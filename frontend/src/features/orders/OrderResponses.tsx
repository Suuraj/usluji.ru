import { MessageCircle, Star } from 'lucide-react';
import { Link } from 'react-router';
import {
  ResponseDecisionButtons,
  type OrderActionCallbacks,
} from '@/features/orders/OrderActionsCard';
import type { Response } from '@/shared/api';
import { RESPONSE_STATUS_META } from '@/shared/config/response-status';
import { ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Skeleton } from '@/shared/ui/Skeleton';
import { TelegramLink } from '@/shared/ui/TelegramLink';

export function OrderResponses({
  responses,
  isLoading,
  isError,
  retry,
  statusUpdate,
  onStatusUpdate,
}: Pick<OrderActionCallbacks, 'onStatusUpdate' | 'statusUpdate'> & {
  responses?: Response[];
  isLoading: boolean;
  isError: boolean;
  retry: () => void;
}) {
  return (
    <section
      id='order-responses'
      tabIndex={-1}
      aria-labelledby='order-responses-heading'
      className='scroll-mt-24 space-y-3'
    >
      <div className='flex items-center gap-2'>
        <h2
          id='order-responses-heading'
          className='text-xl font-extrabold tracking-tight'
        >
          Отклики
        </h2>
        {responses && (
          <Badge
            variant='secondary'
            className='bg-accent-soft text-primary tabular-nums'
          >
            {responses.length}
          </Badge>
        )}
      </div>
      {isLoading ? (
        <Card
          className='bg-surface rounded-3xl p-5'
          role='status'
          aria-label='Загрузка откликов'
        >
          <Skeleton className='h-12 w-full rounded-xl' />
        </Card>
      ) : isError && !responses ? (
        <EmptyState
          message='Не удалось загрузить отклики.'
          actionLabel='Повторить попытку'
          onAction={retry}
        />
      ) : responses?.length ? (
        <ul className='grid gap-3'>
          {responses.map((response) => {
            const name = response.user_name || 'Исполнитель';
            const status = RESPONSE_STATUS_META[response.status];

            return (
              <li key={response.id}>
                <Card className='bg-surface grid gap-4 rounded-3xl p-4 sm:p-5'>
                  <div className='flex min-w-0 items-center gap-3'>
                    <Link
                      to={ROUTES.profile(response.user_id)}
                      className='group focus-visible:ring-primary flex min-w-0 flex-1 items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:outline-none'
                    >
                      <Avatar
                        src={response.photo_url}
                        name={name}
                        className='size-11 shrink-0'
                      />
                      <div className='min-w-0'>
                        <p className='group-hover:text-primary truncate font-bold transition-colors'>
                          {name}
                        </p>
                        <div className='text-muted-foreground flex flex-wrap items-center gap-2 text-xs'>
                          <time dateTime={response.created_at}>
                            {formatDate(response.created_at)}
                          </time>
                          {response.user_rating != null && (
                            <Badge variant='rating' className='gap-1'>
                              <Star aria-hidden='true' className='size-3' />
                              {response.user_rating.toFixed(1)}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Link>
                    {response.status === 'accepted' &&
                      response.tg_username?.trim() && (
                        <TelegramLink
                          username={response.tg_username}
                          className='size-10 shrink-0 sm:size-10'
                        />
                      )}
                  </div>
                  <div className='border-border flex flex-wrap items-center justify-between gap-2 border-t pt-3'>
                    <Badge variant={status.tone}>{status.label}</Badge>
                    {response.status === 'pending' && (
                      <ResponseDecisionButtons
                        responseId={response.id}
                        onStatusUpdate={onStatusUpdate}
                        statusUpdate={statusUpdate}
                      />
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          message='Здесь появятся отклики исполнителей.'
          title='Пока нет откликов'
        >
          <MessageCircle
            aria-hidden='true'
            className='text-primary order-first size-6'
          />
        </EmptyState>
      )}
    </section>
  );
}
