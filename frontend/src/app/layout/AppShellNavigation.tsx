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
  { to: ROUTES.profiles, label: 'Профили', Icon: Users },
  { to: ROUTES.map, label: 'Карта', Icon: Map },
  { to: ROUTES.activity, label: 'Мои', Icon: Layers },
];

export function AppShellNavigation() {
  return (
    <nav
      aria-label='Основная навигация'
      className='hidden items-stretch gap-5 self-stretch lg:flex xl:gap-8'
    >
      {links.map(({ to, label }) => (
        <NavLink key={to} to={to} className='nav-link hover:text-primary'>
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
      className='bg-surface/95 text-muted-foreground fixed right-0 bottom-0 left-0 z-40 grid grid-cols-4 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden'
    >
      {links.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          className='nav-link min-h-16 flex-col justify-center gap-1 text-xs'
        >
          <Icon className='size-5' aria-hidden='true' />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
