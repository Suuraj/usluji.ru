import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';
import { Field, type FieldProps } from '@/shared/ui/Field';
import { controlClassName, getFieldDescription } from '@/shared/ui/field-utils';

export type InputProps = FieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, wrapperClassName, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <Field
        id={inputId}
        label={label}
        error={error}
        className={wrapperClassName}
      >
        <input
          {...props}
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={getFieldDescription(
            inputId,
            error,
            props['aria-describedby'],
          )}
          className={cn(
            controlClassName,
            error &&
              'border-danger focus-visible:border-danger focus-visible:ring-danger/20',
            className,
          )}
        />
      </Field>
    );
  },
);

Input.displayName = 'Input';
