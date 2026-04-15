'use client';

/**
 * Pure display component — receives pre-fetched data as props from the Server Component page.
 * Never computes "today" client-side to avoid hydration mismatches (ADR-002, Architectural Risk #2).
 */

import { cn } from '@/lib/utils';
import type { Database } from '@/lib/supabase/types';

type MoodEntry = Database['public']['Tables']['mood_entries']['Row'];

interface MoodTrendChartProps {
  entries: MoodEntry[];
  /** ISO dates for the 7-day window (oldest first), supplied by server */
  dates: string[];
}

export function MoodTrendChart({ entries, dates }: MoodTrendChartProps): React.ReactElement {
  const entryByDate = new Map(entries.map((e) => [e.entry_date, e]));

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
      <h2 className="mb-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">
        7-day mood
      </h2>
      <div className="flex items-end gap-2 h-24">
        {dates.map((date) => {
          const entry = entryByDate.get(date);
          const score = entry?.score ?? 0;
          const heightPct = score > 0 ? Math.round((score / 10) * 100) : 4;

          return (
            <div key={date} className="flex flex-1 flex-col items-center gap-1">
              <div className="relative w-full flex items-end" style={{ height: '80px' }}>
                <div
                  title={entry ? `${entry.emoji} ${score}/10` : 'No entry'}
                  className={cn(
                    'w-full rounded-t transition-all',
                    score === 0 && 'bg-gray-100',
                    score >= 1 && score <= 3 && 'bg-red-300',
                    score >= 4 && score <= 6 && 'bg-yellow-300',
                    score >= 7 && score <= 10 && 'bg-green-400',
                  )}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span className="text-xs text-gray-400">
                {entry?.emoji ?? '—'}
              </span>
              <span className="text-[10px] text-gray-300">
                {date.slice(5)} {/* MM-DD */}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
