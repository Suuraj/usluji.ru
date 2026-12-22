import { Skeleton } from '@/shared/ui/Skeleton';

export function OrderCardSkeleton() {
  return (
    <div
      aria-hidden='true'
      className='border-border bg-surface flex h-full min-h-[305px] flex-col rounded-2xl border p-4 sm:p-5'
    >
      <div className='flex items-start justify-between gap-3'>
        <Skeleton className='h-5 w-2/3' />
        <Skeleton className='h-7 w-20 shrink-0 rounded-full' />
      </div>
      <div className='mt-3 space-y-2'>
        <Skeleton className='h-3.5 w-full' />
        <Skeleton className='h-3.5 w-4/5' />
      </div>
      <div className='mt-auto flex flex-wrap gap-4 pt-4'>
        <Skeleton className='h-3 w-28' />
        <Skeleton className='h-3 w-16' />
      </div>
      <div className='border-border mt-4 flex items-center gap-2 border-t pt-3'>
        <Skeleton className='h-7 w-7 rounded-full' />
        <Skeleton className='h-3 w-24' />
      </div>
    </div>
  );
}

export function ProfileCardSkeleton() {
  return (
    <div
      aria-hidden='true'
      className='border-border bg-surface flex h-full min-h-44 flex-col rounded-2xl border p-5'
    >
      <div className='flex items-center gap-3'>
        <Skeleton className='h-12 w-12 shrink-0 rounded-full' />
        <div className='min-w-0 flex-1 space-y-2'>
          <Skeleton className='h-4 w-3/4' />
          <Skeleton className='h-3 w-1/2' />
        </div>
      </div>
      <div className='mt-4 space-y-2'>
        <Skeleton className='h-3.5 w-full' />
        <Skeleton className='h-3.5 w-4/5' />
      </div>
      <div className='mt-auto flex gap-2 pt-4'>
        <Skeleton className='h-6 w-16 rounded-full' />
        <Skeleton className='h-6 w-20 rounded-full' />
      </div>
    </div>
  );
}
