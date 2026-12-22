import { Link } from 'react-router';
import { MapPin, Star } from 'lucide-react';
import type { Order } from '@/shared/api';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';
import {
  formatDate,
  formatDistance,
  formatPrice,
  formatPostedAt,
} from '@/shared/lib/format';
import { ROUTES } from '@/shared/config/routes';
import { CategoryBadge } from './CategoryBadge';
import { SaveOrderButton } from './SaveOrderButton';

export function OrderCard({ order }: { order: Order }) {
  const name = order.user_name || 'Заказчик';
  const place = [order.address, formatDistance(order.distance)]
    .filter(Boolean)
    .join(' · ');
  return (
    <Card className='group hover:border-primary/25 hover:shadow-float relative flex min-w-0 flex-col gap-0 rounded-[22px] p-5 transition-[box-shadow,border-color] sm:p-5 xl:p-6'>
      <div className='flex items-center gap-2.5'>
        <CategoryBadge order={order} />
        <time
          title={formatDate(order.created_at)}
          dateTime={order.created_at}
          className='text-muted-foreground text-[13px]'
        >
          {formatPostedAt(order.created_at)}
        </time>
        <SaveOrderButton order={order} className='z-10 -my-1.5 -mr-2 ml-auto' />
      </div>
      <h3 className='mt-4 text-[20px] leading-tight font-bold'>
        <Link
          to={ROUTES.order(order.id)}
          className='hover:text-primary focus-visible:after:ring-primary transition-colors after:absolute after:inset-0 after:rounded-[22px] focus-visible:outline-none focus-visible:after:ring-2'
        >
          <span className='line-clamp-2'>{order.title}</span>
        </Link>
      </h3>
      <p className='mt-1.5 text-[19px] font-semibold tracking-tight'>
        {formatPrice(order.price) ?? 'По договорённости'}
      </p>
      <p className='text-muted-foreground mt-2 mb-4 line-clamp-2 text-[15px] leading-[1.5] wrap-anywhere'>
        {order.description}
      </p>
      <div className='mt-auto'>
        {place && (
          <p className='text-muted-foreground mb-4 flex items-center gap-1.5 text-[13px]'>
            <MapPin size={16} aria-hidden='true' className='shrink-0' />
            <span className='truncate'>{place}</span>
          </p>
        )}
        <div className='border-border flex items-center gap-2 border-t pt-3.5 text-sm font-medium'>
          <Avatar
            src={order.photo_url}
            name={name}
            className='size-8 text-xs'
          />
          <span className='truncate'>{name}</span>
          {order.user_rating != null && (
            <span className='inline-flex items-center gap-1 text-[13px]'>
              <Star
                size={15}
                className='fill-amber-400 text-amber-400'
                aria-label='Рейтинг'
              />
              {order.user_rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
