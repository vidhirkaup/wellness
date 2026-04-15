'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { upsertMoodEntry } from '@/lib/services/mood.service';
import { ulid } from '@/lib/ulid';
import type { ActionState } from '@/lib/utils';

const MoodSchema = z.object({
  emoji: z.string().min(1, 'Choose an emoji'),
  score: z.coerce
    .number()
    .int()
    .min(1, 'Score must be at least 1')
    .max(10, 'Score must be at most 10'),
  note: z.string().max(500, 'Note must be 500 characters or less').optional(),
  entry_date: z.string().date('Invalid date'),
});

export async function upsertMoodEntryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  const result = MoodSchema.safeParse({
    emoji: formData.get('emoji'),
    score: formData.get('score'),
    note: formData.get('note') || undefined,
    entry_date: formData.get('entry_date'),
  });

  if (!result.success) {
    return {
      success: false,
      error: 'Invalid input',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  await upsertMoodEntry({
    id: ulid(),
    user_id: user.id,
    emoji: result.data.emoji,
    score: result.data.score,
    note: result.data.note ?? null,
    entry_date: result.data.entry_date,
  });

  revalidatePath('/dashboard');
  revalidatePath('/checkin');

  return { success: true };
}
