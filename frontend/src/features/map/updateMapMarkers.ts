import type { LayerGroup, Map as LeafletMap, Point } from 'leaflet';
import type { Order, Profile } from '@/shared/api';
import {
  matchesOrderSearch,
  matchesProfileSearch,
} from '@/features/catalog/catalog';

export type MapSelection =
  { type: 'order'; item: Order } | { type: 'profile'; item: Profile };

type UpdateMapMarkersProps = {
  map: LeafletMap;
  leaflet: typeof import('leaflet');
  markers: LayerGroup;
  mode: 'browse' | 'picker';
  orders: Order[];
  profiles: Profile[];
  searchQuery: string;
  filter: 'all' | 'orders' | 'profiles';
  selection?: MapSelection | null;
  value: { lat: number; lng: number } | null;
  onSelect?: (selection: MapSelection[]) => void;
};

export function updateMapMarkers({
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
  onSelect,
}: UpdateMapMarkersProps) {
  markers.clearLayers();
  if (mode === 'picker') {
    if (value) {
      leaflet
        .circleMarker([value.lat, value.lng], {
          className: 'map-picker-pin',
          interactive: false,
          fillOpacity: 1,
          radius: 9,
          weight: 2,
        })
        .addTo(markers);
    }
    return;
  }

  const points: MapSelection[] = [];
  if (filter !== 'profiles') {
    for (const order of orders)
      if (matchesOrderSearch(order, searchQuery))
        points.push({ type: 'order', item: order });
  }
  if (filter !== 'orders') {
    for (const profile of profiles)
      if (matchesProfileSearch(profile, searchQuery))
        points.push({ type: 'profile', item: profile });
  }

  const groups: {
    location: [number, number];
    pixel: Point;
    entries: MapSelection[];
  }[] = [];
  for (const entry of points) {
    const point = entry.item.location;
    if (point?.lat == null || point.lng == null) continue;
    const location: [number, number] = [point.lat, point.lng];
    const pixel = map.project(location);
    const nearby = groups.find(
      (g) =>
        Math.max(Math.abs(g.pixel.x - pixel.x), Math.abs(g.pixel.y - pixel.y)) <
        36,
    );
    if (nearby) nearby.entries.push(entry);
    else groups.push({ location, pixel, entries: [entry] });
  }
  for (const { location, entries } of groups) {
    const first = entries[0];
    const selected = entries.some(
      (entry) =>
        entry.type === selection?.type && entry.item.id === selection.item.id,
    );
    const title =
      entries.length > 1
        ? `Объектов рядом: ${entries.length}`
        : first.type === 'order'
          ? `Заказ: ${first.item.title}`
          : `Исполнитель: ${first.item.name}`;
    const content =
      entries.length > 1 ? String(entries.length) : icons[first.type];
    const marker = leaflet
      .marker(location, {
        title,
        zIndexOffset: selected ? 1000 : 0,
        icon: leaflet.divIcon({
          className: 'map-marker-wrapper',
          html: `<span class="map-marker map-marker--${first.type}${selected ? ' is-selected' : ''}">${content}</span>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        }),
      })
      .on('click', () => onSelect?.(entries))
      .addTo(markers);
    marker.getElement()?.setAttribute('aria-label', title);
  }
}
const icons = {
  order:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
  profile:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="7" r="4"/><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
};
