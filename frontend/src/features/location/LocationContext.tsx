import { useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import {
  defaultLocation,
  LocationContext,
  type Location,
} from '@/features/location/context';
import { getCurrentPosition } from '@/shared/lib/geolocation';
import { getJson, setJson } from '@/shared/lib/storage';

const STORAGE_KEY = 'catalog_location';

function isLocation(value: unknown): value is Location {
  if (typeof value !== 'object' || value === null) return false;
  return (
    'lat' in value &&
    typeof value.lat === 'number' &&
    Number.isFinite(value.lat) &&
    value.lat >= -90 &&
    value.lat <= 90 &&
    'lng' in value &&
    typeof value.lng === 'number' &&
    Number.isFinite(value.lng) &&
    value.lng >= -180 &&
    value.lng <= 180 &&
    'radius' in value &&
    (value.radius === 5 || value.radius === 15 || value.radius === 50) &&
    'label' in value &&
    typeof value.label === 'string'
  );
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<Location>(() => {
    const saved = getJson<unknown>(STORAGE_KEY);
    return isLocation(saved) ? saved : defaultLocation;
  });
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (!setJson(STORAGE_KEY, location)) {
      toast.error('Не удалось сохранить выбранную локацию в браузере');
    }
  }, [location]);

  const setRadius = (radius: Location['radius']) =>
    setLocation((current) => ({ ...current, radius }));
  const resetLocation = () => setLocation(defaultLocation);

  const detectLocation = () => {
    setIsLocating(true);
    getCurrentPosition(
      ({ lat, lng }) => {
        setLocation((current) => ({
          ...current,
          lat,
          lng,
          label: 'Мое местоположение',
        }));
        setIsLocating(false);
      },
      (message) => {
        toast.error(message);
        setIsLocating(false);
      },
    );
  };

  return (
    <LocationContext.Provider
      value={{
        location,
        setLocation,
        setRadius,
        resetLocation,
        detectLocation,
        isLocating,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}
