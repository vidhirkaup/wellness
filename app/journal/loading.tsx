import { Skeleton } from '@/components/ui/Skeleton';

export default function JournalLoading(): React.ReactElement {
  return (
    <div className="min-h-screen">
      <div className="border-b border-gray-200 bg-white h-14" />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6 space-y-2">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <Skeleton className="h-64 w-full rounded-lg" />
          <Skeleton className="mt-4 h-10 w-full rounded-lg" />
        </div>
      </main>
    </div>
  );
}
