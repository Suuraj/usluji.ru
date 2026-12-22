import { useState } from 'react';
import { ArrowUpRight, LogOut } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '@/features/auth/useAuth';
import { ProfileSettingsForm } from '@/features/profiles/ProfileSettingsForm';
import { useProfile } from '@/features/profiles/queries';
import { ROUTES } from '@/shared/config/routes';
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { Avatar } from '@/shared/ui/Avatar';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PageHeader } from '@/shared/ui/PageHeader';

export function SettingsPage() {
  const { user, logout } = useAuth();
  const { data, isLoading, refetch } = useProfile(
    user?.id ?? '',
    true,
    Boolean(user),
  );
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  useDocumentTitle('Настройки профиля — Услужи');

  if (!user) return null;

  return (
    <div className='space-y-5'>
      <PageHeader
        title='Настройки профиля'
        description='Обновите информацию, которую видят другие пользователи.'
      />
      <Card className='flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:px-7'>
        <div className='flex min-w-0 flex-1 items-center gap-3'>
          <Avatar
            src={data?.profile.photo_url ?? user.photo_url}
            name={data?.profile.name ?? user.name}
            className='size-14 text-xl'
          />
          <div className='min-w-0'>
            <p className='text-foreground font-bold break-words'>
              {data?.profile.name ?? user.name}
            </p>
            {data?.profile.role && (
              <p className='text-muted-foreground text-sm break-words'>
                {data.profile.role}
              </p>
            )}
          </div>
        </div>
        <Link
          className={buttonVariants({ variant: 'secondary' })}
          to={ROUTES.profile(user.id)}
        >
          Открыть профиль
          <ArrowUpRight aria-hidden='true' className='size-4' />
        </Link>
      </Card>
      {data || isLoading ? (
        <ProfileSettingsForm
          key={user.id}
          profile={data?.profile}
          isLoading={isLoading}
        />
      ) : (
        <EmptyState
          title='Не удалось загрузить профиль'
          message='Повторите загрузку, чтобы отредактировать данные.'
          actionLabel='Повторить'
          onAction={() => void refetch()}
        />
      )}
      <Card className='flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:px-7'>
        <div>
          <h2 className='text-foreground text-lg font-bold'>Аккаунт</h2>
          <p className='text-muted-foreground mt-1 text-sm'>
            Выйти на этом устройстве
          </p>
        </div>
        <Button
          variant='secondary'
          className='text-danger'
          onClick={() => setIsLogoutDialogOpen(true)}
        >
          <LogOut aria-hidden='true' className='size-4' />
          Выйти
        </Button>
      </Card>
      <ConfirmDialog
        isOpen={isLogoutDialogOpen}
        onClose={() => setIsLogoutDialogOpen(false)}
        onConfirm={logout}
        title='Выйти из аккаунта?'
        description='Чтобы снова открыть настройки и свои дела, войдите через Telegram.'
        confirmLabel='Выйти'
        cancelLabel='Остаться'
      />
    </div>
  );
}
