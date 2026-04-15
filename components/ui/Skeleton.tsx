import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps): React.ReactElement {
  return <div className={cn('animate-pulse rounded bg-gray-200', className)} />;
}

export function SkeletonCard(): React.ReactElement {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200 space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-3 w-2/3" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  );
}
