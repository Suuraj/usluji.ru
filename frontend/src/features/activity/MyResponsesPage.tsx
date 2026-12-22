import { Send } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import type { Response } from '@/shared/api';
import { useDeleteResponse, useMyResponses } from '@/features/activity/queries';
import { ActivityResponseCard } from '@/features/activity/ActivityResponseCard';
import {
  activityResponseConfirmation,
  type ActivityResponseAction,
} from '@/features/activity/response-action';
import { OrderCardSkeleton } from '@/features/catalog/CatalogCardSkeleton';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { ROUTES } from '@/shared/config/routes';

export function MyResponsesPage({ enabled = true }: { enabled?: boolean }) {
  const navigate = useNavigate();
  const {
    data: responses = [],
    isLoading,
    isError,
    refetch,
  } = useMyResponses(enabled);
  const deleteMutation = useDeleteResponse();
  const [pendingAction, setPendingAction] = useState<{
    response: Response;
    action: ActivityResponseAction;
  } | null>(null);

  const confirmAction = () => {
    if (!pendingAction) return;
    deleteMutation.mutate(
      {
        responseId: pendingAction.response.id,
        orderId: pendingAction.response.order_id,
      },
      {
        onSuccess: () => {
          setPendingAction(null);
          toast.success('Отклик отменён');
        },
      },
    );
  };

  if (isLoading)
    return (
      <div
        role='status'
        aria-label='Загрузка откликов'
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
        message='Не удалось загрузить отклики'
        actionLabel='Повторить'
        onAction={() => void refetch()}
      />
    );
  if (responses.length === 0)
    return (
      <EmptyState
        title='Вы пока не откликались на заказы'
        message='Найдите дело, с которым можете помочь, и отправьте отклик.'
        actionLabel='Найти заказы'
        onAction={() => navigate(ROUTES.orders)}
      >
        <span className='bg-accent-soft text-primary order-first grid size-12 place-items-center rounded-2xl'>
          <Send aria-hidden='true' className='size-5' />
        </span>
      </EmptyState>
    );

  return (
    <>
      <div className='grid gap-4 md:grid-cols-2'>
        {responses.map((response) => (
          <ActivityResponseCard
            key={response.id}
            response={response}
            mode='response'
            isPending={deleteMutation.isPending}
            onAction={(action) => setPendingAction({ response, action })}
          />
        ))}
      </div>
      <ConfirmDialog
        isOpen={pendingAction !== null}
        onClose={() => setPendingAction(null)}
        onConfirm={confirmAction}
        title={activityResponseConfirmation.cancel.title}
        description='Заказчик больше не увидит этот отклик.'
        confirmLabel={activityResponseConfirmation.cancel.label}
        cancelLabel='Оставить отклик'
        isPending={deleteMutation.isPending}
      />
    </>
  );
}
