import { BriefcaseBusiness } from 'lucide-react';
import { useNavigate } from 'react-router';
import { OrderCard } from '@/features/catalog/OrderCard';
import { useUserOrders } from '@/features/orders/queries';
import { ROUTES } from '@/shared/config/routes';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ActivityGrid } from './ActivityGrid';

export function MyOrdersPage({
  userId,
  total,
}: {
  userId: string;
  total?: number;
}) {
  const navigate = useNavigate();
  const query = useUserOrders(userId);

  return (
    <ActivityGrid
      query={query}
      total={total}
      empty={
        <EmptyState
          icon={BriefcaseBusiness}
          title='У вас пока нет заказов'
          message='Опишите задачу, чтобы получить отклики.'
          actionLabel='Создать первый заказ'
          onAction={() => navigate(ROUTES.create)}
        />
      }
    >
      {(order) => <OrderCard key={order.id} order={order} />}
    </ActivityGrid>
  );
}
