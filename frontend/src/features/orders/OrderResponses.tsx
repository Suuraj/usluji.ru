import { MessageCircle } from 'lucide-react';
import { AuthorLink } from './AuthorLink';
import {
  ResponseDecisionButtons,
  type OrderActionCallbacks,
} from '@/features/orders/OrderActionsCard';
import type { Response } from '@/shared/api';
import { RESPONSE_STATUS_META } from '@/shared/config/response-status';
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
        <h2 id='order-responses-heading'>Отклики</h2>
        {responses && <Badge variant='secondary'>{responses.length}</Badge>}
      </div>
      {isLoading ? (
        <Card role='status' aria-label='Загрузка откликов'>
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
            const status = RESPONSE_STATUS_META[response.status];

            return (
              <li key={response.id}>
                <Card className='grid gap-4'>
                  <div className='flex min-w-0 items-center gap-3'>
                    <AuthorLink item={response} />
                    {response.status === 'accepted' &&
                      response.tg_username?.trim() && (
                        <TelegramLink username={response.tg_username} />
                      )}
                  </div>
                  <div className='card-footer flex-wrap justify-between'>
                    <Badge variant={status.tone}>{status.apply}</Badge>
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
          icon={MessageCircle}
          message='Здесь появятся отклики на ваш заказ.'
          title='Пока нет откликов'
        />
      )}
    </section>
  );
}
