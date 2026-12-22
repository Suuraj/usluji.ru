import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';
import { Field, type FieldProps } from '@/shared/ui/Field';
import { controlClassName, getFieldDescription } from '@/shared/ui/field-utils';

export type TextareaProps = FieldProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, wrapperClassName, id, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;

    return (
      <Field
        id={textareaId}
        label={label}
        error={error}
        className={wrapperClassName}
      >
        <textarea
          {...props}
          ref={ref}
          id={textareaId}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={getFieldDescription(
            textareaId,
            error,
            props['aria-describedby'],
          )}
          className={cn(
            controlClassName,
            'min-h-32 resize-y',
            error &&
              'border-danger focus-visible:border-danger focus-visible:ring-danger/20',
            className,
          )}
        />
      </Field>
    );
  },
);

Textarea.displayName = 'Textarea';
