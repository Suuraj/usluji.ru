import { useId, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  options: SegmentedControlOption<T>[];
  onValueChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  listClassName?: string;
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onValueChange,
  ariaLabel,
  className,
  listClassName,
}: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <div className={className}>
      <div
        className={cn(
          'bg-surface-muted inline-flex flex-wrap items-center gap-1 rounded-2xl p-1',
          listClassName,
        )}
        role='radiogroup'
        aria-label={ariaLabel}
      >
        {options.map((option) => (
          <label key={option.value} className='grow'>
            <input
              type='radio'
              name={name}
              value={option.value}
              className='peer sr-only'
              disabled={option.disabled}
              checked={value === option.value}
              onChange={() => onValueChange(option.value)}
            />
            <span className='peer-checked:bg-surface-elevated peer-checked:text-primary peer-focus-visible:ring-ring block cursor-pointer rounded-xl px-2.5 py-2 text-center text-xs font-semibold peer-checked:shadow-sm peer-focus-visible:ring-2 peer-disabled:opacity-50 sm:px-4 sm:text-sm'>
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
