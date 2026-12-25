import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card } from './Card';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';

export interface EmptyStateProps {
  message: string;
  title?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  children?: ReactNode;
}

export const EmptyState = ({
  message,
  title,
  icon: Icon,
  actionLabel,
  onAction,
  className,
  children,
}: EmptyStateProps) => (
  <Card
    className={cn(
      'flex flex-col items-center gap-3 py-10 text-center sm:py-12',
      className,
    )}
  >
    {Icon && (
      <Icon
        aria-hidden='true'
        className='text-primary bg-accent-soft size-12 rounded-2xl p-3'
      />
    )}
    {title && <h2>{title}</h2>}
    <p className='text-muted-foreground max-w-prose text-sm'>{message}</p>
    {children}
    {actionLabel && onAction && (
      <Button className='mt-2' variant='outline' onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </Card>
);
