import { useEffect, useRef, useState } from 'react';
import { Button } from '@/shared/ui/Button';
import type { LayerGroup, Map as LeafletMap } from 'leaflet';
import type { Order, Profile } from '@/shared/api';
import {
  updateMapMarkers,
  type MapSelection,
} from '@/features/map/updateMapMarkers';

import './map.css';

export type { MapSelection } from './updateMapMarkers';

type MapViewProps = {
  mode: 'browse' | 'picker';
  center: { lat: number; lng: number };
  className: string;
  orders?: Order[];
  profiles?: Profile[];
  searchQuery?: string;
  filter?: 'all' | 'orders' | 'profiles';
  selection?: MapSelection | null;
  value?: { lat: number; lng: number } | null;
  onSelect?: (selection: MapSelection[]) => void;
  onLocationChange?: (location: { lat: number; lng: number }) => void;
};

const emptyOrders: Order[] = [];
const emptyProfiles: Profile[] = [];

export function MapView({
  mode,
  center,
  className,
  orders = emptyOrders,
  profiles = emptyProfiles,
  searchQuery = '',
  filter = 'all',
  selection,
  value = null,
  onSelect,
  onLocationChange,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<LayerGroup | null>(null);
  const centerRef = useRef(center);
  const propsRef = useRef({ mode, onSelect, onLocationChange });
  const [leaflet, setLeaflet] = useState<typeof import('leaflet') | null>(null);
  const [missingTiles, setMissingTiles] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    propsRef.current = { mode, onSelect, onLocationChange };
  }, [mode, onLocationChange, onSelect]);

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;
    let resizeObserver: ResizeObserver | undefined;
    void Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')])
      .then(([leafletModule]) => {
        if (cancelled || !containerRef.current) return;
        const L = leafletModule;
        const map = L.map(containerRef.current, {
          zoomControl: false,
          scrollWheelZoom: propsRef.current.mode === 'browse',
        }).setView([centerRef.current.lat, centerRef.current.lng], 11);
        mapRef.current = map;
        L.control
          .zoom({
            position: 'topright',
            zoomInTitle: 'Приблизить',
            zoomOutTitle: 'Отдалить',
          })
          .addTo(map);
        const locateControl = new L.Control({ position: 'topright' });
        locateControl.onAdd = () => {
          const button = L.DomUtil.create('button', 'map-locate-control');
          const isPicker = propsRef.current.mode === 'picker';
          const label = isPicker
            ? 'Отметить точку в центре карты'
            : 'Вернуться к центру поиска';
          button.type = 'button';
          button.setAttribute('aria-label', label);
          button.title = label;
          button.innerHTML =
            '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></svg>';
          L.DomEvent.disableClickPropagation(button);
          L.DomEvent.on(button, 'click', () => {
            if (isPicker) {
              const { lat, lng } = map.getCenter().wrap();
              propsRef.current.onLocationChange?.({ lat, lng });
            } else {
              const { lat, lng } = centerRef.current;
              map.panTo([lat, lng]);
            }
          });
          return button;
        };
        locateControl.addTo(map);
        const tiles = L.tileLayer(
          'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
          {
            maxZoom: 19,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          },
        );
        tiles.on('tileerror', () => setMissingTiles(true));
        tiles.on('tileload', () => setMissingTiles(false));
        tiles.addTo(map);
        const markers = L.layerGroup().addTo(map);
        map.on('click', ({ latlng }) => {
          if (propsRef.current.mode === 'picker') {
            const { lat, lng } = latlng.wrap();
            propsRef.current.onLocationChange?.({ lat, lng });
          }
        });
        resizeObserver = new ResizeObserver(() => map.invalidateSize());
        resizeObserver.observe(containerRef.current);
        markersRef.current = markers;
        setLeaflet(() => leafletModule);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error(error);
        setLoadError(true);
      });
    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, [attempt]);

  const { lat, lng } = center;
  useEffect(() => {
    centerRef.current = { lat, lng };
    const map = mapRef.current;
    if (map) map.setView([lat, lng], map.getZoom());
  }, [lat, lng]);

  useEffect(() => {
    if (!leaflet) return;
    const markers = markersRef.current;
    const map = mapRef.current;
    if (!markers || !map) return;
    const renderMarkers = () =>
      updateMapMarkers({
        map,
        leaflet,
        markers,
        mode,
        orders,
        profiles,
        searchQuery,
        filter,
        selection,
        value,
        onSelect: (selected) => propsRef.current.onSelect?.(selected),
      });
    renderMarkers();
    map.on('zoomend', renderMarkers);
    return () => {
      map.off('zoomend', renderMarkers);
    };
  }, [filter, leaflet, mode, orders, profiles, searchQuery, selection, value]);

  return (
    <div className={`relative isolate ${className}`}>
      <div
        ref={containerRef}
        role='region'
        aria-label={
          mode === 'picker'
            ? 'Карта для выбора точки'
            : 'Карта заказов и исполнителей'
        }
        className={`map-canvas map-canvas--${mode} h-full w-full`}
      />
      {missingTiles && (
        <div
          role='status'
          className='bg-surface shadow-card pointer-events-none absolute top-3 left-3 z-[450] max-w-[calc(100%-5rem)] rounded-xl px-3 py-2 text-xs'
        >
          Не удалось загрузить карту.{' '}
          <button
            type='button'
            className='text-primary pointer-events-auto font-semibold underline'
            onClick={() => {
              setMissingTiles(false);
              setLeaflet(null);
              setAttempt((n) => n + 1);
            }}
          >
            Повторить
          </button>
        </div>
      )}
      {leaflet && mode === 'picker' && (
        <div className='map-picker-target' aria-hidden='true' />
      )}
      {!leaflet && (
        <div className='bg-surface absolute inset-0 z-[450] flex items-center justify-center'>
          <div className='text-muted-foreground text-center text-sm'>
            <p role='status'>
              {loadError ? 'Не удалось загрузить карту' : 'Загружаем карту…'}
            </p>
            {loadError && (
              <Button
                variant='secondary'
                size='sm'
                className='mt-3'
                onClick={() => {
                  setLoadError(false);
                  setAttempt((current) => current + 1);
                }}
              >
                Повторить
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
