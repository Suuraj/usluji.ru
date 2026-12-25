export const activityResponseConfirmation = {
  cancel: {
    title: 'Отменить отклик?',
    label: 'Отменить отклик',
    description: 'Заказчик больше не увидит этот отклик.',
    success: 'Отклик отменён',
  },
  withdraw: {
    title: 'Отозвать предложение?',
    label: 'Отозвать',
    description:
      'Получатель больше не увидит это предложение. Сам заказ останется в каталоге.',
    success: 'Предложение отозвано',
  },
  accept: {
    title: 'Принять предложение?',
    label: 'Принять',
    description: 'После принятия вы сможете связаться с заказчиком.',
    success: 'Предложение принято',
  },
  reject: {
    title: 'Отклонить предложение?',
    label: 'Отклонить',
    description: 'Предложение останется во входящих со статусом «Отклонено».',
    success: 'Предложение отклонено',
  },
};

export type ActivityResponseAction = keyof typeof activityResponseConfirmation;
