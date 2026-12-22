import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

export const Card = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn(
      'border-border bg-surface-elevated shadow-card rounded-3xl border p-5 sm:p-6',
      className,
    )}
  />
);
