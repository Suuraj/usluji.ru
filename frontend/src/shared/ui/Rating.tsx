import { Star } from 'lucide-react';

export function Rating({ value }: { value?: number | null }) {
  if (value == null) return null;

  return (
    <span className='card-meta shrink-0 font-medium tabular-nums'>
      <Star size={14} strokeWidth={1.6} aria-hidden='true' />
      <span className='sr-only'>Рейтинг </span>
      {value.toFixed(1)}
    </span>
  );
}
