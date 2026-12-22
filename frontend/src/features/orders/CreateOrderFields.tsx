import { ClipboardList, MapPin } from 'lucide-react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { LocationPicker } from '@/features/location/LocationPicker';
import type {
  CreateOrderFormValues,
  CreateOrderPayload,
} from '@/features/orders/schemas';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { Textarea } from '@/shared/ui/Textarea';

type CreateOrderForm = UseFormReturn<
  CreateOrderFormValues,
  unknown,
  CreateOrderPayload
>;

export function CreateOrderFields({ form }: { form: CreateOrderForm }) {
  const lat = useWatch({ control: form.control, name: 'lat' });
  const lng = useWatch({ control: form.control, name: 'lng' });
  const { errors } = form.formState;

  return (
    <>
      <Card className='bg-surface space-y-5 rounded-3xl p-5 sm:p-7'>
        <div className='flex items-center gap-3'>
          <div className='bg-accent-soft text-primary grid size-10 shrink-0 place-items-center rounded-xl'>
            <ClipboardList aria-hidden='true' className='size-5' />
          </div>
          <h2 className='text-lg font-extrabold tracking-tight sm:text-xl'>
            Что нужно сделать?
          </h2>
        </div>
        <Input
          label='Название'
          placeholder='Например, собрать шкаф'
          error={errors.title?.message}
          required
          {...form.register('title')}
        />
        <Textarea
          label='Описание'
          placeholder='Укажите объём работ, сроки и важные детали'
          error={errors.description?.message}
          required
          {...form.register('description')}
        />
      </Card>

      <Card className='bg-surface space-y-5 rounded-3xl p-5 sm:p-7'>
        <div className='flex items-center gap-3'>
          <div className='bg-warning/10 text-warning grid size-10 shrink-0 place-items-center rounded-xl'>
            <MapPin aria-hidden='true' className='size-5' />
          </div>
          <h2 className='text-lg font-extrabold tracking-tight sm:text-xl'>
            Бюджет и место
          </h2>
        </div>
        <div className='grid gap-4 sm:grid-cols-2'>
          <Input
            label='Бюджет, ₽'
            placeholder='По договорённости'
            inputMode='numeric'
            error={errors.price?.message}
            {...form.register('price')}
          />
          <Input
            label='Адрес'
            placeholder='Город, район или улица'
            error={errors.address?.message}
            {...form.register('address')}
          />
        </div>
        <LocationPicker
          value={lat != null && lng != null ? { lat, lng } : null}
          onChange={(coordinates) => {
            form.setValue('lat', coordinates?.lat ?? null, {
              shouldDirty: true,
            });
            form.setValue('lng', coordinates?.lng ?? null, {
              shouldDirty: true,
            });
          }}
        />
      </Card>
    </>
  );
}
