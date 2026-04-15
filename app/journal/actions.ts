'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { upsertJournalEntry } from '@/lib/services/journal.service';
import type { ActionState } from '@/lib/utils';

const JournalSchema = z.object({
  content: z
    .string()
    .min(1, 'Write something before saving')
    .max(2000, 'Journal entry must be 2000 characters or less'),
  entry_date: z.string().date('Invalid date'),
});

export async function upsertJournalEntryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  const result = JournalSchema.safeParse({
    content: formData.get('content'),
    entry_date: formData.get('entry_date'),
  });

  if (!result.success) {
    return {
      success: false,
      error: 'Invalid input',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  await upsertJournalEntry({
    userId: user.id,
    content: result.data.content,
    entryDate: result.data.entry_date,
  });

  revalidatePath('/journal');

  return { success: true };
}
