import { createClient } from '@/lib/supabase/server';
import { ulid } from '@/lib/ulid';
import type { Database } from '@/lib/supabase/types';

type Task = Database['public']['Tables']['tasks']['Row'];

export interface CreateTaskInput {
  userId: string;
  title: string;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string | undefined;
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      id: ulid(),
      user_id: input.userId,
      title: input.title,
      priority: input.priority,
      due_date: input.dueDate ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(`createTask: ${error.message}`);
  return data;
}

export async function toggleTask(
  id: string,
  userId: string,
  completed: boolean,
): Promise<Task> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tasks')
    .update({
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .eq('user_id', userId) // defense in depth beyond RLS
    .select()
    .single();

  if (error) throw new Error(`toggleTask: ${error.message}`);
  return data;
}

export async function deleteTask(id: string, userId: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id)
    .eq('user_id', userId); // defense in depth beyond RLS

  if (error) throw new Error(`deleteTask: ${error.message}`);
}

export async function getActiveTasks(userId: string): Promise<Task[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tasks')
    .select()
    .eq('user_id', userId)
    .eq('completed', false)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`getActiveTasks: ${error.message}`);
  return data ?? [];
}

export async function getCompletedLast7Days(
  userId: string,
  today: string,
): Promise<Task[]> {
  const from = new Date(today);
  from.setDate(from.getDate() - 6);
  const fromStr = from.toISOString().slice(0, 10);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tasks')
    .select()
    .eq('user_id', userId)
    .eq('completed', true)
    .gte('completed_at', `${fromStr}T00:00:00Z`)
    .order('completed_at', { ascending: false });

  if (error) throw new Error(`getCompletedLast7Days: ${error.message}`);
  return data ?? [];
}

export async function getCompletedInRange(
  userId: string,
  weekStart: string,
  weekEnd: string,
): Promise<Task[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tasks')
    .select()
    .eq('user_id', userId)
    .eq('completed', true)
    .gte('completed_at', `${weekStart}T00:00:00Z`)
    .lte('completed_at', `${weekEnd}T23:59:59Z`)
    .order('completed_at', { ascending: true });

  if (error) throw new Error(`getCompletedInRange: ${error.message}`);
  return data ?? [];
}
