export const controlClassName =
  'w-full rounded-xl border border-border bg-surface px-4 py-3 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50';

export const getFieldDescription = (
  id: string,
  error?: string,
  describedBy?: string,
) =>
  [describedBy, error ? `${id}-error` : undefined].filter(Boolean).join(' ') ||
  undefined;
