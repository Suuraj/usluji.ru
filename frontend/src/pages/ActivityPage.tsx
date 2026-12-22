import { useEffect } from 'react';
import { BriefcaseBusiness, Inbox, Plus, Send } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { MyOffersPage } from '@/features/activity/MyOffersPage';
import { MyOrdersPage } from '@/features/activity/MyOrdersPage';
import { MyResponsesPage } from '@/features/activity/MyResponsesPage';
import { useMyOffers, useMyResponses } from '@/features/activity/queries';
import { useAuth } from '@/features/auth/useAuth';
import { useInfiniteUserOrders } from '@/features/orders/queries';
import { ROUTES } from '@/shared/config/routes';
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs';

const tabs = [
  { id: 'orders', label: 'Заказы', icon: BriefcaseBusiness },
  { id: 'responses', label: 'Отклики', icon: Send },
  { id: 'offers', label: 'Предложения', icon: Inbox },
] as const;

export function ActivityPage() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab = tabs.find((tab) => tab.id === requestedTab)?.id ?? 'orders';
  const ordersQuery = useInfiniteUserOrders(userId);
  const responsesQuery = useMyResponses();
  const offersQuery = useMyOffers();
  const counts = {
    orders: ordersQuery.data?.pages.reduce(
      (total, page) => total + page.length,
      0,
    ),
    responses: responsesQuery.data?.length,
    offers: offersQuery.data?.length,
  };
  useDocumentTitle('Мои дела — Услужи');

  useEffect(() => {
    if (requestedTab === activeTab) return;
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set('tab', activeTab);
        return next;
      },
      { replace: true },
    );
  }, [activeTab, requestedTab, setSearchParams]);

  const selectTab = (value: string) => {
    const selectedTab = tabs.find((tab) => tab.id === value);
    if (!selectedTab) return;
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set('tab', selectedTab.id);
      return next;
    });
  };

  return (
    <section className='space-y-5'>
      <PageHeader
        title='Мои дела'
        description='Управляйте своими заказами, откликами и входящими предложениями.'
        action={
          activeTab === 'orders' &&
          Boolean(counts.orders) && (
            <Link to={ROUTES.create} className={buttonVariants()}>
              <Plus aria-hidden='true' className='size-4' />
              Создать заказ
            </Link>
          )
        }
      />
      <Tabs value={activeTab} onValueChange={selectTab}>
        <TabsList
          aria-label='Разделы моих дел'
          className='border-border bg-surface grid h-auto w-full grid-cols-3 gap-1 rounded-2xl border p-1.5 sm:w-auto'
        >
          {tabs.map(({ id, label, icon: Icon }) => {
            const count = counts[id];
            const hasMore = id === 'orders' && ordersQuery.hasNextPage;
            return (
              <TabsTrigger
                key={id}
                value={id}
                className='data-[state=active]:bg-accent-soft data-[state=active]:text-primary min-h-11 flex-col gap-1.5 rounded-xl px-1 text-[11px] leading-tight font-bold sm:flex-row sm:gap-2 sm:px-4 sm:text-sm'
              >
                <Icon aria-hidden='true' className='size-4 shrink-0' />
                {label}
                {count != null && count > 0 && (
                  <Badge
                    variant='secondary'
                    className='hidden min-w-5 justify-center px-1.5 py-0.5 tabular-nums sm:inline-flex'
                  >
                    {count}
                    {hasMore && '+'}
                  </Badge>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
        <TabsContent value='orders' className='mt-5'>
          <MyOrdersPage userId={userId} enabled={activeTab === 'orders'} />
        </TabsContent>
        <TabsContent value='responses' className='mt-5'>
          <MyResponsesPage enabled={activeTab === 'responses'} />
        </TabsContent>
        <TabsContent value='offers' className='mt-5'>
          <MyOffersPage userId={userId} enabled={activeTab === 'offers'} />
        </TabsContent>
      </Tabs>
    </section>
  );
}
