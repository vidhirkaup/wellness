import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  upsertJournalEntry: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() => Promise.resolve({ auth: { getUser: mocks.getUser } })),
}));

vi.mock('@/lib/services/journal.service', () => ({
  upsertJournalEntry: mocks.upsertJournalEntry,
}));

import { upsertJournalEntryAction } from '../actions';
const { revalidatePath } = await import('next/cache');

describe('upsertJournalEntryAction', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns error when not authenticated', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });

    const result = await upsertJournalEntryAction(
      { success: false, error: '' },
      new FormData(),
    );

    expect(result).toMatchObject({ success: false, error: 'Not authenticated' });
    expect(mocks.upsertJournalEntry).not.toHaveBeenCalled();
  });

  it('returns fieldError when content is empty', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-uuid' } } });

    const formData = new FormData();
    formData.set('content', '');
    formData.set('entry_date', '2026-04-13');

    const result = await upsertJournalEntryAction({ success: false, error: '' }, formData);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.fieldErrors?.['content']).toBeDefined();
  });

  it('returns fieldError when content exceeds 2000 chars', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-uuid' } } });

    const formData = new FormData();
    formData.set('content', 'a'.repeat(2001));
    formData.set('entry_date', '2026-04-13');

    const result = await upsertJournalEntryAction({ success: false, error: '' }, formData);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.fieldErrors?.['content']?.[0]).toMatch(/2000/);
  });

  it('saves entry and revalidates /journal', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-uuid' } } });
    mocks.upsertJournalEntry.mockResolvedValue({});

    const formData = new FormData();
    formData.set('content', 'Today was a good day.');
    formData.set('entry_date', '2026-04-13');

    const result = await upsertJournalEntryAction({ success: false, error: '' }, formData);

    expect(result.success).toBe(true);
    expect(mocks.upsertJournalEntry).toHaveBeenCalledWith({
      userId: 'user-uuid',
      content: 'Today was a good day.',
      entryDate: '2026-04-13',
    });
    expect(revalidatePath).toHaveBeenCalledWith('/journal');
  });
});
