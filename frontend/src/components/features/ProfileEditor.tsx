import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useProfile, useUpdateProfile } from '../../hooks/queries/profiles';
import {
  type UpdateProfileFormValues,
  type UpdateProfilePayload,
  updateProfileSchema,
} from '../../schemas/forms';
import { Button, Card, Input, ProfileIcon } from '../ui/Base';
import { TelegramAuth } from './TelegramAuth';

interface ProfileEditorProps {
  user: { id: string; name: string } | null;
  onAuth: (data: unknown) => void;
  onLogout: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const ProfileEditor = ({
  user,
  onAuth,
  onLogout,
  isDarkMode,
  toggleTheme,
}: ProfileEditorProps) => {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const { data: profileData } = useProfile(user?.id ?? '', true, Boolean(user));
  const updateProfileMutation = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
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

  useEffect(() => {
    if (profileData?.profile) {
      reset({
        name: profileData.profile.name || '',
        role: profileData.profile.role ?? '',
        description: profileData.profile.description ?? '',
        address: profileData.profile.address ?? '',
        lat: profileData.profile.location?.lat ?? null,
        lng: profileData.profile.location?.lng ?? null,
      });
    }
  }, [profileData, reset]);

  const onSubmit = async (data: UpdateProfilePayload) => {
    setStatusMessage(null);
    try {
      await updateProfileMutation.mutateAsync({
        name: data.name,
        role: data.role ?? null,
        description: data.description ?? null,
        address: data.address ?? null,
        lat: data.lat ?? null,
        lng: data.lng ?? null,
      });
      setStatusMessage('Изменения сохранены');
    } catch {
      setError('root', { message: 'Ошибка при сохранении' });
    }
  };

  if (!user) {
    return (
      <div className='mx-auto mt-12 max-w-md'>
        <Card className='rounded-4xl p-10 text-center'>
          <div className='mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-stone-100 text-stone-500 dark:bg-stone-800'>
            <ProfileIcon className='h-10 w-10' />
          </div>
          <h2 className='mb-6 text-xl font-bold uppercase'>Авторизация</h2>
          <div className='flex justify-center'>
            <TelegramAuth onAuth={onAuth} />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className='mx-auto max-w-3xl'>
      <Card className='rounded-4xl p-10'>
        <div className='mb-6 flex items-center justify-between'>
          <h2 className='text-xl font-black tracking-widest uppercase'>
            Мой профиль
          </h2>
          <Button
            variant='secondary'
            onClick={toggleTheme}
            className='px-4 py-1 font-bold'
          >
            {isDarkMode ? 'Светлая тема' : 'Темная тема'}
          </Button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className='space-y-6 border-t border-stone-100 pt-6 text-left dark:border-stone-800'
        >
          <Input
            label='Имя'
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label='Специализация'
            error={errors.role?.message}
            {...register('role')}
          />
          <Input
            label='О себе'
            type='textarea'
            error={errors.description?.message}
            {...register('description')}
          />
          <Input
            label='Адрес'
            error={errors.address?.message}
            {...register('address')}
          />

          {errors.root?.message && (
            <p className='text-center text-xs font-black tracking-widest text-red-500 uppercase'>
              {errors.root.message}
            </p>
          )}
          {statusMessage && (
            <p className='text-center text-xs font-black tracking-widest text-emerald-600 uppercase dark:text-emerald-400'>
              {statusMessage}
            </p>
          )}

          <div className='flex flex-col items-center gap-6 pt-4'>
            <Button
              type='submit'
              isDisabled={isSubmitting || updateProfileMutation.isPending}
              className='px-12 py-4'
            >
              Сохранить
            </Button>
            <Button variant='danger' onClick={onLogout}>
              Выйти
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
