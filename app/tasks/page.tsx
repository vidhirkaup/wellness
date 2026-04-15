import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getActiveTasks } from '@/lib/services/task.service';
import { NavBar } from '@/components/ui/NavBar';
import { TaskList } from './components/TaskList';
import { AddTaskForm } from './components/AddTaskForm';

export const metadata: Metadata = {
  title: 'Tasks — Wellness',
};

export default async function TasksPage(): Promise<React.ReactElement> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const tasks = await getActiveTasks(user.id);

  return (
    <div className="min-h-screen">
      <NavBar />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Tasks</h1>
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <AddTaskForm />
        </div>
        <TaskList tasks={tasks} />
      </main>
    </div>
  );
}
