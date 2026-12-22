import { ArrowUpRight, Check, X } from 'lucide-react';
import { Link } from 'react-router';
import type { Response } from '@/shared/api';
import { RESPONSE_STATUS_META } from '@/shared/config/response-status';
import { ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { TelegramLink } from '@/shared/ui/TelegramLink';
import type { ActivityResponseAction } from '@/features/activity/response-action';

type ActivityResponseCardProps = {
  response: Response;
  mode: 'response' | 'offer';
  isPending: boolean;
  onAction: (action: ActivityResponseAction) => void;
};

export function ActivityResponseCard({
  response,
  mode,
  isPending,
  onAction,
}: ActivityResponseCardProps) {
  const status = RESPONSE_STATUS_META[response.status];
  const customer = response.user_name || 'Заказчик';

  return (
    <Card className='rounded-3xl p-4 sm:p-5'>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div className='flex min-w-0 flex-1 basis-48 items-start gap-3'>
          <Avatar
            src={response.photo_url}
            name={customer}
            className='size-11'
          />
          <div className='min-w-0'>
            <Link
              to={ROUTES.order(response.order_id)}
              className='text-foreground hover:text-primary inline-flex max-w-full items-start gap-1.5 rounded-sm text-base leading-tight font-bold transition-colors'
            >
              <span className='min-w-0 break-words'>
                {response.order_title || 'Заказ'}
              </span>
              <ArrowUpRight
                aria-hidden='true'
                className='mt-0.5 size-4 shrink-0'
              />
            </Link>
            <p className='text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm'>
              <span className='min-w-0 break-words'>{customer}</span>
              <span aria-hidden='true'>·</span>
              <time dateTime={response.created_at}>
                {formatDate(response.created_at)}
              </time>
            </p>
          </div>
        </div>
        <Badge variant={status.tone}>{status.label}</Badge>
      </div>
      {response.status === 'pending' && (
        <div className='border-border mt-4 flex flex-wrap items-center justify-end gap-2 border-t pt-3'>
          {mode === 'offer' ? (
            <>
              <Button
                variant='secondary'
                size='sm'
                onClick={() => onAction('reject')}
                disabled={isPending}
              >
                Отклонить
              </Button>
              <Button
                size='sm'
                onClick={() => onAction('accept')}
                disabled={isPending}
              >
                <Check aria-hidden='true' className='size-4' />
                Принять
              </Button>
            </>
          ) : (
            <Button
              variant='secondary'
              size='sm'
              onClick={() => onAction('cancel')}
              disabled={isPending}
            >
              <X aria-hidden='true' className='size-4' />
              Отменить отклик
            </Button>
          )}
        </div>
      )}
      {response.status === 'accepted' &&
        response.tg_username?.trim().replace(/^@/, '') && (
          <div className='border-border text-muted-foreground mt-4 flex flex-wrap items-center justify-end gap-2 border-t pt-3 text-sm'>
            Связаться с заказчиком
            <TelegramLink
              username={response.tg_username}
              className='size-9 sm:size-9'
            />
          </div>
        )}
    </Card>
  );
}
