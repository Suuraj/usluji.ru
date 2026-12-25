import { Toaster } from 'sonner';
import { AppShell } from '@/app/layout/AppShell';
import { PageContainer } from '@/app/layout/PageContainer';
import { AppRoutes } from '@/app/routes';
import { useTheme } from '@/shared/lib/useTheme';

export default function App() {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <AppShell isDarkMode={isDarkMode} toggleTheme={toggleTheme}>
      <main
        id='main'
        tabIndex={-1}
        className='page-width pt-4 pb-10 focus:outline-none lg:pt-7'
      >
        <PageContainer>
          <AppRoutes />
        </PageContainer>
      </main>
      <Toaster
        position='top-right'
        closeButton
        toastOptions={{ closeButtonAriaLabel: 'Закрыть уведомление' }}
        theme={isDarkMode ? 'dark' : 'light'}
        richColors
      />
    </AppShell>
  );
}
