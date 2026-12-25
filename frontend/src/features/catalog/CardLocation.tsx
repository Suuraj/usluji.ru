import { MapPin } from 'lucide-react';
import type { Order, Profile } from '@/shared/api';
import { formatPlace } from '@/shared/lib/format';

export function CardLocation({ item }: { item: Order | Profile }) {
  const place = formatPlace(item);
  if (!place) return null;

  return (
    <span className='card-meta min-w-0'>
      <MapPin size={15} aria-hidden='true' className='shrink-0' />
      <span className='truncate'>{place}</span>
    </span>
  );
}
