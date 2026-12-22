import type { ReactNode } from 'react';
import { AppShellHeader } from '@/app/layout/AppShellHeader';
import { MobileNavigation } from '@/app/layout/AppShellNavigation';

interface AppShellProps {
  children: ReactNode;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const AppShell = ({
  children,
  isDarkMode,
  toggleTheme,
}: AppShellProps) => (
  <div className='text-foreground min-h-dvh pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0'>
    <a
      className='focus:bg-surface sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-xl focus:p-3'
      href='#main'
    >
      К содержанию
    </a>
    <AppShellHeader isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
    {children}
    <MobileNavigation />
  </div>
);
