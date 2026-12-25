import { ClipboardList, MapPin } from 'lucide-react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { LocationPicker } from '@/features/location/LocationPicker';
import type { OrderFormValues, OrderPayload } from '@/features/orders/schemas';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { Textarea } from '@/shared/ui/Textarea';

type OrderForm = UseFormReturn<OrderFormValues, unknown, OrderPayload>;

export function OrderFields({ form }: { form: OrderForm }) {
  const lat = useWatch({ control: form.control, name: 'lat' });
  const lng = useWatch({ control: form.control, name: 'lng' });
  const { errors } = form.formState;

  return (
    <>
      <Card className='space-y-5'>
        <h2 className='form-title'>
          <ClipboardList aria-hidden='true' />
          Что нужно сделать?
        </h2>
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

      <Card className='space-y-5'>
        <h2 className='form-title'>
          <MapPin aria-hidden='true' />
          Бюджет и место
        </h2>
        <div className='grid gap-5 sm:grid-cols-2'>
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
