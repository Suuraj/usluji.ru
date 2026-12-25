import { Inbox, MessageSquare, Send } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import type { Response } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { ActivityGrid } from './ActivityGrid';
import { ActivityResponseCard } from './ActivityResponseCard';
import {
  type ActivityList,
  useActivityList,
  useDeleteResponse,
  useUpdateResponseStatus,
} from './queries';
import {
  activityResponseConfirmation,
  type ActivityResponseAction,
} from './response-action';

const emptyStates = {
  offers: {
    icon: Inbox,
    title: 'Пока нет входящих предложений',
    message: 'Здесь появятся заказы, которые вам предложат напрямую.',
    actionLabel: 'Открыть мой профиль',
  },
  sent: {
    icon: Send,
    title: 'Пока нет исходящих предложений',
    message:
      'Откройте нужный профиль, нажмите «Предложить заказ» и выберите один из своих заказов.',
    actionLabel: 'Найти профиль',
  },
  responses: {
    icon: MessageSquare,
    title: 'Вы пока не откликались на заказы',
    message: 'Найдите дело, с которым можете помочь, и отправьте отклик.',
    actionLabel: 'Найти заказы',
  },
};

export function MyResponsesPage({
  list,
  userId,
  total,
}: {
  list: ActivityList;
  userId: string;
  total?: number;
}) {
  const navigate = useNavigate();
  const query = useActivityList(list);
  const remove = useDeleteResponse();
  const update = useUpdateResponseStatus();
  const busy = remove.isPending || update.isPending;
  const [pending, setPending] = useState<{
    response: Response;
    action: ActivityResponseAction;
  } | null>(null);
  const destination = {
    offers: ROUTES.profile(userId),
    sent: ROUTES.profiles,
    responses: ROUTES.orders,
  };
  const confirmation = pending && activityResponseConfirmation[pending.action];

  function confirm() {
    if (!pending || !confirmation || busy) return;
    const { response, action } = pending;
    const ids = { responseId: response.id, orderId: response.order_id };
    const callbacks = {
      onSettled: () => setPending(null),
      onSuccess: () => toast.success(confirmation.success),
    };
    if (action === 'cancel' || action === 'withdraw') {
      remove.mutate(ids, callbacks);
    } else {
      update.mutate(
        { ...ids, status: action === 'accept' ? 'accepted' : 'rejected' },
        callbacks,
      );
    }
  }

  return (
    <>
      <ActivityGrid
        query={query}
        total={total}
        empty={
          <EmptyState
            {...emptyStates[list]}
            onAction={() => navigate(destination[list])}
          />
        }
      >
        {(response) => (
          <ActivityResponseCard
            key={response.id}
            response={response}
            list={list}
            isPending={busy}
            onAction={(action) => setPending({ response, action })}
          />
        )}
      </ActivityGrid>
      {pending && confirmation && (
        <ConfirmDialog
          isOpen
          onClose={() => {
            if (!busy) setPending(null);
          }}
          onConfirm={confirm}
          title={confirmation.title}
          description={confirmation.description}
          confirmLabel={confirmation.label}
          confirmVariant={pending.action === 'accept' ? 'primary' : 'danger'}
          cancelLabel='Назад'
          isPending={busy}
        />
      )}
    </>
  );
}
