import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  upsertMoodEntry: vi.fn(),
  ulid: vi.fn(() => '01HFIXEDULID00000000000000'),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() => Promise.resolve({ auth: { getUser: mocks.getUser } })),
}));

vi.mock('@/lib/services/mood.service', () => ({
  upsertMoodEntry: mocks.upsertMoodEntry,
}));

vi.mock('@/lib/ulid', () => ({ ulid: mocks.ulid }));

import { upsertMoodEntryAction } from '../actions';
const { revalidatePath } = await import('next/cache');

describe('upsertMoodEntryAction', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns error when not authenticated', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });

    const result = await upsertMoodEntryAction(
      { success: false, error: '' },
      new FormData(),
    );

    expect(result).toMatchObject({ success: false, error: 'Not authenticated' });
    expect(mocks.upsertMoodEntry).not.toHaveBeenCalled();
  });

  it('returns fieldErrors on invalid score', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-uuid' } } });

    const formData = new FormData();
    formData.set('emoji', '😊');
    formData.set('score', '11'); // out of range
    formData.set('entry_date', '2026-04-13');

    const result = await upsertMoodEntryAction({ success: false, error: '' }, formData);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.fieldErrors).toBeDefined();
    expect(mocks.upsertMoodEntry).not.toHaveBeenCalled();
  });

  it('saves entry, revalidates both paths, returns success', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-uuid' } } });
    mocks.upsertMoodEntry.mockResolvedValue({});

    const formData = new FormData();
    formData.set('emoji', '😊');
    formData.set('score', '8');
    formData.set('note', 'Great day');
    formData.set('entry_date', '2026-04-13');

    const result = await upsertMoodEntryAction({ success: false, error: '' }, formData);

    expect(result.success).toBe(true);
    expect(mocks.upsertMoodEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 'user-uuid',
        emoji: '😊',
        score: 8,
        note: 'Great day',
        entry_date: '2026-04-13',
      }),
    );
    expect(revalidatePath).toHaveBeenCalledWith('/dashboard');
    expect(revalidatePath).toHaveBeenCalledWith('/checkin');
  });
});
