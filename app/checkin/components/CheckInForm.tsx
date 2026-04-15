'use client';

import { useActionState, useState } from 'react';
import { upsertMoodEntryAction } from '@/app/checkin/actions';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { cn } from '@/lib/utils';
import type { ActionState } from '@/lib/utils';
import type { Database } from '@/lib/supabase/types';

type MoodEntry = Database['public']['Tables']['mood_entries']['Row'];

interface CheckInFormProps {
  existingEntry: MoodEntry | null;
  today: string;
}

// Each emoji has a default score. Selecting an emoji snaps the slider to that score.
// Moving the slider highlights the emoji whose range contains the current score.
const EMOJI_SCORES: { emoji: string; score: number }[] = [
  { emoji: '🤩', score: 10 },
  { emoji: '😊', score: 8 },
  { emoji: '😌', score: 7 },
  { emoji: '😐', score: 5 },
  { emoji: '😔', score: 4 },
  { emoji: '😢', score: 3 },
  { emoji: '😤', score: 4 },
  { emoji: '😴', score: 5 },
  { emoji: '🤒', score: 2 },
  { emoji: '😰', score: 2 },
];

/** Return the emoji whose default score is closest to the given score. */
function closestEmoji(score: number): string {
  let best = EMOJI_SCORES[0]!;
  for (const entry of EMOJI_SCORES) {
    if (Math.abs(entry.score - score) < Math.abs(best.score - score)) {
      best = entry;
    }
  }
  return best.emoji;
}

const initialState: ActionState = { success: false, error: '' };

export function CheckInForm({ existingEntry, today }: CheckInFormProps): React.ReactElement {
  const [state, action, isPending] = useActionState(upsertMoodEntryAction, initialState);

  const [score, setScore] = useState<number>(existingEntry?.score ?? 5);
  const [emoji, setEmoji] = useState<string>(
    existingEntry?.emoji ?? closestEmoji(existingEntry?.score ?? 5),
  );

  function handleEmojiChange(selected: string): void {
    setEmoji(selected);
    const entry = EMOJI_SCORES.find((e) => e.emoji === selected);
    if (entry) setScore(entry.score);
  }

  function handleScoreChange(value: number): void {
    setScore(value);
    setEmoji(closestEmoji(value));
  }

  if (state.success) {
    return (
      <div className="rounded-xl bg-green-50 p-6 text-center">
        <p className="text-2xl">✅</p>
        <p className="mt-2 font-semibold text-green-800">Check-in saved!</p>
        <p className="mt-1 text-sm text-green-700">See you tomorrow.</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="entry_date" value={today} />
      <input type="hidden" name="emoji" value={emoji} />
      <input type="hidden" name="score" value={score} />

      {/* Emoji picker */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700">How are you feeling?</p>
        <div className="flex flex-wrap gap-2">
          {EMOJI_SCORES.map(({ emoji: e }) => (
            <button
              key={e}
              type="button"
              aria-label={e}
              aria-pressed={emoji === e}
              onClick={() => handleEmojiChange(e)}
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-xl text-2xl transition-all',
                'ring-2 hover:ring-indigo-400',
                emoji === e
                  ? 'ring-indigo-500 bg-indigo-50 scale-110'
                  : 'ring-transparent',
              )}
            >
              {e}
            </button>
          ))}
        </div>
        {!state.success && state.fieldErrors?.['emoji'] && (
          <p className="text-xs text-red-600">{state.fieldErrors['emoji'][0]}</p>
        )}
      </div>

      {/* Score slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="score" className="text-sm font-medium text-gray-700">
            Mood score
          </label>
          <span className="text-2xl font-bold text-indigo-600">{score}</span>
        </div>
        <input
          id="score"
          type="range"
          min={1}
          max={10}
          value={score}
          onChange={(e) => handleScoreChange(Number(e.target.value))}
          className="w-full accent-indigo-600"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>1 — rough</span>
          <span>10 — great</span>
        </div>
        {!state.success && state.fieldErrors?.['score'] && (
          <p className="text-xs text-red-600">{state.fieldErrors['score'][0]}</p>
        )}
      </div>

      {/* Note */}
      <Textarea
        id="note"
        name="note"
        label="Note (optional)"
        placeholder="What's on your mind?"
        rows={3}
        maxLength={500}
        defaultValue={existingEntry?.note ?? ''}
        error={(!state.success && state.fieldErrors?.['note']?.[0]) || undefined}
      />

      {!state.success && state.error && !state.fieldErrors && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? 'Saving…' : existingEntry ? 'Update check-in' : 'Save check-in'}
      </Button>
    </form>
  );
}
