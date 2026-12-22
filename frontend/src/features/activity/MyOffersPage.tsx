import { Inbox } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import type { Response } from '@/shared/api';
import {
  useMyOffers,
  useUpdateResponseStatus,
} from '@/features/activity/queries';
import { ActivityResponseCard } from '@/features/activity/ActivityResponseCard';
import {
  activityResponseConfirmation,
  type ActivityResponseAction,
} from '@/features/activity/response-action';
import { OrderCardSkeleton } from '@/features/catalog/CatalogCardSkeleton';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { ROUTES } from '@/shared/config/routes';

export function MyOffersPage({
  userId,
  enabled = true,
}: {
  userId: string;
  enabled?: boolean;
}) {
  const navigate = useNavigate();
  const {
    data: offers = [],
    isLoading,
    isError,
    refetch,
  } = useMyOffers(enabled);
  const updateMutation = useUpdateResponseStatus();
  const [pendingAction, setPendingAction] = useState<{
    offer: Response;
    action: ActivityResponseAction;
  } | null>(null);

  const confirmAction = () => {
    if (!pendingAction || pendingAction.action === 'cancel') return;
    const status = pendingAction.action === 'accept' ? 'accepted' : 'rejected';
    updateMutation.mutate(
      {
        responseId: pendingAction.offer.id,
        orderId: pendingAction.offer.order_id,
        status,
      },
      {
        onSuccess: () => {
          setPendingAction(null);
          toast.success(
            status === 'accepted'
              ? 'Предложение принято'
              : 'Предложение отклонено',
          );
        },
      },
    );
  };

  if (isLoading)
    return (
      <div
        role='status'
        aria-label='Загрузка предложений'
        className='grid gap-4 md:grid-cols-2'
      >
        {Array.from({ length: 2 }, (_, index) => (
          <OrderCardSkeleton key={index} />
        ))}
      </div>
    );
  if (isError)
    return (
      <EmptyState
        message='Не удалось загрузить предложения'
        actionLabel='Повторить'
        onAction={() => void refetch()}
      />
    );
  if (offers.length === 0)
    return (
      <EmptyState
        title='Пока нет входящих предложений'
        message='Здесь появятся заказы, которые вам предложат напрямую.'
        actionLabel='Открыть мой профиль'
        onAction={() => navigate(ROUTES.profile(userId))}
      >
        <span className='bg-warning/10 text-warning order-first grid size-12 place-items-center rounded-2xl'>
          <Inbox aria-hidden='true' className='size-5' />
        </span>
      </EmptyState>
    );

  return (
    <>
      <div className='grid gap-4 md:grid-cols-2'>
        {offers.map((offer) => (
          <ActivityResponseCard
            key={offer.id}
            response={offer}
            mode='offer'
            isPending={updateMutation.isPending}
            onAction={(action) => setPendingAction({ offer, action })}
          />
        ))}
      </div>
      <ConfirmDialog
        isOpen={pendingAction !== null}
        onClose={() => setPendingAction(null)}
        onConfirm={confirmAction}
        title={
          pendingAction
            ? activityResponseConfirmation[pendingAction.action].title
            : 'Подтвердите действие'
        }
        description={
          pendingAction?.action === 'accept'
            ? 'После принятия вы сможете связаться с заказчиком.'
            : 'Предложение останется в списке со статусом «Отклонён».'
        }
        confirmLabel={
          pendingAction
            ? activityResponseConfirmation[pendingAction.action].label
            : undefined
        }
        confirmVariant={
          pendingAction?.action === 'accept' ? 'primary' : 'danger'
        }
        cancelLabel='Назад'
        isPending={updateMutation.isPending}
      />
    </>
  );
}
