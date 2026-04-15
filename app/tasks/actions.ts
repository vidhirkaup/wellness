'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import * as taskService from '@/lib/services/task.service';
import type { ActionState } from '@/lib/utils';

const CreateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  priority: z.enum(['low', 'medium', 'high']),
  due_date: z.string().date().optional().or(z.literal('')),
});

const ToggleTaskSchema = z.object({
  id: z.string().min(1),
  completed: z.enum(['true', 'false']).transform((v) => v === 'true'),
});

const DeleteTaskSchema = z.object({
  id: z.string().min(1),
});

async function getAuthUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function createTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getAuthUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  const result = CreateTaskSchema.safeParse({
    title: formData.get('title'),
    priority: formData.get('priority'),
    due_date: formData.get('due_date') || undefined,
  });

  if (!result.success) {
    return {
      success: false,
      error: 'Invalid input',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  await taskService.createTask({
    userId: user.id,
    title: result.data.title,
    priority: result.data.priority,
    dueDate: result.data.due_date || undefined,
  });

  revalidatePath('/tasks');
  revalidatePath('/dashboard');
  return { success: true };
}

export async function toggleTaskAction(formData: FormData): Promise<void> {
  const user = await getAuthUser();
  if (!user) return;

  const result = ToggleTaskSchema.safeParse({
    id: formData.get('id'),
    completed: formData.get('completed'),
  });
  if (!result.success) return;

  await taskService.toggleTask(result.data.id, user.id, result.data.completed);
  revalidatePath('/tasks');
  revalidatePath('/dashboard');
}

export async function deleteTaskAction(formData: FormData): Promise<void> {
  const user = await getAuthUser();
  if (!user) return;

  const result = DeleteTaskSchema.safeParse({ id: formData.get('id') });
  if (!result.success) return;

  await taskService.deleteTask(result.data.id, user.id);
  revalidatePath('/tasks');
}
