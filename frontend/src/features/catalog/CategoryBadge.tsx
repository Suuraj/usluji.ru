import type { Order } from '@/shared/api';
import { categoryOf } from './categories';

export function CategoryBadge({ order }: { order: Order }) {
  const { Icon, tone, label } = categoryOf(order);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium ${tone}`}
    >
      <Icon aria-hidden='true' size={15} />
      {label}
    </span>
  );
}
