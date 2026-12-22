import { Link } from 'react-router';
import { ArrowUpRight, MapPin, Star } from 'lucide-react';
import type { Profile } from '@/shared/api';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';
import { formatDistance } from '@/shared/lib/format';
import { ROUTES } from '@/shared/config/routes';

export function ProfileCard({ profile }: { profile: Profile }) {
  const place = [profile.address, formatDistance(profile.distance)]
    .filter(Boolean)
    .join(' · ');
  return (
    <Link to={ROUTES.profile(profile.id)} className='group min-w-0 rounded-3xl'>
      <Card className='group-hover:border-primary/25 group-hover:shadow-float flex h-full flex-col gap-4 transition-[box-shadow,border-color]'>
        <div className='flex items-center gap-3'>
          <Avatar
            src={profile.photo_url}
            name={profile.name}
            className='size-14 text-xl'
          />
          <div className='min-w-0'>
            <h3 className='group-hover:text-primary truncate text-xl font-bold'>
              {profile.name}
            </h3>
            <p className='text-primary text-sm font-medium wrap-anywhere'>
              {profile.role || 'Исполнитель'}
            </p>
          </div>
          <ArrowUpRight
            size={20}
            className='text-muted-foreground group-hover:text-primary ml-auto shrink-0'
          />
        </div>
        <p className='text-muted-foreground line-clamp-3 text-[15px] wrap-anywhere'>
          {profile.description || 'Профиль пока не заполнен'}
        </p>
        <div className='border-border mt-auto flex justify-between gap-2 border-t pt-4 text-sm font-medium'>
          {profile.rating != null ? (
            <span className='inline-flex items-center gap-1'>
              <Star
                size={16}
                className='fill-amber-400 text-amber-400'
                aria-label='Рейтинг'
              />
              {profile.rating.toFixed(1)}
            </span>
          ) : (
            <span className='shrink-0'>Без оценок</span>
          )}
          {place && (
            <span className='text-muted-foreground flex min-w-0 items-center gap-1'>
              <MapPin size={15} className='shrink-0' />
              <span className='truncate'>{place}</span>
            </span>
          )}
        </div>
      </Card>
    </Link>
  );
}
