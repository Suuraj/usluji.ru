import { DeferredMenu } from '@/shared/ui/DeferredPopup';
import { Link, NavLink } from 'react-router';
import { Bookmark, LogOut, Moon, Settings, Sun, User } from 'lucide-react';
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
    <header className='bg-surface sticky top-0 z-40 border-b'>
      <div className='page-width flex h-14 items-center gap-2 whitespace-nowrap max-[360px]:w-[calc(100%-1.25rem)] max-[360px]:gap-1 lg:h-16 lg:gap-4 xl:gap-9'>
        <Link
          to={ROUTES.orders}
          aria-label='Услужи'
          className='flex shrink-0 items-center gap-2 text-xl font-extrabold tracking-tighter md:text-2xl'
        >
          <svg
            aria-hidden='true'
            className='text-primary size-8 max-[360px]:size-7 md:size-9'
            viewBox='0 0 44 44'
          >
            <use href='/usluji.svg#mark' />
          </svg>
          <span className='hidden min-[480px]:inline'>Услужи</span>
        </Link>
        <div className='flex max-w-[32vw] min-w-0 lg:max-w-32 xl:max-w-44'>
          <LocationControls compact />
        </div>
        <AppShellNavigation />
        <div className='ml-auto flex shrink-0 items-center sm:gap-1 xl:gap-2'>
          <Link
            to={ROUTES.create}
            aria-label='Создать заказ'
            className={buttonVariants({
              size: 'sm',
              className:
                'dark:bg-accent-soft dark:text-primary dark:hover:bg-primary/20 mr-1 max-[360px]:px-2 max-sm:text-[13px] sm:mr-2 sm:min-h-10 sm:px-4',
            })}
          >
            Создать заказ
          </Link>
          <NavLink
            to={ROUTES.saved}
            title='Сохранённые заказы'
            aria-label='Сохранённые заказы'
            className={({ isActive }) =>
              cn(
                'icon-button relative max-sm:size-9',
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
            className='icon-button max-sm:hidden'
          >
            <ThemeIcon size={20} />
          </button>
          {!user && (
            <Link
              to={ROUTES.login}
              className='hover:text-primary hidden items-center gap-2 font-semibold sm:flex'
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
                className={cn('icon-button ml-1 size-9', !user && 'sm:hidden')}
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
                        <User />
                        Мой профиль
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={ROUTES.settings}>
                        <Settings />
                        Настройки
                      </Link>
                    </DropdownMenuItem>
                  </>
                ) : (
                  <DropdownMenuItem asChild>
                    <Link to={ROUTES.login}>
                      <User />
                      Войти
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className='sm:hidden' onSelect={toggleTheme}>
                  <ThemeIcon />
                  {themeLabel}
                </DropdownMenuItem>
                {user && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={logout}>
                      <LogOut />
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
