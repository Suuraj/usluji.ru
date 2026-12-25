import { Card } from '@/shared/ui/Card';
import { Skeleton } from '@/shared/ui/Skeleton';

export function OrderGridSkeleton({ label }: { label: string }) {
  return (
    <div role='status' aria-label={label} className='card-grid'>
      <OrderCardSkeleton />
      <OrderCardSkeleton />
    </div>
  );
}

export function OrderCardSkeleton() {
  return (
    <Card aria-hidden='true' className='flex min-h-80 flex-col'>
      <div className='flex items-start justify-between gap-3'>
        <Skeleton className='h-5 w-2/3' />
        <Skeleton className='h-5 w-4 shrink-0' />
      </div>
      <div className='mt-3 space-y-2'>
        <Skeleton className='h-3.5 w-full' />
        <Skeleton className='h-3.5 w-4/5' />
      </div>
      <div className='mt-auto flex flex-wrap gap-4 pt-4'>
        <Skeleton className='h-3 w-28' />
        <Skeleton className='h-3 w-16' />
      </div>
      <div className='card-footer mt-4'>
        <Skeleton className='size-7 rounded-full' />
        <Skeleton className='h-3 w-24' />
      </div>
    </Card>
  );
}

export function ProfileCardSkeleton() {
  return (
    <Card aria-hidden='true' className='flex min-h-60 flex-col'>
      <div className='flex items-center gap-3'>
        <Skeleton className='size-12 rounded-full' />
        <div className='min-w-0 flex-1 space-y-2'>
          <Skeleton className='h-4 w-3/4' />
          <Skeleton className='h-3 w-1/2' />
        </div>
      </div>
      <div className='mt-4 space-y-2'>
        <Skeleton className='h-3.5 w-full' />
        <Skeleton className='h-3.5 w-4/5' />
      </div>
      <div className='card-footer mt-auto justify-between'>
        <Skeleton className='h-4 w-12' />
        <Skeleton className='h-4 w-24' />
      </div>
    </Card>
  );
}
