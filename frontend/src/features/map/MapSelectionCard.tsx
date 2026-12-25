import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Briefcase,
  X,
} from 'lucide-react';
import { formatPlace, formatPrice } from '@/shared/lib/format';
import { Rating } from '@/shared/ui/Rating';
import { Avatar } from '@/shared/ui/Avatar';
import { Button, buttonVariants } from '@/shared/ui/Button';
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
        className='popup-panel pointer-events-auto p-4'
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
              <ChevronLeft />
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
              <ChevronRight />
            </Button>
          </div>
        )}
        <div className='flex items-start gap-3'>
          {selection.type === 'profile' ? (
            <Avatar
              src={selection.item.photo_url}
              name={selection.item.name}
              className='size-11'
            />
          ) : (
            <span className='bg-accent-soft text-primary grid size-11 shrink-0 place-items-center rounded-xl'>
              <Briefcase aria-hidden='true' className='size-5' />
            </span>
          )}
          <div className='min-w-0 flex-1'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <p className='text-muted-foreground text-xs font-bold'>
                {selection.type === 'order' ? 'Заказ' : 'Профиль'}
              </p>
              <Button
                variant='ghost'
                size='icon'
                onClick={onClose}
                aria-label='Закрыть карточку'
                className='size-8'
              >
                <X aria-hidden='true' />
              </Button>
            </div>
            <h2 id='map-selection-title' className='mt-1 truncate text-base'>
              {selection.type === 'order'
                ? selection.item.title
                : selection.item.name}
            </h2>
            <p className='text-muted-foreground mt-1 line-clamp-2 text-sm'>
              {selection.type === 'order'
                ? formatPlace(selection.item) || selection.item.description
                : [
                    selection.item.role,
                    selection.item.address || selection.item.description,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
            </p>
            <div className='mt-2 text-sm font-semibold'>
              {selection.type === 'order' ? (
                (formatPrice(selection.item.price) ?? 'По договорённости')
              ) : (
                <Rating value={selection.item.rating} />
              )}
            </div>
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
          <ArrowUpRight aria-hidden='true' />
        </Link>
      </section>
    </div>
  );
}
