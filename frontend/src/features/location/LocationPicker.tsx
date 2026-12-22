import { useId, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  LoaderCircle,
  LocateFixed,
  MapPin,
  X,
} from 'lucide-react';
import { useLocationContext } from '@/features/location/context';
import { MapView } from '@/features/map/MapView';
import { getCurrentPosition, type Coordinates } from '@/shared/lib/geolocation';
import { Button } from '@/shared/ui/Button';
import { StatusBanner } from '@/shared/ui/StatusBanner';

export function LocationPicker({
  value,
  onChange,
}: {
  value: Coordinates | null;
  onChange: (value: Coordinates | null) => void;
}) {
  const { location } = useLocationContext();
  const mapId = useId();
  const requestId = useRef(0);
  const [isLocating, setIsLocating] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [locationError, setLocationError] = useState('');
  const lat = value?.lat ?? location.lat;
  const lng = value?.lng ?? location.lng;
  const center = useMemo(() => ({ lat, lng }), [lat, lng]);

  const setPoint = (coordinates: Coordinates | null) => {
    requestId.current += 1;
    setIsLocating(false);
    setLocationError('');
    onChange(coordinates);
  };

  const locate = () => {
    const currentRequestId = ++requestId.current;
    setIsLocating(true);
    setLocationError('');
    getCurrentPosition(
      (coordinates) => {
        if (requestId.current === currentRequestId) setPoint(coordinates);
      },
      (message) => {
        if (requestId.current !== currentRequestId) return;
        setLocationError(message);
        setIsLocating(false);
      },
    );
  };

  return (
    <div className='border-border bg-surface-muted space-y-3 rounded-2xl border p-3.5 sm:p-4'>
      <div className='flex min-h-9 items-center gap-2'>
        <MapPin aria-hidden='true' className='text-primary size-4 shrink-0' />
        <div className='min-w-0 flex-1' aria-live='polite'>
          <p className='text-sm font-bold'>
            {value ? 'Точка на карте выбрана' : 'Точка на карте'}
          </p>
          {value && (
            <p className='text-muted-foreground mt-0.5 text-xs tabular-nums'>
              {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
            </p>
          )}
        </div>
        {value && (
          <Button
            variant='ghost'
            size='icon'
            onClick={() => setPoint(null)}
            aria-label='Убрать точку с карты'
            title='Убрать точку с карты'
            className='shrink-0'
          >
            <X aria-hidden='true' className='size-4' />
          </Button>
        )}
      </div>
      <div className='flex flex-wrap gap-2'>
        <Button
          variant='outline'
          size='sm'
          onClick={() => setIsMapOpen((open) => !open)}
          aria-expanded={isMapOpen}
          aria-controls={isMapOpen ? mapId : undefined}
        >
          {isMapOpen
            ? 'Свернуть карту'
            : value
              ? 'Изменить точку'
              : 'Указать на карте'}
          <ChevronDown
            aria-hidden='true'
            className={isMapOpen ? 'size-4 rotate-180' : 'size-4'}
          />
        </Button>
        <Button
          variant='ghost'
          size='sm'
          onClick={locate}
          disabled={isLocating}
          aria-busy={isLocating}
        >
          {isLocating ? (
            <LoaderCircle aria-hidden='true' className='size-4 animate-spin' />
          ) : (
            <LocateFixed aria-hidden='true' className='size-4' />
          )}
          {isLocating ? 'Определяем…' : 'Моё местоположение'}
        </Button>
      </div>
      {locationError && (
        <StatusBanner variant='danger'>{locationError}</StatusBanner>
      )}
      {isMapOpen && (
        <div id={mapId} className='space-y-2'>
          <p className='text-muted-foreground text-sm'>
            Нажмите на карту, чтобы поставить точку.
          </p>
          <div className='border-border isolate h-64 overflow-hidden rounded-xl border sm:h-72'>
            <MapView
              mode='picker'
              center={center}
              className='h-full w-full'
              value={value}
              onLocationChange={setPoint}
            />
          </div>
        </div>
      )}
    </div>
  );
}
