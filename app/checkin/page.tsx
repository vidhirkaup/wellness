import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getTodayEntry } from '@/lib/services/mood.service';
import { NavBar } from '@/components/ui/NavBar';
import { CheckInForm } from './components/CheckInForm';

export const metadata: Metadata = {
  title: 'Daily Check-in — Wellness',
};

export default async function CheckInPage(): Promise<React.ReactElement> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const today = new Date().toISOString().slice(0, 10);
  const existingEntry = await getTodayEntry(user.id, today);

  return (
    <div className="min-h-screen">
      <NavBar />
      <main className="mx-auto max-w-lg px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Daily Check-in</h1>
          <p className="mt-1 text-sm text-gray-500">{today}</p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <CheckInForm existingEntry={existingEntry} today={today} />
        </div>
      </main>
    </div>
  );
}
