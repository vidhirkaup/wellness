import { Skeleton, SkeletonCard } from '@/components/ui/Skeleton';

export default function TasksLoading(): React.ReactElement {
  return (
    <div className="min-h-screen">
      <div className="border-b border-gray-200 bg-white h-14" />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <Skeleton className="mb-6 h-7 w-24" />
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
