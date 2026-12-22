import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export interface FieldProps {
  label?: string;
  error?: string;
  className?: string;
  wrapperClassName?: string;
}

export const Field = ({
  id,
  label,
  error,
  children,
  className,
}: {
  id: string;
  label?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) => (
  <div className={cn('flex w-full flex-col gap-2', className)}>
    {label && (
      <label htmlFor={id} className='text-foreground text-sm font-semibold'>
        {label}
      </label>
    )}
    {children}
    {error && (
      <p id={`${id}-error`} role='alert' className='text-danger text-sm'>
        {error}
      </p>
    )}
  </div>
);
