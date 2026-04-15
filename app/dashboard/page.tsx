import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getLast7Days } from '@/lib/services/mood.service';
import { getCompletedLast7Days } from '@/lib/services/task.service';
import { NavBar } from '@/components/ui/NavBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { MoodTrendChart } from './components/MoodTrendChart';
import { CompletedTasksList } from './components/CompletedTasksList';
import { AiInsightCard } from './components/AiInsightCard';

export const metadata: Metadata = {
  title: 'Dashboard — Wellness',
};

function getWeekStart(today: Date): string {
  const d = new Date(today);
  const day = d.getDay(); // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day; // adjust to Monday
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

function getLast7Dates(today: string): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
}

async function MoodSection({
  userId,
  today,
  dates,
}: {
  userId: string;
  today: string;
  dates: string[];
}): Promise<React.ReactElement> {
  const entries = await getLast7Days(userId, today);
  return <MoodTrendChart entries={entries} dates={dates} />;
}

async function TasksSection({
  userId,
  today,
}: {
  userId: string;
  today: string;
}): Promise<React.ReactElement> {
  const tasks = await getCompletedLast7Days(userId, today);
  return <CompletedTasksList tasks={tasks} />;
}

function MoodSkeleton(): React.ReactElement {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
      <Skeleton className="mb-4 h-4 w-24" />
      <div className="flex items-end gap-2 h-24">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="flex-1 rounded-t" />
        ))}
      </div>
    </div>
  );
}

function TasksSkeleton(): React.ReactElement {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 space-y-3">
      <Skeleton className="h-4 w-36" />
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-4 w-full" />
      ))}
    </div>
  );
}

export default async function DashboardPage(): Promise<React.ReactElement> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  // Compute dates server-side — never in client components (hydration risk)
  const today = new Date().toISOString().slice(0, 10);
  const dates = getLast7Dates(today);
  const weekStart = getWeekStart(new Date(today));

  return (
    <div className="min-h-screen">
      <NavBar />
      <main className="mx-auto max-w-2xl px-4 py-8 space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

        <Suspense fallback={<MoodSkeleton />}>
          <MoodSection userId={user.id} today={today} dates={dates} />
        </Suspense>

        <div className="grid gap-4 sm:grid-cols-2">
          <Suspense fallback={<TasksSkeleton />}>
            <TasksSection userId={user.id} today={today} />
          </Suspense>
          <AiInsightCard weekStart={weekStart} />
        </div>
      </main>
    </div>
  );
}
