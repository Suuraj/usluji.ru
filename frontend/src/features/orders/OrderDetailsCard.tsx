import { CalendarDays, MapPin } from 'lucide-react';
import { CategoryBadge } from '@/features/catalog/CategoryBadge';
import { SaveOrderButton } from '@/features/catalog/SaveOrderButton';
import type { Order } from '@/shared/api';
import { formatDate, formatPlace } from '@/shared/lib/format';
import { Card } from '@/shared/ui/Card';

export function OrderDetailsCard({ order }: { order: Order }) {
  const place = formatPlace(order);

  return (
    <Card>
      <div className='mb-4 flex items-center'>
        <CategoryBadge order={order} />
        <SaveOrderButton order={order} />
      </div>
      <h1>{order.title}</h1>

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
