import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'default'
    | 'secondary'
    | 'outline'
    | 'destructive'
    | 'success'
    | 'warning'
    | 'rating';
}

const variants = {
  default: 'border-transparent bg-primary text-primary-foreground',
  secondary: 'border-transparent bg-surface-muted text-foreground',
  outline: 'border-border text-foreground',
  destructive: 'border-transparent bg-danger/10 text-danger',
  success: 'border-transparent bg-success/10 text-success',
  warning: 'border-transparent bg-warning/10 text-warning',
  rating: 'border-transparent bg-warning/10 text-warning',
};

export const Badge = ({
  className,
  variant = 'default',
  ...props
}: BadgeProps) => (
  <span
    {...props}
    className={cn(
      'inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-xs font-medium',
      variants[variant],
      className,
    )}
  />
);
