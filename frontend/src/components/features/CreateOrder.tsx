import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useCreateOrder } from '../../hooks/queries/orders';
import {
  type CreateOrderFormValues,
  type CreateOrderPayload,
  createOrderSchema,
} from '../../schemas/forms';
import { Button, Card, Input } from '../ui/Base';

export const CreateOrder = ({
  onCreated,
}: {
  onCreated: (id: string) => void;
}) => {
  const createOrderMutation = useCreateOrder();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrderFormValues, unknown, CreateOrderPayload>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: {
      title: '',
      description: '',
      address: '',
      price: null,
      lat: null,
      lng: null,
    },
  });

  const onSubmit = async (data: CreateOrderPayload) => {
    try {
      const created = await createOrderMutation.mutateAsync({
        title: data.title,
        description: data.description,
        address: data.address ?? null,
        price: data.price ?? null,
        lat: data.lat ?? null,
        lng: data.lng ?? null,
      });

      if (created?.id) {
        onCreated(created.id);
      } else {
        setError('root', { message: 'Не удалось создать заказ' });
      }
    } catch {
      setError('root', { message: 'Не удалось создать заказ' });
    }
  };

  return (
    <div className='mx-auto max-w-3xl text-left'>
      <Card className='rounded-4xl p-10'>
        <div className='mb-6 flex items-end justify-between'>
          <h2 className='text-xl font-black tracking-widest text-stone-700 uppercase dark:text-stone-300'>
            Новый заказ
          </h2>
          {errors.root?.message && (
            <p className='mb-1 animate-pulse text-xs font-black tracking-widest text-red-500 uppercase'>
              {errors.root.message}
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className='space-y-6 border-t border-stone-100 pt-6 dark:border-stone-800'
        >
          <Input
            label='Что нужно сделать?'
            error={errors.title?.message}
            {...register('title')}
          />

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <Input
              label='Бюджет (₽)'
              inputMode='numeric'
              error={errors.price?.message}
              {...register('price', {
                setValueAs: (val: string) => {
                  const trimmed = String(val ?? '').trim();
                  if (trimmed === '') return null;
                  const parsed = Number(trimmed);
                  return Number.isNaN(parsed) ? NaN : parsed;
                },
              })}
            />
            <Input
              label='Адрес'
              error={errors.address?.message}
              {...register('address')}
            />
          </div>

          <Input
            label='Подробности'
            type='textarea'
            error={errors.description?.message}
            {...register('description')}
          />

          <div className='flex justify-center pt-4'>
            <Button
              type='submit'
              isDisabled={isSubmitting || createOrderMutation.isPending}
              className='px-12 py-4'
            >
              Опубликовать
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
