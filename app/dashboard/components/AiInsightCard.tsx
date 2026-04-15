'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface AiInsight {
  summary: string;
  suggestion_1: string;
  suggestion_2: string;
}

interface AiInsightCardProps {
  weekStart: string;
}

export function AiInsightCard({ weekStart }: AiInsightCardProps): React.ReactElement {
  const [insight, setInsight] = useState<AiInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate(): Promise<void> {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ week_start: weekStart }),
      });
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        setError(body.error ?? 'Failed to generate insight');
        return;
      }
      const data = (await res.json()) as AiInsight;
      setInsight(data);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 p-6 shadow-sm ring-1 ring-indigo-100">
      <h2 className="mb-1 text-sm font-semibold text-indigo-700 uppercase tracking-wide">
        Weekly insight
      </h2>
      <p className="mb-4 text-xs text-indigo-500">Week of {weekStart}</p>

      {insight ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-700 leading-relaxed">{insight.summary}</p>
          <div className="space-y-2">
            <div className="rounded-lg bg-white/70 p-3">
              <p className="text-xs font-semibold text-indigo-600 mb-1">Suggestion 1</p>
              <p className="text-sm text-gray-700">{insight.suggestion_1}</p>
            </div>
            <div className="rounded-lg bg-white/70 p-3">
              <p className="text-xs font-semibold text-indigo-600 mb-1">Suggestion 2</p>
              <p className="text-sm text-gray-700">{insight.suggestion_2}</p>
            </div>
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="text-xs text-indigo-400 hover:text-indigo-600 underline disabled:opacity-50"
          >
            Regenerate
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-gray-500">
            Get a personalised summary of your week based on your journal entries and completed tasks.
          </p>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <Button onClick={handleGenerate} disabled={loading} variant="secondary">
            {loading ? 'Generating…' : 'Generate insight'}
          </Button>
        </div>
      )}
    </div>
  );
}
