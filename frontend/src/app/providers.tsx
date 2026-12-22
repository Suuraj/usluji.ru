import type { ReactNode } from 'react';
import { useLayoutEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, useLocation, useNavigationType } from 'react-router';
import { Toaster } from 'sonner';
import { ErrorBoundary } from '@/app/ErrorBoundary';
import { SavedContext, useBookmarks } from '@/features/catalog/useSavedOrders';
import { AuthProvider } from '@/features/auth/AuthContext';
import { LocationProvider } from '@/features/location/LocationContext';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function SavedProvider({ children }: { children: ReactNode }) {
  const value = useBookmarks();
  return (
    <SavedContext.Provider value={value}>{children}</SavedContext.Provider>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();

  const navigationType = useNavigationType();
  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <BrowserRouter>
          <ScrollToTop />
          <AuthProvider>
            <SavedProvider>
              <LocationProvider>{children}</LocationProvider>
            </SavedProvider>
          </AuthProvider>
        </BrowserRouter>
      </ErrorBoundary>
      <Toaster position='top-right' theme='system' richColors />
    </QueryClientProvider>
  );
}
