import { ArrowUpRight, Check } from 'lucide-react';
import { Link } from 'react-router';
import type { Response } from '@/shared/api';
import { RESPONSE_STATUS_META } from '@/shared/config/response-status';
import { ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import type { ActivityList } from './queries';
import type { ActivityResponseAction } from './response-action';
import { TelegramLink } from '@/shared/ui/TelegramLink';

type ActivityResponseCardProps = {
  response: Response;
  list: ActivityList;
  isPending: boolean;
  onAction: (action: ActivityResponseAction) => void;
};

export function ActivityResponseCard({
  response,
  list,
  isPending,
  onAction,
}: ActivityResponseCardProps) {
  const status = RESPONSE_STATUS_META[response.status];
  const sent = list === 'sent';
  const name = response.user_name || (sent ? 'Пользователь' : 'Заказчик');

  return (
    <Card>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div className='relative min-h-11 min-w-0 flex-1 basis-48 pl-14'>
          <Link
            to={ROUTES.order(response.order_id)}
            className='hover:text-primary inline-flex max-w-full items-start gap-1.5 rounded-sm text-base leading-tight font-bold transition-colors'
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
            <Link
              className='hover:text-primary min-w-0 wrap-anywhere hover:underline'
              to={ROUTES.profile(response.user_id)}
              aria-label={`Профиль: ${name}`}
            >
              <Avatar
                src={response.photo_url}
                name={name}
                className='absolute top-0 left-0 size-11'
              />
              {sent ? 'Кому: ' : 'Заказчик: '}
              {name}
            </Link>
            <span aria-hidden='true'>·</span>
            <time dateTime={response.created_at}>
              {formatDate(response.created_at)}
            </time>
          </p>
        </div>
        <Badge variant={status.tone}>{status[response.type]}</Badge>
      </div>
      <div className='card-footer mt-4 flex-wrap justify-center empty:hidden'>
        {response.status === 'pending' &&
          (list === 'offers' ? (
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
                <Check aria-hidden='true' />
                Принять
              </Button>
            </>
          ) : (
            <Button
              variant='secondary'
              size='sm'
              onClick={() => onAction(sent ? 'withdraw' : 'cancel')}
              disabled={isPending}
            >
              {sent ? 'Отозвать предложение' : 'Отменить отклик'}
            </Button>
          ))}
        {response.status === 'accepted' && response.tg_username && (
          <TelegramLink username={response.tg_username} />
        )}
      </div>
    </Card>
  );
}
