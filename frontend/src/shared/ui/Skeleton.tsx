import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

export const Skeleton = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    aria-hidden='true'
    className={cn('bg-surface-muted animate-pulse rounded-lg', className)}
  />
);
