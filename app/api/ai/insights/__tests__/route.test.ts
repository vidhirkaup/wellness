import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  getRange: vi.fn(),
  getCompletedInRange: vi.fn(),
  getCachedInsight: vi.fn(),
  upsertInsight: vi.fn(),
  openaiCreate: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() => Promise.resolve({ auth: { getUser: mocks.getUser } })),
}));

vi.mock('@/lib/services/journal.service', () => ({ getRange: mocks.getRange }));
vi.mock('@/lib/services/task.service', () => ({ getCompletedInRange: mocks.getCompletedInRange }));
vi.mock('@/lib/services/insight.service', () => ({
  getCachedInsight: mocks.getCachedInsight,
  upsertInsight: mocks.upsertInsight,
}));

vi.mock('openai', () => ({
  default: vi.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: mocks.openaiCreate,
      },
    },
  })),
}));

import { POST } from '../route';

const USER = { id: 'user-uuid' };
const WEEK_START = '2026-04-07';

const VALID_OPENAI_RESPONSE = JSON.stringify({
  summary: 'You had a great week.',
  suggestion_1: 'Try a 10-minute walk each morning.',
  suggestion_2: 'Write down three things you are grateful for.',
});

describe('POST /api/ai/insights', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getRange.mockResolvedValue([]);
    mocks.getCompletedInRange.mockResolvedValue([]);
  });

  it('returns 401 when unauthenticated', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });

    const req = new Request('http://localhost/api/ai/insights', {
      method: 'POST',
      body: JSON.stringify({ week_start: WEEK_START }),
    });
    const res = await POST(req);

    expect(res.status).toBe(401);
  });

  it('returns 422 for invalid week_start', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: USER } });

    const req = new Request('http://localhost/api/ai/insights', {
      method: 'POST',
      body: JSON.stringify({ week_start: 'not-a-date' }),
    });
    const res = await POST(req);

    expect(res.status).toBe(422);
  });

  it('returns cached insight without calling OpenAI', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: USER } });
    mocks.getCachedInsight.mockResolvedValue({
      id: '01HCACHED',
      user_id: USER.id,
      week_start: WEEK_START,
      summary: 'Cached summary',
      suggestion_1: 'Cached suggestion 1',
      suggestion_2: 'Cached suggestion 2',
      generated_at: '2026-04-13T00:00:00Z',
    });

    const req = new Request('http://localhost/api/ai/insights', {
      method: 'POST',
      body: JSON.stringify({ week_start: WEEK_START }),
    });
    const res = await POST(req);
    const body = await res.json() as { summary: string };

    expect(res.status).toBe(200);
    expect(body.summary).toBe('Cached summary');
    expect(mocks.openaiCreate).not.toHaveBeenCalled();
  });

  it('calls OpenAI, saves to cache, and returns insight', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: USER } });
    mocks.getCachedInsight.mockResolvedValue(null);
    mocks.openaiCreate.mockResolvedValue({
      choices: [{ message: { content: VALID_OPENAI_RESPONSE } }],
    });
    mocks.upsertInsight.mockResolvedValue({
      id: '01HNEW',
      user_id: USER.id,
      week_start: WEEK_START,
      summary: 'You had a great week.',
      suggestion_1: 'Try a 10-minute walk each morning.',
      suggestion_2: 'Write down three things you are grateful for.',
      generated_at: '2026-04-13T00:00:00Z',
    });

    const req = new Request('http://localhost/api/ai/insights', {
      method: 'POST',
      body: JSON.stringify({ week_start: WEEK_START }),
    });
    const res = await POST(req);
    const body = await res.json() as { summary: string; suggestion_1: string };

    expect(res.status).toBe(200);
    expect(body.summary).toBe('You had a great week.');
    expect(mocks.openaiCreate).toHaveBeenCalledWith(
      expect.objectContaining({ model: 'gpt-4o-mini' }),
    );
    expect(mocks.upsertInsight).toHaveBeenCalledWith(
      USER.id,
      WEEK_START,
      expect.objectContaining({ summary: 'You had a great week.' }),
    );
  });

  it('returns 502 when OpenAI throws', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: USER } });
    mocks.getCachedInsight.mockResolvedValue(null);
    mocks.openaiCreate.mockRejectedValue(new Error('OpenAI down'));

    const req = new Request('http://localhost/api/ai/insights', {
      method: 'POST',
      body: JSON.stringify({ week_start: WEEK_START }),
    });
    const res = await POST(req);

    expect(res.status).toBe(502);
  });
});
