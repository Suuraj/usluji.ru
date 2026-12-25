import { Bookmark } from 'lucide-react';
import type { Order } from '@/shared/api';
import { useSavedOrders } from './useSavedOrders';

export function SaveOrderButton({ order }: { order: Order }) {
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
      className='icon-button text-muted-foreground aria-pressed:text-primary relative z-10 -my-1.5 -mr-2 ml-auto'
    >
      <Bookmark
        size={21}
        strokeWidth={1.8}
        fill={saved ? 'currentColor' : 'none'}
      />
    </button>
  );
}
