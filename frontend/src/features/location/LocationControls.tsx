import { DeferredPopup } from '@/shared/ui/DeferredPopup';
import { useState } from 'react';
import { Check, ChevronDown, LocateFixed, MapPin } from 'lucide-react';
import {
  radii,
  presetLocations,
  useLocationContext,
} from '@/features/location/context';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';

import { SegmentedControl } from '@/shared/ui/SegmentedControl';

const radiusOptions = radii.map((radius) => ({
  value: String(radius),
  label: `${radius} км`,
}));

export function LocationControls({ compact = false }: { compact?: boolean }) {
  const {
    location,
    setLocation,
    setRadius,
    resetLocation,
    detectLocation,
    isLocating,
  } = useLocationContext();
  const [isOpen, setIsOpen] = useState(true);

  return (
    <DeferredPopup
      kind='dialog'
      load={() => import('@/shared/ui/Popover')}
      trigger={
        <Button
          variant={compact ? 'ghost' : 'secondary'}
          className={cn(
            'max-w-full min-w-0',
            compact
              ? 'gap-1 px-0 hover:bg-transparent max-[375px]:text-[13px] md:gap-1.5 md:px-1'
              : 'rounded-full',
          )}
          aria-label={`Место поиска: ${location.label}, радиус ${location.radius} км`}
        >
          <MapPin aria-hidden='true' className='text-primary' />
          <span className='min-w-0 truncate'>
            {location.label}
            {!compact && ` · ${location.radius} км`}
          </span>
          <ChevronDown
            aria-hidden='true'
            className='text-muted-foreground max-[375px]:hidden'
          />
        </Button>
      }
    >
      {({ Popover, PopoverContent, PopoverTrigger }, trigger) => (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          <PopoverContent
            align='start'
            sideOffset={10}
            aria-label='Место поиска'
            className='w-[min(21rem,calc(100vw-1.5rem))]'
          >
            <fieldset className='min-w-0'>
              <legend className='mb-2 font-semibold'>Город</legend>
              <div className='grid gap-1'>
                {presetLocations.map((preset) => {
                  const selected =
                    preset.label === location.label &&
                    preset.lat === location.lat &&
                    preset.lng === location.lng;
                  return (
                    <Button
                      key={preset.label}
                      variant='ghost'
                      size='sm'
                      aria-pressed={selected}
                      onClick={() =>
                        setLocation({ ...preset, radius: location.radius })
                      }
                      className={cn(
                        'justify-between text-left',
                        selected &&
                          'bg-accent-soft text-primary hover:bg-accent-soft',
                      )}
                    >
                      {preset.label}
                      {selected && <Check aria-hidden='true' />}
                    </Button>
                  );
                })}
              </div>
            </fieldset>
            <div className='mt-4 space-y-3 border-t pt-4'>
              <p className='text-sm font-semibold'>Радиус поиска</p>
              <SegmentedControl
                ariaLabel='Радиус поиска'
                value={String(location.radius)}
                onValueChange={(selected) => {
                  const radius = radii.find(
                    (item) => String(item) === selected,
                  );
                  if (radius) setRadius(radius);
                }}
                options={radiusOptions}
                listClassName='grid w-full grid-cols-3'
              />
              <Button
                variant='secondary'
                onClick={detectLocation}
                disabled={isLocating}
                className='w-full'
              >
                <LocateFixed aria-hidden='true' className='text-primary' />
                <span aria-live='polite'>
                  {isLocating ? 'Определяем…' : 'Моё местоположение'}
                </span>
              </Button>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => {
                  resetLocation();
                  setIsOpen(false);
                }}
                className='text-muted-foreground w-full'
              >
                Сбросить настройки
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </DeferredPopup>
  );
}
