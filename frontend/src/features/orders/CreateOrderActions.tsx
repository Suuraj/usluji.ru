import { LoaderCircle, Send } from 'lucide-react';
import { Button } from '@/shared/ui/Button';

export function CreateOrderActions({
  isPending,
  onCancel,
}: {
  isPending: boolean;
  onCancel: () => void;
}) {
  return (
    <div className='flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
      <Button variant='ghost' size='lg' onClick={onCancel} disabled={isPending}>
        К заказам
      </Button>
      <Button
        type='submit'
        size='lg'
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? (
          <LoaderCircle aria-hidden='true' className='size-4 animate-spin' />
        ) : (
          <Send aria-hidden='true' className='size-4' />
        )}
        {isPending ? 'Публикуем заказ' : 'Опубликовать заказ'}
      </Button>
    </div>
  );
}
