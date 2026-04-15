import { createClient } from '@/lib/supabase/server';
import { ulid } from '@/lib/ulid';
import type { Database } from '@/lib/supabase/types';

type JournalEntry = Database['public']['Tables']['journal_entries']['Row'];

export interface UpsertJournalInput {
  userId: string;
  content: string;
  entryDate: string;
}

export async function upsertJournalEntry(input: UpsertJournalInput): Promise<JournalEntry> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('journal_entries')
    .upsert(
      {
        id: ulid(),
        user_id: input.userId,
        content: input.content,
        entry_date: input.entryDate,
      },
      { onConflict: 'user_id,entry_date' },
    )
    .select()
    .single();

  if (error) throw new Error(`upsertJournalEntry: ${error.message}`);
  return data;
}

export async function getTodayEntry(
  userId: string,
  entryDate: string,
): Promise<JournalEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('journal_entries')
    .select()
    .eq('user_id', userId)
    .eq('entry_date', entryDate)
    .maybeSingle();

  if (error) throw new Error(`getTodayEntry: ${error.message}`);
  return data;
}

export async function getRange(
  userId: string,
  weekStart: string,
  weekEnd: string,
): Promise<JournalEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('journal_entries')
    .select()
    .eq('user_id', userId)
    .gte('entry_date', weekStart)
    .lte('entry_date', weekEnd)
    .order('entry_date', { ascending: true });

  if (error) throw new Error(`getRange: ${error.message}`);
  return data ?? [];
}
