import { DeferredMenu } from '@/shared/ui/DeferredPopup';
import { Link, NavLink } from 'react-router';
import {
  Bookmark,
  LogOut,
  Moon,
  Plus,
  Settings,
  Sun,
  User,
} from 'lucide-react';
import { AppShellNavigation } from '@/app/layout/AppShellNavigation';
import { Avatar } from '@/shared/ui/Avatar';
import { buttonVariants } from '@/shared/ui/Button';

import { ROUTES } from '@/shared/config/routes';
import { useAuth } from '@/features/auth/useAuth';

import { LocationControls } from '@/features/location/LocationControls';
import { useSavedOrders } from '@/features/catalog/useSavedOrders';
import { cn } from '@/shared/lib/cn';

interface AppShellHeaderProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export function AppShellHeader({
  isDarkMode,
  toggleTheme,
}: AppShellHeaderProps) {
  const { user, logout } = useAuth();

  const { ids } = useSavedOrders();
  const themeLabel = isDarkMode ? 'Светлая тема' : 'Тёмная тема';
  const ThemeIcon = isDarkMode ? Sun : Moon;
  return (
    <header className='bg-surface border-border sticky top-0 z-40 border-b'>
      <div className='page-width flex h-[60px] items-center gap-2 whitespace-nowrap min-[1100px]:gap-5 md:gap-4 lg:h-[76px] lg:gap-3 xl:gap-9'>
        <Link
          to={ROUTES.orders}
          aria-label='Услужи'
          className='flex shrink-0 items-center gap-1.5 text-[21px] font-extrabold tracking-[-.065em] md:gap-2 md:text-[27px]'
        >
          <img alt='' src='/usluji.svg' className='size-8 md:size-10' />
          <span className='hidden min-[360px]:inline'>Услужи</span>
        </Link>
        <div className='flex max-w-[32vw] min-w-0 lg:max-w-[126px] xl:max-w-44'>
          <LocationControls compact />
        </div>
        <AppShellNavigation />
        <div className='ml-auto flex items-center gap-0 sm:gap-1 xl:gap-2'>
          <NavLink
            to={ROUTES.saved}
            title='Сохранённые заказы'
            aria-label='Сохранённые заказы'
            className={({ isActive }) =>
              cn(
                'hover:bg-surface-muted relative flex size-9 items-center justify-center rounded-full sm:size-10',
                isActive && 'text-primary bg-accent-soft',
              )
            }
          >
            <Bookmark size={21} />
            {ids.length > 0 && (
              <span className='bg-primary border-surface absolute top-1.5 right-2 size-2.5 rounded-full border-2' />
            )}
          </NavLink>
          <button
            type='button'
            onClick={toggleTheme}
            title={themeLabel}
            aria-label={themeLabel}
            className='hover:bg-surface-muted hidden size-10 items-center justify-center rounded-full sm:inline-flex'
          >
            <ThemeIcon size={20} />
          </button>
          <Link
            to={ROUTES.create}
            aria-label='Создать заказ'
            className={buttonVariants({
              size: 'icon',
              className:
                'size-9 rounded-full sm:size-auto sm:rounded-xl sm:px-4 sm:py-3 md:mx-2 xl:mx-3',
            })}
          >
            <Plus className='size-[19px]' strokeWidth={2.25} />
            <span className='hidden sm:inline'>Создать заказ</span>
          </Link>
          {!user && (
            <Link
              to={ROUTES.login}
              className='hover:text-primary hidden items-center gap-1 text-[15px] font-semibold sm:flex md:gap-2'
            >
              <User size={20} />
              Войти
            </Link>
          )}
          <DeferredMenu
            trigger={
              <button
                type='button'
                aria-label='Меню пользователя'
                className={cn(
                  'hover:bg-surface-muted ml-1 flex size-9 items-center justify-center rounded-full',
                  !user && 'sm:hidden',
                )}
              >
                {user ? (
                  <Avatar
                    src={user.photo_url}
                    name={user.name}
                    className='size-9'
                  />
                ) : (
                  <User size={21} />
                )}
              </button>
            }
          >
            {({
              DropdownMenuContent,
              DropdownMenuItem,
              DropdownMenuSeparator,
            }) => (
              <DropdownMenuContent align='end' className='w-52'>
                {user ? (
                  <>
                    <DropdownMenuItem asChild>
                      <Link to={ROUTES.profile(user.id)}>
                        <User className='mr-2 size-4' />
                        Мой профиль
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={ROUTES.settings}>
                        <Settings className='mr-2 size-4' />
                        Настройки
                      </Link>
                    </DropdownMenuItem>
                  </>
                ) : (
                  <DropdownMenuItem asChild>
                    <Link to={ROUTES.login}>
                      <User className='mr-2 size-4' />
                      Войти
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className='sm:hidden' onSelect={toggleTheme}>
                  <ThemeIcon className='mr-2 size-4' />
                  {themeLabel}
                </DropdownMenuItem>
                {user && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={logout}>
                      <LogOut className='mr-2 size-4' />
                      Выйти
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            )}
          </DeferredMenu>
        </div>
      </div>
    </header>
  );
}
