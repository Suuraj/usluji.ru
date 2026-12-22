import { useEffect, useState } from 'react';
import { LoaderCircle, RotateCw, Send } from 'lucide-react';
import { api, type TelegramAuthRequest } from '@/shared/api';
import { Button } from '@/shared/ui/Button';
import { StatusBanner } from '@/shared/ui/StatusBanner';

interface Props {
  onAuth: (data: TelegramAuthRequest) => Promise<boolean>;
}

interface TelegramLogin {
  init(
    options: {
      client_id: string;
      nonce: string;
      scope: string[];
      lang: string;
    },
    callback: (result: { id_token?: string; error?: string }) => void,
  ): void;
  open(): void;
}

declare global {
  interface Window {
    Telegram?: { Login?: TelegramLogin };
  }
}

export function TelegramAuth({ onAuth }: Props) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<
    'loading' | 'ready' | 'popup' | 'pending' | 'failed' | 'unavailable'
  >('loading');
  const retry = () => {
    setState('loading');
    setAttempt((n) => n + 1);
  };
  useEffect(() => {
    const controller = new AbortController();
    const script = document.createElement('script');
    let timer = window.setTimeout(fail, 12000);
    function fail() {
      if (controller.signal.aborted) return;
      controller.abort();
      setState('unavailable');
    }
    async function prepare() {
      const config = await api.startTelegramLogin(controller.signal);
      if (controller.signal.aborted) return;
      if (!window.Telegram?.Login) {
        await new Promise<void>((resolve, reject) => {
          script.src = 'https://oauth.telegram.org/js/telegram-login.js';
          script.async = true;
          script.onload = () => resolve();
          script.onerror = reject;
          document.head.append(script);
        });
      }
      if (controller.signal.aborted) return;
      const sdk = window.Telegram?.Login;
      if (!sdk) return fail();
      let submitted = false;
      sdk.init(
        { ...config, scope: ['profile'], lang: 'ru' },
        async (result) => {
          if (controller.signal.aborted || submitted) return;
          if (!result?.id_token) {
            setState(result?.error === 'popup_closed' ? 'ready' : 'failed');
            return;
          }
          submitted = true;
          window.clearTimeout(timer);
          setState('pending');
          const success = await onAuth({ id_token: result.id_token });
          if (!success && !controller.signal.aborted) setState('failed');
        },
      );
      window.clearTimeout(timer);
      timer = window.setTimeout(fail, 10 * 60 * 1000);
      setState('ready');
    }
    void prepare().catch(fail);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      script.remove();
    };
  }, [attempt, onAuth]);

  function open() {
    try {
      setState('popup');
      window.Telegram!.Login!.open();
    } catch {
      setState('failed');
    }
  }

  return (
    <div className='mt-7 space-y-3'>
      {state === 'unavailable' || state === 'failed' ? (
        <>
          <StatusBanner variant='warning'>
            {state === 'failed'
              ? 'Вход не завершён. Разрешите всплывающие окна и попробуйте ещё раз.'
              : 'Вход через Telegram недоступен. Попробуйте загрузить его заново.'}
          </StatusBanner>
          <Button variant='secondary' onClick={retry}>
            <RotateCw size={17} />
            Повторить загрузку
          </Button>
        </>
      ) : state === 'ready' ? (
        <Button onClick={open} className='w-full'>
          <Send size={18} />
          Войти через Telegram
        </Button>
      ) : (
        <>
          <p
            role='status'
            className='text-muted-foreground flex min-h-11 items-center justify-center gap-2 text-sm'
          >
            <LoaderCircle
              aria-hidden='true'
              className='size-4 motion-safe:animate-spin'
            />
            {state === 'loading'
              ? 'Загружаем вход через Telegram…'
              : state === 'popup'
                ? 'Подтвердите вход в Telegram'
                : 'Входим…'}
          </p>
          {state === 'popup' && (
            <Button variant='secondary' onClick={retry}>
              Начать заново
            </Button>
          )}
        </>
      )}
    </div>
  );
}
