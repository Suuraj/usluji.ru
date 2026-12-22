import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { BackButton } from '@/shared/ui/BackButton';

export interface PageHeaderProps {
  title: string;
  description?: string;
  backTo?: string;
  action?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  backTo,
  action,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'mb-6 flex flex-wrap items-start justify-between gap-3',
        className,
      )}
    >
      <div>
        {backTo && <BackButton fallbackTo={backTo} />}
        <h1 className='text-foreground text-3xl font-bold md:text-4xl'>
          {title}
        </h1>
        {description && (
          <p className='text-muted-foreground mt-1 text-sm'>{description}</p>
        )}
      </div>
      {action}
    </header>
  );
}
