import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export interface StatusBannerProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'danger';
  children: ReactNode;
}

const variants = {
  info: 'border-primary/20 bg-primary/5 text-foreground',
  success: 'border-success/20 bg-success/5 text-success',
  warning: 'border-warning/20 bg-warning/5 text-warning',
  danger: 'border-danger/20 bg-danger/5 text-danger',
};

export const StatusBanner = ({
  variant = 'info',
  className,
  ...props
}: StatusBannerProps) => (
  <div
    {...props}
    role={props.role ?? (variant === 'danger' ? 'alert' : 'status')}
    className={cn(
      'rounded-lg border px-4 py-3 text-sm',
      variants[variant],
      className,
    )}
  />
);
