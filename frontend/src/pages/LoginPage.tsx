import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '@/features/auth/useAuth';
import { TelegramAuth } from '@/features/auth/TelegramAuth';
import { ROUTES } from '@/shared/config/routes';
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { BackButton } from '@/shared/ui/BackButton';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { StatusBanner } from '@/shared/ui/StatusBanner';

export function LoginPage() {
  const { user, login } = useAuth();
  const [isDevLoginPending, setIsDevLoginPending] = useState(false);
  const [devLoginFailed, setDevLoginFailed] = useState(false);
  const { state } = useLocation();
  const from =
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'string' &&
    /^\/(?![/\\])/.test(state.from) &&
    !/[\t\n\r]/.test(state.from)
      ? state.from
      : ROUTES.orders;
  useDocumentTitle('Вход — Услужи');

  const onDevLogin = async () => {
    setIsDevLoginPending(true);
    setDevLoginFailed(false);
    try {
      const didLogin = await login({ id_token: 'dev' });
      setDevLoginFailed(!didLogin);
    } finally {
      setIsDevLoginPending(false);
    }
  };

  if (user) return <Navigate to={from} replace />;

  return (
    <div className='mx-auto w-full max-w-125 space-y-4 sm:py-5'>
      <BackButton fallbackTo={ROUTES.orders} />
      <Card className='text-center sm:p-10'>
        <h1 className='mt-5'>Войти</h1>
        <p className='text-muted-foreground mx-auto mt-3 max-w-xs text-sm leading-relaxed sm:text-base'>
          Войдите, чтобы открывать профили, создавать заказы и откликаться на
          них.
        </p>
        <TelegramAuth onAuth={login} />
      </Card>
      {import.meta.env.DEV && (
        <Card className='text-center'>
          <Button
            variant='secondary'
            onClick={() => void onDevLogin()}
            disabled={isDevLoginPending}
          >
            {isDevLoginPending ? 'Входим…' : 'Войти как тестовый пользователь'}
          </Button>
          {devLoginFailed && (
            <StatusBanner variant='danger' className='mt-4'>
              Не удалось войти в тестовый аккаунт.
            </StatusBanner>
          )}
        </Card>
      )}
    </div>
  );
}
