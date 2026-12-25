import { useSearchParams } from 'react-router';
import { MyOrdersPage } from '@/features/activity/MyOrdersPage';
import { MyResponsesPage } from '@/features/activity/MyResponsesPage';
import { useActivityCounts } from '@/features/activity/queries';
import { useAuth } from '@/features/auth/useAuth';
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { Badge } from '@/shared/ui/Badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs';

const tabs = [
  { id: 'orders', label: 'Заказы' },
  { id: 'responses', label: 'Отклики' },
  { id: 'offers', label: 'Входящие' },
  { id: 'sent', label: 'Исходящие' },
] as const;

export function ActivityPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab');
  const activeTab = tabs.find(({ id }) => id === tab) ?? tabs[0];
  const { data: counts } = useActivityCounts();
  useDocumentTitle(`${activeTab.label} — Мои — Услужи`);

  if (!user) return null;

  function selectTab(tab: string) {
    const next = new URLSearchParams(params);
    next.set('tab', tab);
    setParams(next);
  }

  return (
    <Tabs
      activationMode='manual'
      value={activeTab.id}
      onValueChange={selectTab}
    >
      <h1 className='sr-only'>Мои заказы, отклики и предложения</h1>
      <TabsList aria-label='Заказы, отклики и предложения'>
        {tabs.map(({ id, label }) => {
          const count = counts?.[id];
          return (
            <TabsTrigger
              key={id}
              value={id}
              className='max-[360px]:text-[11px] sm:px-2'
            >
              {label}
              {(id === 'offers' || id === 'sent') && (
                <span className='sr-only'> предложения</span>
              )}
              {count != null && count > 0 && (
                <Badge
                  variant='secondary'
                  className='hidden px-1.5 py-0.5 tabular-nums md:inline-flex'
                >
                  {count}
                </Badge>
              )}
            </TabsTrigger>
          );
        })}
      </TabsList>
      {tabs.map(({ id }) => (
        <TabsContent key={id} value={id}>
          {id === 'orders' ? (
            <MyOrdersPage userId={user.id} total={counts?.orders} />
          ) : (
            <MyResponsesPage list={id} userId={user.id} total={counts?.[id]} />
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
