export const controlClassName =
  'w-full rounded-xl border bg-surface px-4 py-3 outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20 disabled:cursor-not-allowed disabled:opacity-50';

export const getFieldDescription = (
  id: string,
  error?: string,
  describedBy?: string,
) =>
  [describedBy, error ? `${id}-error` : undefined].filter(Boolean).join(' ') ||
  undefined;
