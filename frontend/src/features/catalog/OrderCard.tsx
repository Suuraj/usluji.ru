import { Pencil } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '@/features/auth/useAuth';
import type { Order } from '@/shared/api';
import { Rating } from '@/shared/ui/Rating';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';
import { formatDate, formatPrice, formatPostedAt } from '@/shared/lib/format';
import { ROUTES } from '@/shared/config/routes';
import { CategoryBadge } from './CategoryBadge';
import { CardLocation } from './CardLocation';
import { SaveOrderButton } from './SaveOrderButton';

export function OrderCard({ order }: { order: Order }) {
  const { user } = useAuth();
  const name = order.user_name || 'Заказчик';
  return (
    <Card className='catalog-card'>
      <div className='card-meta gap-2'>
        <CategoryBadge order={order} />
        <span aria-hidden='true'>·</span>
        <time title={formatDate(order.created_at)} dateTime={order.created_at}>
          {formatPostedAt(order.created_at)}
        </time>
        <SaveOrderButton order={order} />
        {user?.id === order.user_id && (
          <Link
            to={ROUTES.editOrder(order.id)}
            aria-label={`Редактировать заказ «${order.title}»`}
            title='Редактировать заказ'
            className='icon-button relative z-10 -my-1.5 -mr-2'
          >
            <Pencil aria-hidden='true' className='size-4' />
          </Link>
        )}
      </div>
      <h2 className='mt-2.5'>
        <Link to={ROUTES.order(order.id)} className='card-link'>
          <span className='line-clamp-2'>{order.title}</span>
        </Link>
      </h2>
      <p className='mt-1 text-lg font-semibold'>
        {formatPrice(order.price) ?? 'По договорённости'}
      </p>
      <p className='card-description mt-2.5 mb-4 line-clamp-3'>
        {order.description}
      </p>
      <div className='mt-auto space-y-4'>
        <CardLocation item={order} />
        <div className='card-footer'>
          <Avatar
            src={order.photo_url}
            name={name}
            className='size-7 text-xs'
          />
          <span className='truncate'>{name}</span>
          <Rating value={order.user_rating} />
        </div>
      </div>
    </Card>
  );
}
