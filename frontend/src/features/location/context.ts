import { createContext, useContext } from 'react';

export const radii = [5, 15, 50] as const;

export interface Location {
  lat: number;
  lng: number;
  radius: (typeof radii)[number];
  label: string;
}

interface LocationContextValue {
  location: Location;
  setLocation: (location: Location) => void;
  setRadius: (radius: Location['radius']) => void;
  resetLocation: () => void;
  detectLocation: () => void;
  isLocating: boolean;
}

export const defaultLocation: Location = {
  lat: 55.75,
  lng: 37.61,
  radius: 50,
  label: 'Москва',
};

export const presetLocations: Location[] = [
  defaultLocation,
  { lat: 59.9386, lng: 30.3141, radius: 50, label: 'Санкт-Петербург' },
  { lat: 55.7961, lng: 49.1064, radius: 50, label: 'Казань' },
  { lat: 56.8389, lng: 60.6057, radius: 50, label: 'Екатеринбург' },
  { lat: 55.0084, lng: 82.9357, radius: 50, label: 'Новосибирск' },
];

export const LocationContext = createContext<LocationContextValue | null>(null);

export function useLocationContext() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationContext must be used within LocationProvider');
  }
  return context;
}
