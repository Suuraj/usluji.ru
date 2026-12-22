import { Bookmark } from 'lucide-react';
import type { Order } from '@/shared/api';
import { useSavedOrders } from './useSavedOrders';
import { cn } from '@/shared/lib/cn';

export function SaveOrderButton({
  order,
  className,
}: {
  order: Order;
  className?: string;
}) {
  const { ids, toggle, busy, loading } = useSavedOrders();
  const saved = ids.includes(order.id);
  const label = saved ? 'Убрать из закладок' : 'Сохранить заказ';
  return (
    <button
      type='button'
      aria-label={label}
      title={label}
      aria-pressed={saved}
      disabled={busy || loading}
      onClick={() => toggle(order.id)}
      className={cn(
        'hover:text-primary hover:bg-accent-soft relative flex size-10 shrink-0 items-center justify-center rounded-full transition-colors',
        saved ? 'text-primary' : 'text-muted-foreground',
        className,
      )}
    >
      <Bookmark
        size={21}
        strokeWidth={1.8}
        fill={saved ? 'currentColor' : 'none'}
      />
    </button>
  );
}
