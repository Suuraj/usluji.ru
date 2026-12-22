import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { useNavigate } from 'react-router';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ROUTES } from '@/shared/config/routes';

export function NotFoundPage() {
  useDocumentTitle('Страница не найдена — Услужи');
  const navigate = useNavigate();

  return (
    <EmptyState
      title='Страница не найдена'
      message='Возможно, ссылка устарела или адрес введён неверно.'
      actionLabel='К заказам'
      onAction={() => navigate(ROUTES.orders)}
      className='my-12'
    />
  );
}
