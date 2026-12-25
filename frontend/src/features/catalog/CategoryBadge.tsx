import type { Order } from '@/shared/api';
import { categoryOf } from './categories';

export function CategoryBadge({ order }: { order: Order }) {
  const { Icon, label } = categoryOf(order);
  return (
    <span className='card-meta font-medium'>
      <Icon aria-hidden='true' size={15} strokeWidth={1.7} />
      {label}
    </span>
  );
}
