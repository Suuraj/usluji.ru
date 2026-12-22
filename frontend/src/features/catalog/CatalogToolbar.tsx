import { lazy, Suspense, useState, useRef } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import {
  defaultLocation,
  useLocationContext,
} from '@/features/location/context';
import { formatPrice } from '@/shared/lib/format';
import type { CatalogParams } from './useCatalogParams';
import { SortMenu } from './SortMenu';

const CatalogFiltersDialog = lazy(() => import('./CatalogFiltersDialog'));

export function CatalogToolbar({
  params,
  profiles,
  count,
  hasMore,
}: {
  params: CatalogParams;
  profiles: boolean;
  count: number;
  hasMore: boolean;
}) {
  const { location, setRadius } = useLocationContext();
  const [open, setOpen] = useState(false);
  const filterButton = useRef<HTMLButtonElement>(null);
  const filters = [];
  if (params.minimum) {
    filters.push({
      label: profiles
        ? `Рейтинг от ${params.minimum.toLocaleString('ru-RU')}`
        : `От ${formatPrice(params.minimum)}`,
      remove: () => params.onMinimumChange(0),
    });
  }
  if (location.radius !== defaultLocation.radius) {
    filters.push({
      label: `До ${location.radius} км`,
      remove: () => setRadius(defaultLocation.radius),
    });
  }
  const changed = filters.length;
  function resetFilters() {
    setRadius(defaultLocation.radius);
    params.onMinimumChange(0);
  }
  return (
    <>
      <div
        className='mt-4 mb-3 flex items-center justify-between gap-2 sm:mt-6 sm:mb-4'
        id='catalog-results'
        tabIndex={-1}
      >
        <h2
          className='flex items-center gap-2.5 text-xl font-bold sm:text-[28px]'
          aria-live='polite'
        >
          {params.searchQuery
            ? 'Результаты'
            : profiles
              ? 'Исполнители'
              : 'Лента заказов'}
          <span className='text-muted-foreground text-[15px] font-medium tracking-normal sm:text-lg'>
            {count}
            {hasMore && '+'}
          </span>
        </h2>
        <div className='flex items-center gap-1 sm:gap-4'>
          <SortMenu
            activeTab={profiles ? 'profiles' : 'orders'}
            sortBy={params.sortBy}
            setSortBy={params.onSortChange}
          />
          <Button
            ref={filterButton}
            aria-haspopup='dialog'
            aria-expanded={open}
            aria-label='Фильтры'
            variant={changed ? 'primary' : 'outline'}
            className='rounded-xl px-3 font-medium sm:px-4'
            onClick={() => {
              setOpen(true);
            }}
          >
            <SlidersHorizontal size={17} />
            <span className='hidden sm:inline'>Фильтры</span>
            {changed > 0 && changed}
          </Button>
          {open && (
            <Suspense
              fallback={
                <span role='status' className='sr-only'>
                  Загружаем фильтры…
                </span>
              }
            >
              <CatalogFiltersDialog
                profiles={profiles}
                params={params}
                onReset={resetFilters}
                onClose={() => setOpen(false)}
                returnFocusRef={filterButton}
              />
            </Suspense>
          )}
        </div>
      </div>
      {changed > 0 && (
        <div className='mb-3 flex flex-wrap items-center gap-2 sm:mb-4'>
          {filters.map(({ label, remove }) => (
            <button
              key={label}
              type='button'
              aria-label={`Убрать фильтр «${label}»`}
              onClick={remove}
              className='bg-primary/10 text-primary hover:bg-primary/15 inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-sm font-medium'
            >
              {label}
              <X size={15} aria-hidden />
            </button>
          ))}
          {changed > 1 && (
            <button
              type='button'
              className='text-muted-foreground hover:text-foreground min-h-9 px-1 text-sm'
              onClick={resetFilters}
            >
              Сбросить
            </button>
          )}
        </div>
      )}
    </>
  );
}
