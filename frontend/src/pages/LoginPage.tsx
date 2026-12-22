import { useState } from 'react';
import { FlaskConical, Send } from 'lucide-react';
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
    <div className='mx-auto w-full max-w-[500px] space-y-4 sm:py-5'>
      <BackButton fallbackTo={ROUTES.orders} />
      <Card className='rounded-3xl p-6 text-center sm:p-10'>
        <span className='bg-accent-soft text-primary mx-auto grid size-14 place-items-center rounded-2xl'>
          <Send aria-hidden='true' className='size-6' />
        </span>
        <h1 className='text-foreground mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl'>
          Войти в Услужи
        </h1>
        <p className='text-muted-foreground mx-auto mt-3 max-w-xs text-sm leading-relaxed sm:text-base'>
          Войдите через Telegram, чтобы открывать профили, создавать заказы и
          откликаться на них.
        </p>
        <TelegramAuth onAuth={login} />
      </Card>
      {import.meta.env.DEV && (
        <Card className='rounded-3xl p-5 sm:px-7'>
          <div className='flex flex-wrap items-center justify-between gap-4'>
            <div className='flex items-center gap-3'>
              <FlaskConical
                aria-hidden='true'
                className='text-muted-foreground size-5 shrink-0'
              />
              <div>
                <p className='text-foreground text-sm font-bold'>
                  Режим разработки
                </p>
                <p className='text-muted-foreground text-xs'>
                  Локальный тестовый аккаунт
                </p>
              </div>
            </div>
            <Button
              variant='secondary'
              onClick={() => void onDevLogin()}
              disabled={isDevLoginPending}
            >
              {isDevLoginPending
                ? 'Входим…'
                : 'Войти как тестовый пользователь'}
            </Button>
          </div>
          {devLoginFailed && (
            <StatusBanner variant='danger' className='mt-4'>
              Не удалось войти в тестовый аккаунт. Проверьте подключение к
              локальному серверу и повторите попытку.
            </StatusBanner>
          )}
        </Card>
      )}
    </div>
  );
}
