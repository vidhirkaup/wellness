import { createClient } from '@/lib/supabase/server';
import { ulid } from '@/lib/ulid';
import type { Database } from '@/lib/supabase/types';

type AiInsight = Database['public']['Tables']['ai_insights']['Row'];

export interface InsightPayload {
  summary: string;
  suggestion_1: string;
  suggestion_2: string;
}

export async function getCachedInsight(
  userId: string,
  weekStart: string,
): Promise<AiInsight | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('ai_insights')
    .select()
    .eq('user_id', userId)
    .eq('week_start', weekStart)
    .maybeSingle();

  if (error) throw new Error(`getCachedInsight: ${error.message}`);
  return data;
}

export async function upsertInsight(
  userId: string,
  weekStart: string,
  payload: InsightPayload,
): Promise<AiInsight> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('ai_insights')
    .upsert(
      {
        id: ulid(),
        user_id: userId,
        week_start: weekStart,
        summary: payload.summary,
        suggestion_1: payload.suggestion_1,
        suggestion_2: payload.suggestion_2,
      },
      { onConflict: 'user_id,week_start' },
    )
    .select()
    .single();

  if (error) throw new Error(`upsertInsight: ${error.message}`);
  return data;
}
