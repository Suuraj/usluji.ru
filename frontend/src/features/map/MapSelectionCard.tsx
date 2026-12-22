import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Briefcase,
  Star,
  X,
} from 'lucide-react';
import { formatDistance, formatPrice } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { buttonVariants } from '@/shared/ui/Button';
import type { MapSelection } from '@/features/map/MapView';
import { ROUTES } from '@/shared/config/routes';

export function MapSelectionCard({
  items,
  onClose,
}: {
  items: MapSelection[];
  onClose: () => void;
}) {
  const [current, setCurrent] = useState(0);
  const index = current % items.length;
  const selection = items[index];
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className='pointer-events-none absolute inset-x-0 bottom-5 z-[500] px-3 pb-2 sm:right-auto sm:left-4 sm:w-[25rem] sm:px-0'>
      <section
        ref={cardRef}
        tabIndex={-1}
        aria-labelledby='map-selection-title'
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            onClose();
          }
        }}
        className='border-border bg-surface pointer-events-auto rounded-2xl border p-4 shadow-xl'
      >
        {items.length > 1 && (
          <div className='mb-1 flex items-center justify-between text-sm font-medium'>
            <Button
              size='icon'
              variant='secondary'
              aria-label='Предыдущая карточка'
              onClick={() =>
                setCurrent((index + items.length - 1) % items.length)
              }
            >
              <ChevronLeft size={17} />
            </Button>
            <span aria-live='polite'>
              {index + 1} из {items.length}
            </span>
            <Button
              size='icon'
              variant='secondary'
              aria-label='Следующая карточка'
              onClick={() => setCurrent((index + 1) % items.length)}
            >
              <ChevronRight size={17} />
            </Button>
          </div>
        )}
        <div className='flex items-start gap-3'>
          {selection.type === 'profile' ? (
            <Avatar
              src={selection.item.photo_url}
              name={selection.item.name}
              className='size-11 shrink-0'
            />
          ) : (
            <span className='bg-accent-soft text-primary grid size-11 shrink-0 place-items-center rounded-xl'>
              <Briefcase aria-hidden='true' className='size-5' />
            </span>
          )}
          <div className='min-w-0 flex-1'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <p className='text-muted-foreground text-xs font-bold'>
                {selection.type === 'order' ? 'Заказ' : 'Исполнитель'}
              </p>
              <Button
                variant='ghost'
                size='icon'
                onClick={onClose}
                aria-label='Закрыть карточку'
                className='size-8'
              >
                <X aria-hidden='true' className='size-4' />
              </Button>
            </div>
            <h2
              id='map-selection-title'
              className='text-foreground mt-1 truncate font-bold'
            >
              {selection.type === 'order'
                ? selection.item.title
                : selection.item.name}
            </h2>
            {selection.type === 'order' ? (
              <>
                <p className='text-muted-foreground mt-1 line-clamp-2 text-sm'>
                  {[
                    selection.item.address,
                    formatDistance(selection.item.distance),
                  ]
                    .filter(Boolean)
                    .join(' · ') || selection.item.description}
                </p>
                <p className='text-foreground mt-2 text-sm font-semibold'>
                  {formatPrice(selection.item.price) ?? 'По договорённости'}
                </p>
              </>
            ) : (
              <>
                <p className='text-muted-foreground mt-1 line-clamp-2 text-sm'>
                  {[
                    selection.item.role || 'Исполнитель',
                    selection.item.address || selection.item.description,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {selection.item.rating != null && (
                  <p className='text-foreground mt-2 text-sm font-semibold'>
                    <Star
                      aria-hidden='true'
                      className='fill-warning text-warning mr-1 inline size-4'
                    />
                    {selection.item.rating.toFixed(1)}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
        <Link
          to={
            selection.type === 'order'
              ? ROUTES.order(selection.item.id)
              : ROUTES.profile(selection.item.id)
          }
          className={buttonVariants({
            className: 'mt-3 w-full font-bold',
          })}
        >
          Открыть {selection.type === 'order' ? 'заказ' : 'профиль'}
          <ArrowUpRight aria-hidden='true' className='size-4' />
        </Link>
      </section>
    </div>
  );
}
