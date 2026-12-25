import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { useMemo, useRef, useState } from 'react';
import { Briefcase, Users } from 'lucide-react';
import { MapView, type MapSelection } from '@/features/map/MapView';
import { MapSelectionCard } from '@/features/map/MapSelectionCard';
import { useLocationContext } from '@/features/location/context';
import { useOrders } from '@/features/orders/queries';
import { useProfiles } from '@/features/profiles/queries';
import { SearchBar } from '@/features/catalog/SearchBar';
import { useSearchParams } from 'react-router';
import { Button } from '@/shared/ui/Button';
import { SegmentedControl } from '@/shared/ui/SegmentedControl';

type MapFilter = 'all' | 'orders' | 'profiles';

const filters: { value: MapFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'orders', label: 'Заказы' },
  { value: 'profiles', label: 'Профили' },
];

export function MapPage() {
  useDocumentTitle('Карта — Услужи');
  const { location } = useLocationContext();
  const [url, setUrl] = useSearchParams();
  const searchQuery = url.get('q') ?? '';
  const params = {
    lat: location.lat,
    lng: location.lng,
    radius: location.radius * 1000,
    q: searchQuery.trim() || undefined,
  };
  const filter =
    filters.find((option) => option.value === url.get('type'))?.value ?? 'all';
  const showOrders = filter !== 'profiles';
  const showProfiles = filter !== 'orders';
  const ordersQuery = useOrders(params, showOrders);
  const profilesQuery = useProfiles(params, showProfiles);
  const orders = useMemo(
    () => ordersQuery.data?.pages.flatMap((page) => page) ?? [],
    [ordersQuery.data],
  );
  const profiles = useMemo(
    () => profilesQuery.data?.pages.flatMap((page) => page) ?? [],
    [profilesQuery.data],
  );
  function updateFilter(key: 'type' | 'q', value: string) {
    setSelection([]);
    setUrl(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }
  const [picked, setSelection] = useState<MapSelection[]>([]);
  const mapFrameRef = useRef<HTMLDivElement>(null);
  const items = picked.filter((entry) =>
    (entry.type === 'order' ? orders : profiles).some(
      (item) => item.id === entry.item.id,
    ),
  );
  const selection = items[0];
  const canLoadOrders = showOrders && ordersQuery.hasNextPage;
  const canLoadProfiles = showProfiles && profilesQuery.hasNextPage;
  const isFetchingNextPage =
    (showOrders && ordersQuery.isFetchingNextPage) ||
    (showProfiles && profilesQuery.isFetchingNextPage);
  const loadMore = () => {
    if (canLoadOrders) void ordersQuery.fetchNextPage();
    if (canLoadProfiles) void profilesQuery.fetchNextPage();
  };

  return (
    <div className='bg-surface shadow-card overflow-hidden rounded-3xl border'>
      <div className='flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-center'>
        <div className='min-w-0 flex-1'>
          <SearchBar
            value={searchQuery}
            onChange={(q) => updateFilter('q', q)}
          />
        </div>
        <SegmentedControl
          ariaLabel='Тип результатов'
          value={filter}
          onValueChange={(value) =>
            updateFilter('type', value === 'all' ? '' : value)
          }
          options={filters}
          listClassName='w-full justify-between sm:justify-center lg:w-auto'
        />
      </div>
      <div
        ref={mapFrameRef}
        className='bg-surface-muted relative isolate h-[55dvh] min-h-88 border-y lg:h-[calc(100dvh-20rem)] lg:min-h-112'
      >
        <MapView
          mode='browse'
          center={location}
          className='h-full w-full'
          orders={orders}
          profiles={profiles}
          searchQuery={searchQuery}
          filter={filter}
          selection={selection}
          onSelect={setSelection}
        />
        {selection && (
          <MapSelectionCard
            key={selection.item.id}
            items={items}
            onClose={() => {
              setSelection([]);
              mapFrameRef.current
                ?.querySelector<HTMLElement>('.map-canvas')
                ?.focus({ preventScroll: true });
            }}
          />
        )}
      </div>
      <div className='flex flex-wrap items-center justify-between gap-3 p-3 sm:px-5'>
        <div className='text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium sm:text-sm'>
          {showOrders && (
            <span className='flex items-center gap-1.5'>
              <span className='bg-primary text-primary-foreground grid size-6 place-items-center rounded-lg'>
                <Briefcase aria-hidden='true' className='size-3.5' />
              </span>
              Заказы · {orders.length}
              {canLoadOrders && '+'}
            </span>
          )}
          {showProfiles && (
            <span className='flex items-center gap-1.5'>
              <span className='bg-accent-soft text-primary grid size-6 place-items-center rounded-lg'>
                <Users aria-hidden='true' className='size-3.5' />
              </span>
              Профили · {profiles.length}
              {canLoadProfiles && '+'}
            </span>
          )}
        </div>
        {(canLoadOrders || canLoadProfiles) && (
          <Button
            variant='secondary'
            size='sm'
            onClick={loadMore}
            disabled={isFetchingNextPage}
            className='whitespace-nowrap'
          >
            {isFetchingNextPage ? 'Загружаем…' : 'Загрузить ещё'}
          </Button>
        )}
      </div>
    </div>
  );
}
