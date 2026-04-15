import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/lib/supabase/types';

type MoodEntry = Database['public']['Tables']['mood_entries']['Row'];
type MoodInsert = Database['public']['Tables']['mood_entries']['Insert'];

export async function upsertMoodEntry(data: MoodInsert): Promise<MoodEntry> {
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from('mood_entries')
    .upsert(data, { onConflict: 'user_id,entry_date' })
    .select()
    .single();

  if (error) throw new Error(`upsertMoodEntry: ${error.message}`);
  return row;
}

export async function getTodayEntry(
  userId: string,
  entryDate: string,
): Promise<MoodEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('mood_entries')
    .select()
    .eq('user_id', userId)
    .eq('entry_date', entryDate)
    .maybeSingle();

  if (error) throw new Error(`getTodayEntry: ${error.message}`);
  return data;
}

export async function getLast7Days(
  userId: string,
  today: string,
): Promise<MoodEntry[]> {
  const supabase = await createClient();
  // today is YYYY-MM-DD; subtract 6 days to get 7-day window
  const from = new Date(today);
  from.setDate(from.getDate() - 6);
  const fromStr = from.toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from('mood_entries')
    .select()
    .eq('user_id', userId)
    .gte('entry_date', fromStr)
    .lte('entry_date', today)
    .order('entry_date', { ascending: true });

  if (error) throw new Error(`getLast7Days: ${error.message}`);
  return data ?? [];
}
