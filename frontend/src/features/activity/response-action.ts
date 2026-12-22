export type ActivityResponseAction = 'cancel' | 'accept' | 'reject';

export const activityResponseConfirmation = {
  cancel: { title: 'Отменить отклик?', label: 'Отменить' },
  accept: { title: 'Принять предложение?', label: 'Принять' },
  reject: { title: 'Отклонить предложение?', label: 'Отклонить' },
} satisfies Record<ActivityResponseAction, { title: string; label: string }>;
