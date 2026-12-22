import type { FieldErrors, FieldValues } from 'react-hook-form';
import { toast } from 'sonner';

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  if (typeof error === 'string' && error.trim()) return error;
  if (typeof error === 'object' && error !== null) {
    if (
      'message' in error &&
      typeof error.message === 'string' &&
      error.message.trim()
    ) {
      return error.message;
    }
    if (
      'error' in error &&
      typeof error.error === 'string' &&
      error.error.trim()
    ) {
      return error.error;
    }
  }
  return fallback;
}

export function notifyFormError<T extends FieldValues>(
  errors: FieldErrors<T>,
): void {
  const message = Object.values(errors).find(
    (error) => error?.message,
  )?.message;
  if (typeof message === 'string') toast.error(message);
}
