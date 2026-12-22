import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/shared/ui/Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application rendering failed', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className='mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 p-6 text-center'>
          <h1 className='text-foreground text-xl font-semibold'>
            Что-то пошло не так
          </h1>
          <p className='text-muted-foreground text-sm'>
            Обновите страницу и попробуйте снова.
          </p>
          <Button onClick={() => window.location.reload()}>
            Обновить страницу
          </Button>
        </main>
      );
    }

    return this.props.children;
  }
}
