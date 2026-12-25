import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

const variants = {
  default: 'bg-primary text-primary-foreground',
  secondary: 'bg-surface-muted text-foreground',
  outline: 'border text-foreground',
  destructive: 'bg-danger/10 text-danger',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: keyof typeof variants;
}

export const Badge = ({
  className,
  variant = 'default',
  ...props
}: BadgeProps) => (
  <span
    {...props}
    className={cn(
      'inline-flex w-fit items-center rounded-full px-2.5 py-1 text-xs font-medium',
      variants[variant],
      className,
    )}
  />
);
