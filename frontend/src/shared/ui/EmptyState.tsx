import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';

export interface EmptyStateProps {
  message: string;
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  children?: ReactNode;
}

export const EmptyState = ({
  message,
  title,
  actionLabel,
  onAction,
  className,
  children,
}: EmptyStateProps) => (
  <section
    className={cn(
      'border-border bg-surface-elevated shadow-card flex flex-col items-center gap-3 rounded-3xl border px-5 py-10 text-center sm:px-6 sm:py-12',
      className,
    )}
  >
    {title && <h2 className='text-foreground text-lg font-bold'>{title}</h2>}
    <p className='text-muted-foreground max-w-prose text-sm'>{message}</p>
    {children}
    {actionLabel && onAction && (
      <Button className='mt-2' variant='outline' onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </section>
);
