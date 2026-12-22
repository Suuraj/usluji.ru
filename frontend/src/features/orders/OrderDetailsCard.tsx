import { CalendarDays, MapPin } from 'lucide-react';
import { CategoryBadge } from '@/features/catalog/CategoryBadge';
import { SaveOrderButton } from '@/features/catalog/SaveOrderButton';
import type { Order } from '@/shared/api';
import { formatDate, formatDistance } from '@/shared/lib/format';
import { Card } from '@/shared/ui/Card';

export function OrderDetailsCard({ order }: { order: Order }) {
  const place = [order.address, formatDistance(order.distance)]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card className='bg-surface rounded-3xl p-5 sm:p-8'>
      <div className='mb-4 flex items-center justify-between gap-3'>
        <CategoryBadge order={order} />
        <SaveOrderButton order={order} className='-my-1.5 -mr-2' />
      </div>
      <h1 className='min-w-0 text-2xl leading-tight font-extrabold tracking-tight wrap-anywhere sm:text-4xl'>
        {order.title}
      </h1>

      <div className='text-muted-foreground mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm sm:mt-5'>
        <time className='flex items-center gap-2' dateTime={order.created_at}>
          <CalendarDays aria-hidden='true' className='size-4 shrink-0' />
          {formatDate(order.created_at)}
        </time>
        {place && (
          <span className='flex min-w-0 items-start gap-2 wrap-anywhere'>
            <MapPin aria-hidden='true' className='mt-0.5 size-4 shrink-0' />
            {place}
          </span>
        )}
      </div>
    </Card>
  );
}
