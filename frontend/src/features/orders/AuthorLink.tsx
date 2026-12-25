import { Link } from 'react-router';
import type { Order, Response } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';
import { Rating } from '@/shared/ui/Rating';

export function AuthorLink({ item }: { item: Order | Response }) {
  const isResponse = 'order_id' in item;
  const name = item.user_name || (isResponse ? 'Пользователь' : 'Заказчик');

  return (
    <Link
      to={ROUTES.profile(item.user_id)}
      className='group flex min-w-0 flex-1 items-center gap-3 rounded-xl'
    >
      <Avatar src={item.photo_url} name={name} className='size-10' />
      <div className='min-w-0'>
        <p className='group-hover:text-primary truncate font-bold transition-colors'>
          {name}
        </p>
        <div className='card-meta flex-wrap gap-2'>
          {isResponse ? (
            <time dateTime={item.created_at}>
              {formatDate(item.created_at)}
            </time>
          ) : (
            'Заказчик'
          )}
          <Rating value={item.user_rating} />
        </div>
      </div>
    </Link>
  );
}
