import { useDocumentTitle } from '@/shared/lib/useDocumentTitle';
import { useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  List,
  Map as MapIcon,
  LoaderCircle,
  MapPin,
  RotateCw,
  Users,
} from 'lucide-react';
import { MapView, type MapSelection } from '@/features/map/MapView';
import { MapSelectionCard } from '@/features/map/MapSelectionCard';
import { useLocationContext } from '@/features/location/context';
import { useOrders } from '@/features/orders/queries';
import { useProfiles } from '@/features/profiles/queries';
import { SearchBar } from '@/features/catalog/SearchBar';
import { useSearchParams } from 'react-router';
import { OrderCard } from '@/features/catalog/OrderCard';
import { ProfileCard } from '@/features/catalog/ProfileCard';
import { gridClassName } from '@/features/catalog/CatalogGrid';
import { Button } from '@/shared/ui/Button';
import { SegmentedControl } from '@/shared/ui/SegmentedControl';

type MapFilter = 'all' | 'orders' | 'profiles';

const filters: { value: MapFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'orders', label: 'Заказы' },
  { value: 'profiles', label: 'Исполнители' },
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
  const list = url.get('view') === 'list';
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
  function updateView(key: 'type' | 'view' | 'q', value: string) {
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
  const isLoading =
    (showOrders && ordersQuery.isLoading) ||
    (showProfiles && profilesQuery.isLoading);
  const hasError =
    (showOrders && ordersQuery.isError) ||
    (showProfiles && profilesQuery.isError);
  const visible = [
    ...(showOrders ? orders : []),
    ...(showProfiles ? profiles : []),
  ];
  const hasObjects = visible.length > 0;
  const withoutCoordinates = list
    ? 0
    : visible.filter(
        (item) => item.location?.lat == null || item.location.lng == null,
      ).length;
  function statusMessage() {
    if (isLoading) return 'Загружаем объекты…';
    if (hasError)
      return hasObjects
        ? 'Часть объектов не загрузилась'
        : 'Не удалось загрузить объекты';
    if (withoutCoordinates)
      return `Без координат: ${withoutCoordinates}. Эти записи доступны в списке.`;
    if (!hasObjects)
      return searchQuery
        ? 'Ничего не найдено'
        : 'В этой зоне пока нет объектов';
  }
  const status = statusMessage();
  const canLoadOrders = showOrders && ordersQuery.hasNextPage;
  const canLoadProfiles = showProfiles && profilesQuery.hasNextPage;
  const isFetchingNextPage =
    (showOrders && ordersQuery.isFetchingNextPage) ||
    (showProfiles && profilesQuery.isFetchingNextPage);
  const loadMore = () => {
    if (canLoadOrders) void ordersQuery.fetchNextPage();
    if (canLoadProfiles) void profilesQuery.fetchNextPage();
  };
  const retry = () => {
    if (showOrders && ordersQuery.isError) {
      if (ordersQuery.isFetchNextPageError) void ordersQuery.fetchNextPage();
      else void ordersQuery.refetch();
    }
    if (showProfiles && profilesQuery.isError) {
      if (profilesQuery.isFetchNextPageError)
        void profilesQuery.fetchNextPage();
      else void profilesQuery.refetch();
    }
  };

  return (
    <section aria-labelledby='map-title' className='space-y-5 lg:space-y-7'>
      <div className='flex items-center justify-between gap-2'>
        <div>
          <h1
            id='map-title'
            className='text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl'
          >
            {list ? 'Список' : 'Карта'}
          </h1>
          <p className='text-muted-foreground mt-2 text-sm sm:text-base'>
            В радиусе {location.radius} км
          </p>
        </div>
        <Button
          variant='outline'
          onClick={() => updateView('view', list ? '' : 'list')}
        >
          {list ? <MapIcon size={17} /> : <List size={17} />}
          {list ? 'На карте' : 'Списком'}
        </Button>
      </div>
      <div className='border-border bg-surface overflow-hidden rounded-3xl border shadow-sm'>
        <div className='flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-center'>
          <div className='min-w-0 flex-1'>
            <SearchBar
              value={searchQuery}
              onChange={(q) => updateView('q', q)}
            />
          </div>
          <SegmentedControl
            ariaLabel='Тип результатов'
            value={filter}
            onValueChange={(value) =>
              updateView('type', value === 'all' ? '' : value)
            }
            options={filters}
            listClassName='w-full justify-between sm:justify-center lg:w-auto'
          />
        </div>
        {status && (
          <div className='bg-surface-muted mx-3 mb-3 flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 text-sm sm:mx-4'>
            <div role='status' className='flex items-center gap-2'>
              {isLoading ? (
                <LoaderCircle
                  aria-hidden='true'
                  className='text-primary size-4 shrink-0 animate-spin motion-reduce:animate-none'
                />
              ) : (
                <MapPin
                  aria-hidden='true'
                  className='text-primary size-4 shrink-0'
                />
              )}
              <span>{status}</span>
            </div>
            {withoutCoordinates > 0 && !hasError && !isLoading && (
              <Button
                variant='ghost'
                size='sm'
                className='text-primary'
                onClick={() => updateView('view', 'list')}
              >
                Открыть список
              </Button>
            )}
            {hasError && (
              <Button
                variant='ghost'
                size='sm'
                onClick={retry}
                className='text-primary'
              >
                <RotateCw aria-hidden='true' className='size-4' />
                Повторить
              </Button>
            )}
          </div>
        )}
        {list ? (
          <div className={gridClassName + ' bg-background p-3 sm:p-4'}>
            {showOrders &&
              orders.map((order) => <OrderCard key={order.id} order={order} />)}
            {showProfiles &&
              profiles.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
          </div>
        ) : (
          <div
            ref={mapFrameRef}
            className='border-border bg-surface-muted relative isolate h-[55dvh] min-h-88 border-y lg:h-[calc(100dvh-20rem)] lg:min-h-112'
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
        )}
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
                <span className='grid size-6 place-items-center rounded-lg bg-amber-100 text-amber-950 dark:bg-amber-300'>
                  <Users aria-hidden='true' className='size-3.5' />
                </span>
                Исполнители · {profiles.length}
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
    </section>
  );
}
