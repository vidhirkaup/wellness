import { z } from 'zod';
import OpenAI from 'openai';
import { createClient } from '@/lib/supabase/server';
import { getRange } from '@/lib/services/journal.service';
import { getCompletedInRange } from '@/lib/services/task.service';
import { getCachedInsight, upsertInsight } from '@/lib/services/insight.service';

const RequestSchema = z.object({
  week_start: z.string().date('week_start must be a YYYY-MM-DD date'),
});

const OpenAIResponseSchema = z.object({
  summary: z.string(),
  suggestion_1: z.string(),
  suggestion_2: z.string(),
});

const SYSTEM_PROMPT = `You are a compassionate wellness assistant. You receive a person's journal entries and completed tasks from the last 7 days.
Your response must be a JSON object with exactly three keys:
- "summary": a supportive 2–3 sentence summary (max 120 words)
- "suggestion_1": one specific, actionable wellness suggestion (max 60 words)
- "suggestion_2": a second distinct suggestion, different in category (max 60 words)
Be warm and non-clinical. Do not diagnose. Respond only with the JSON object.`;

function addDays(date: string, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function POST(request: Request): Promise<Response> {
  // 1. Auth
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Validate input
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const { week_start } = parsed.data;
  const weekEnd = addDays(week_start, 6);

  // 3. Cache check — return existing insight if already generated for this week
  const cached = await getCachedInsight(user.id, week_start);
  if (cached) {
    return Response.json({
      summary: cached.summary,
      suggestion_1: cached.suggestion_1,
      suggestion_2: cached.suggestion_2,
    });
  }

  // 4. Fetch source data
  const [journalEntries, completedTasks] = await Promise.all([
    getRange(user.id, week_start, weekEnd),
    getCompletedInRange(user.id, week_start, weekEnd),
  ]);

  const journalText =
    journalEntries.length > 0
      ? journalEntries.map((e) => `[${e.entry_date}] ${e.content}`).join('\n\n')
      : 'No journal entries this week.';

  const tasksText =
    completedTasks.length > 0
      ? completedTasks.map((t) => `- ${t.title} (${t.priority})`).join('\n')
      : 'No tasks completed this week.';

  const userMessage = `Journal entries:\n${journalText}\n\nCompleted tasks:\n${tasksText}`;

  // 5. Call OpenAI
  const openai = new OpenAI({ apiKey: process.env['OPENAI_API_KEY'] });

  let rawContent: string;
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      max_tokens: 400,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
    });
    rawContent = completion.choices[0]?.message.content ?? '{}';
  } catch (err) {
    console.error('OpenAI error:', err);
    return Response.json({ error: 'AI generation failed. Please try again.' }, { status: 502 });
  }

  // 6. Validate OpenAI response shape
  let parsed2: z.infer<typeof OpenAIResponseSchema>;
  try {
    parsed2 = OpenAIResponseSchema.parse(JSON.parse(rawContent));
  } catch {
    console.error('OpenAI response did not match schema:', rawContent);
    return Response.json({ error: 'AI returned unexpected format.' }, { status: 502 });
  }

  // 7. Cache and return
  const insight = await upsertInsight(user.id, week_start, parsed2);

  return Response.json({
    summary: insight.summary,
    suggestion_1: insight.suggestion_1,
    suggestion_2: insight.suggestion_2,
  });
}
