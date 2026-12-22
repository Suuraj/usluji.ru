import { useState } from 'react';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  MapPin,
  Pencil,
  Send,
  Star,
} from 'lucide-react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/useAuth';
import { OrderCard } from '@/features/catalog/OrderCard';
import { OrderCardSkeleton } from '@/features/catalog/CatalogCardSkeleton';
import { useUserOrders } from '@/features/orders/queries';
import { OfferOrderModal } from '@/features/profiles/OfferOrderModal';
import { useOfferToUser, useProfile } from '@/features/profiles/queries';
import { ROUTES } from '@/shared/config/routes';
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { Avatar } from '@/shared/ui/Avatar';
import { BackButton } from '@/shared/ui/BackButton';
import { Badge } from '@/shared/ui/Badge';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Skeleton } from '@/shared/ui/Skeleton';
import { TelegramIcon } from '@/shared/ui/TelegramIcon';

export function ProfilePage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const { data, isLoading, refetch } = useProfile(id);
  const { profile, orders = [] } = data ?? {};
  const isMe = user?.id === id;
  const telegramUsername = profile?.tg_username?.trim().replace(/^@/, '');
  const myOrdersQuery = useUserOrders(
    user?.id ?? '',
    Boolean(user && !isMe && isOfferModalOpen),
  );
  const offerMutation = useOfferToUser(id);
  useDocumentTitle(profile ? `${profile.name} — Услужи` : 'Профиль — Услужи');

  const handleOffer = (orderId: string) => {
    offerMutation.mutate(orderId, {
      onSuccess: () => {
        setIsOfferModalOpen(false);
        toast.success('Предложение отправлено');
      },
    });
  };

  return (
    <div className='space-y-5'>
      <BackButton fallbackTo={ROUTES.profiles} />
      {isLoading ? (
        <div role='status' aria-label='Загрузка профиля' className='space-y-5'>
          <Card className='space-y-4 rounded-3xl p-6 sm:p-8'>
            <Skeleton className='size-20 rounded-full' />
            <Skeleton className='h-9 w-3/5 max-w-64' />
            <Skeleton className='h-5 w-2/5 max-w-40' />
          </Card>
          <div className='grid gap-4 md:grid-cols-2'>
            <OrderCardSkeleton />
            <OrderCardSkeleton />
          </div>
        </div>
      ) : profile ? (
        <>
          <Card className='overflow-hidden rounded-3xl p-0 sm:p-0'>
            <div className='bg-accent-soft h-16 sm:h-24' />
            <div className='px-6 pb-6 sm:px-8 sm:pb-8'>
              <Avatar
                src={profile.photo_url}
                name={profile.name}
                className='border-surface bg-surface-muted relative -mt-10 size-20 border-4 text-3xl sm:-mt-12 sm:size-24 sm:text-4xl'
              />
              <div className='mt-3 flex flex-wrap items-start justify-between gap-5'>
                <div className='min-w-0 flex-1 basis-52'>
                  <h1 className='text-foreground text-3xl font-extrabold tracking-tight break-words sm:text-4xl'>
                    {profile.name}
                  </h1>
                  {profile.role && (
                    <p className='text-muted-foreground mt-1 text-base break-words'>
                      {profile.role}
                    </p>
                  )}
                  {(profile.rating != null || profile.address) && (
                    <div className='mt-4 flex flex-wrap gap-2'>
                      {profile.rating != null && (
                        <Badge variant='rating' className='gap-1.5'>
                          <Star aria-hidden='true' className='size-3.5' />
                          <span className='sr-only'>Рейтинг </span>
                          {profile.rating.toLocaleString('ru-RU', {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          })}
                        </Badge>
                      )}
                      {profile.address && (
                        <Badge
                          variant='secondary'
                          className='max-w-full gap-1.5 whitespace-normal'
                        >
                          <MapPin
                            aria-hidden='true'
                            className='size-3.5 shrink-0'
                          />
                          <span className='min-w-0 break-words'>
                            {profile.address}
                          </span>
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
                <div className='flex w-full flex-wrap gap-2 sm:w-auto'>
                  {isMe ? (
                    <Link
                      to={ROUTES.settings}
                      className={buttonVariants({ variant: 'secondary' })}
                    >
                      <Pencil aria-hidden='true' className='size-4' />
                      Редактировать профиль
                    </Link>
                  ) : (
                    <Button onClick={() => setIsOfferModalOpen(true)}>
                      <Send aria-hidden='true' className='size-4' />
                      Предложить заказ
                    </Button>
                  )}
                  {telegramUsername && (
                    <a
                      href={`https://t.me/${encodeURIComponent(telegramUsername)}`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className={buttonVariants({ variant: 'secondary' })}
                    >
                      <TelegramIcon className='size-5' />
                      Telegram
                      <ArrowUpRight aria-hidden='true' className='size-3.5' />
                    </a>
                  )}
                </div>
              </div>
              {profile.description && (
                <section className='border-border mt-6 border-t pt-6'>
                  <h2 className='text-foreground text-lg font-bold'>О себе</h2>
                  <p className='text-muted-foreground mt-2 max-w-prose leading-relaxed break-words whitespace-pre-wrap'>
                    {profile.description}
                  </p>
                </section>
              )}
            </div>
          </Card>
          <section aria-labelledby='profile-orders' className='space-y-4'>
            <h2
              id='profile-orders'
              className='text-foreground flex flex-wrap items-center gap-2.5 text-xl font-bold tracking-tight sm:text-2xl'
            >
              Актуальные заказы{' '}
              <Badge variant='secondary'>{orders.length}</Badge>
            </h2>
            {orders.length ? (
              <div className='grid gap-4 md:grid-cols-2'>
                {orders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            ) : (
              <EmptyState
                message={
                  isMe
                    ? 'У вас пока нет активных заказов.'
                    : 'У этого пользователя пока нет активных заказов.'
                }
              >
                <BriefcaseBusiness
                  aria-hidden='true'
                  className='text-primary order-first size-6'
                />
              </EmptyState>
            )}
          </section>
          <OfferOrderModal
            isOpen={isOfferModalOpen}
            onClose={() => setIsOfferModalOpen(false)}
            orders={myOrdersQuery.data ?? []}
            isLoading={myOrdersQuery.isLoading}
            isError={myOrdersQuery.isError}
            isPending={offerMutation.isPending}
            onRetry={() => void myOrdersQuery.refetch()}
            onOffer={handleOffer}
          />
        </>
      ) : (
        <EmptyState
          title='Не удалось открыть профиль'
          message='Возможно, профиль недоступен. Попробуйте загрузить его снова.'
          actionLabel='Повторить'
          onAction={() => void refetch()}
        />
      )}
    </div>
  );
}
