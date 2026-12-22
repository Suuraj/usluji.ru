import type { ReactNode } from 'react';
import { matchPath, useLocation } from 'react-router';
import { ROUTES } from '@/shared/config/routes';

const wide = [ROUTES.orders, ROUTES.profiles, ROUTES.map, ROUTES.saved];
const medium = [ROUTES.orderPattern, ROUTES.profilePattern, ROUTES.activity];

export function PageContainer({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const matches = (pattern: string) => matchPath(pattern, pathname);
  if (wide.some(matches)) return children;
  const width = medium.some(matches) ? 'max-w-[1000px]' : 'max-w-3xl';
  return <div className={`mx-auto ${width}`}>{children}</div>;
}
