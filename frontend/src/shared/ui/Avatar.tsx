import { useState } from 'react';
import { cn } from '@/shared/lib/cn';

export interface AvatarProps {
  src?: string | null;
  name: string;
  className?: string;
}

export const Avatar = ({ src, name, className }: AvatarProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const initial = name.trim().charAt(0) || '?';

  const tones = [
    'bg-amber-100 text-amber-900',
    'bg-teal-100 text-teal-900',
    'bg-violet-100 text-violet-900',
    'bg-blue-100 text-blue-900',
    'bg-pink-100 text-pink-900',
  ];
  return (
    <span
      role='img'
      aria-label={name}
      className={cn(
        'dark:bg-surface-muted dark:text-description dark:border-border relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/5 font-medium',
        tones[initial.charCodeAt(0) % tones.length],
        className,
      )}
    >
      <span aria-hidden='true'>{initial}</span>
      {src && src !== failedSrc && (
        <img
          src={src}
          loading='lazy'
          alt=''
          className='absolute inset-0 size-full object-cover dark:brightness-90 dark:saturate-75'
          onError={() => setFailedSrc(src)}
        />
      )}
    </span>
  );
};
