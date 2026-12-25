import { Button } from '@/shared/ui/Button';

export function OrderFormActions({
  editing,
  isDirty,
  isPending,
  onCancel,
}: {
  editing: boolean;
  isDirty: boolean;
  isPending: boolean;
  onCancel: () => void;
}) {
  const label = editing ? 'Сохранить изменения' : 'Опубликовать заказ';
  const pendingLabel = editing ? 'Сохраняем…' : 'Публикуем заказ';
  return (
    <div className='flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
      <Button variant='ghost' size='lg' onClick={onCancel} disabled={isPending}>
        {editing ? 'Отмена' : 'К заказам'}
      </Button>
      <Button
        type='submit'
        size='lg'
        disabled={isPending || (editing && !isDirty)}
        aria-busy={isPending}
      >
        {isPending ? pendingLabel : label}
      </Button>
    </div>
  );
}
