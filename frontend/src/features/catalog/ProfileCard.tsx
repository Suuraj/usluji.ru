import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import type { Profile } from '@/shared/api';
import { Rating } from '@/shared/ui/Rating';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';
import { ROUTES } from '@/shared/config/routes';
import { CardLocation } from './CardLocation';

export function ProfileCard({ profile }: { profile: Profile }) {
  return (
    <Card className='catalog-card gap-4'>
      <div className='flex items-center gap-3'>
        <Avatar
          src={profile.photo_url}
          name={profile.name}
          className='size-12 text-lg'
        />
        <div className='min-w-0'>
          <h2 className='truncate'>
            <Link to={ROUTES.profile(profile.id)} className='card-link'>
              {profile.name}
            </Link>
          </h2>
          {profile.role && (
            <p className='text-description text-sm font-medium wrap-anywhere'>
              {profile.role}
            </p>
          )}
        </div>
        <ArrowUpRight
          size={20}
          className='text-muted-foreground ml-auto shrink-0'
        />
      </div>
      <p className='card-description line-clamp-4'>
        {profile.description || 'Профиль пока не заполнен'}
      </p>
      <div className='card-footer mt-auto justify-between'>
        {profile.rating != null ? (
          <Rating value={profile.rating} />
        ) : (
          <span className='shrink-0'>Без оценок</span>
        )}
        <CardLocation item={profile} />
      </div>
    </Card>
  );
}
