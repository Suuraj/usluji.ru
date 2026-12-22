import { NavLink } from 'react-router';
import {
  ClipboardList,
  Map,
  Layers,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { ROUTES } from '@/shared/config/routes';

const links: {
  to: string;
  label: string;
  Icon: LucideIcon;
}[] = [
  { to: ROUTES.orders, label: 'Заказы', Icon: ClipboardList },
  { to: ROUTES.profiles, label: 'Исполнители', Icon: Users },
  { to: ROUTES.map, label: 'Карта', Icon: Map },
  { to: ROUTES.activity, label: 'Мои дела', Icon: Layers },
];

export function AppShellNavigation() {
  return (
    <nav
      aria-label='Основная навигация'
      className='hidden items-stretch gap-5 self-stretch lg:flex xl:gap-8'
    >
      {links.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `hover:text-primary relative flex items-center text-[15px] font-medium transition-colors ${isActive ? 'text-primary after:bg-primary font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-t-full' : ''}`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export function MobileNavigation() {
  return (
    <nav
      aria-label='Основная навигация'
      className='border-border bg-surface/95 fixed right-0 bottom-0 left-0 z-40 grid grid-cols-4 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden'
    >
      {links.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `relative flex min-h-16 flex-col items-center justify-center gap-1 px-0.5 text-[11px] font-medium transition-colors ${isActive ? 'bg-accent-soft text-primary after:bg-primary after:absolute after:top-0 after:h-0.5 after:w-8 after:rounded-full' : 'text-muted-foreground hover:bg-surface-muted'}`
          }
        >
          <Icon className='size-5' aria-hidden='true' />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
