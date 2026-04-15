'use client';

/**
 * Uses an explicit save button with useActionState.
 * Auto-save via debounce is intentionally NOT implemented here —
 * useActionState is not suitable for debounced saves.
 * If auto-save is needed, use startTransition + direct Server Action call (see ADR-002).
 */

import { useActionState, useState } from 'react';
import { upsertJournalEntryAction } from '@/app/journal/actions';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { ActionState } from '@/lib/utils';
import type { Database } from '@/lib/supabase/types';

type JournalEntry = Database['public']['Tables']['journal_entries']['Row'];

const MAX_CHARS = 2000;
const initialState: ActionState = { success: false, error: '' };

interface JournalEditorProps {
  existingEntry: JournalEntry | null;
  today: string;
}

export function JournalEditor({ existingEntry, today }: JournalEditorProps): React.ReactElement {
  const [state, action, isPending] = useActionState(upsertJournalEntryAction, initialState);
  const [charCount, setCharCount] = useState(existingEntry?.content.length ?? 0);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="entry_date" value={today} />

      <div className="space-y-1">
        <textarea
          name="content"
          rows={12}
          maxLength={MAX_CHARS}
          defaultValue={existingEntry?.content ?? ''}
          onChange={(e) => setCharCount(e.target.value.length)}
          placeholder="What's on your mind today?"
          className={cn(
            'block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none',
            !state.success && state.fieldErrors?.['content'] && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          )}
        />
        <div className="flex justify-between">
          {!state.success && state.fieldErrors?.['content'] ? (
            <p className="text-xs text-red-600">{state.fieldErrors['content'][0]}</p>
          ) : (
            <span />
          )}
          <p
            className={cn(
              'text-xs text-gray-400',
              charCount > MAX_CHARS * 0.9 && 'text-yellow-600',
              charCount >= MAX_CHARS && 'text-red-600',
            )}
          >
            {charCount}/{MAX_CHARS}
          </p>
        </div>
      </div>

      {!state.success && state.error && !state.fieldErrors && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      {state.success && (
        <p className="text-sm text-green-600">Saved ✓</p>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? 'Saving…' : existingEntry ? 'Update entry' : 'Save entry'}
      </Button>
    </form>
  );
}
