import { zodResolver } from '@hookform/resolvers/zod';
import { Check, MapPin, UserRound } from 'lucide-react';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import type { Profile } from '@/shared/api';
import { LocationPicker } from '@/features/location/LocationPicker';
import { useUpdateProfile } from '@/features/profiles/queries';
import {
  type UpdateProfileFormValues,
  type UpdateProfilePayload,
  updateProfileSchema,
} from '@/features/profiles/schemas';
import { notifyFormError } from '@/shared/lib/errors';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { Skeleton } from '@/shared/ui/Skeleton';
import { Textarea } from '@/shared/ui/Textarea';

export function ProfileSettingsForm({
  profile,
  isLoading,
}: {
  profile?: Profile;
  isLoading: boolean;
}) {
  const updateMutation = useUpdateProfile();
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileFormValues, unknown, UpdateProfilePayload>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: '',
      role: '',
      description: '',
      address: '',
      lat: null,
      lng: null,
    },
  });
  const lat = useWatch({ control, name: 'lat' });
  const lng = useWatch({ control, name: 'lng' });

  useEffect(() => {
    if (!profile) return;
    reset(
      {
        name: profile.name,
        role: profile.role ?? '',
        description: profile.description ?? '',
        address: profile.address ?? '',
        lat: profile.location?.lat ?? null,
        lng: profile.location?.lng ?? null,
      },
      { keepDirtyValues: true },
    );
  }, [profile, reset]);

  const onSubmit = (data: UpdateProfilePayload) => {
    updateMutation.mutate(
      {
        name: data.name,
        role: data.role ?? null,
        description: data.description ?? null,
        address: data.address ?? null,
        lat: data.lat ?? null,
        lng: data.lng ?? null,
      },
      {
        onSuccess: () => {
          reset({
            ...data,
            role: data.role ?? '',
            description: data.description ?? '',
            address: data.address ?? '',
          });
          toast.success('Изменения сохранены');
        },
      },
    );
  };

  if (isLoading) {
    return (
      <Card
        role='status'
        aria-label='Загрузка настроек профиля'
        className='space-y-4 rounded-3xl p-5 sm:p-7'
      >
        <Skeleton className='h-7 w-48' />
        <Skeleton className='h-11 w-full' />
        <Skeleton className='h-28 w-full' />
      </Card>
    );
  }

  return (
    <Card className='rounded-3xl p-5 sm:p-7'>
      <form
        onSubmit={handleSubmit(onSubmit, notifyFormError)}
        aria-busy={updateMutation.isPending}
      >
        <fieldset disabled={updateMutation.isPending} className='space-y-5'>
          <legend className='text-foreground mb-4 flex items-center gap-2 text-lg font-bold'>
            <UserRound aria-hidden='true' className='text-primary size-5' />О
            вас
          </legend>
          <div className='grid gap-5 sm:grid-cols-2'>
            <Input
              label='Имя'
              autoComplete='name'
              aria-required='true'
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label='Специализация'
              placeholder='Например, мастер на час'
              error={errors.role?.message}
              {...register('role')}
            />
          </div>
          <Textarea
            label='О себе'
            placeholder='Расскажите, с какими задачами вы можете помочь'
            error={errors.description?.message}
            {...register('description')}
          />
        </fieldset>
        <div className='border-border my-6 border-t' />
        <fieldset disabled={updateMutation.isPending} className='space-y-4'>
          <legend className='text-foreground mb-2 flex items-center gap-2 text-lg font-bold'>
            <MapPin aria-hidden='true' className='text-primary size-5' />
            Местоположение
          </legend>
          <p className='text-muted-foreground text-sm'>
            Укажите район или точку на карте, чтобы вас было проще найти
            поблизости.
          </p>
          <Input
            label='Адрес или район'
            placeholder='Например, район Сокол'
            error={errors.address?.message}
            {...register('address')}
          />
          <LocationPicker
            value={lat != null && lng != null ? { lat, lng } : null}
            onChange={(coordinates) => {
              setValue('lat', coordinates?.lat ?? null, { shouldDirty: true });
              setValue('lng', coordinates?.lng ?? null, { shouldDirty: true });
            }}
          />
        </fieldset>
        <div className='border-border mt-6 flex flex-wrap items-center justify-end gap-3 border-t pt-5'>
          {isDirty && (
            <>
              <span
                role='status'
                className='text-muted-foreground mr-auto text-sm'
              >
                Есть несохранённые изменения
              </span>
              <Button
                variant='ghost'
                disabled={updateMutation.isPending}
                onClick={() => reset()}
              >
                Отменить правки
              </Button>
            </>
          )}
          <Button
            type='submit'
            disabled={!isDirty || updateMutation.isPending}
            className='w-full sm:w-auto'
          >
            <Check aria-hidden='true' className='size-4' />
            {updateMutation.isPending ? 'Сохраняем…' : 'Сохранить изменения'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
