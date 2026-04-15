import { describe, it, expect, vi, beforeEach } from 'vitest';

// Build chainable mock bottom-up
const mockOrder = vi.fn().mockResolvedValue({ data: [], error: null });
const mockLte = vi.fn(() => ({ order: mockOrder }));
const mockGte = vi.fn(() => ({ lte: mockLte }));
const mockMaybeSingle = vi.fn();
const mockSingle = vi.fn();
const mockSelectChain = vi.fn(() => ({
  single: mockSingle,
  maybeSingle: mockMaybeSingle,
  eq: vi.fn(() => ({
    eq: vi.fn(() => ({ gte: mockGte, maybeSingle: mockMaybeSingle })),
    gte: mockGte,
    maybeSingle: mockMaybeSingle,
  })),
}));
const mockUpsert = vi.fn(() => ({ select: vi.fn(() => ({ single: mockSingle })) }));
const mockFrom = vi.fn(() => ({
  upsert: mockUpsert,
  select: mockSelectChain,
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() => Promise.resolve({ from: mockFrom })),
}));

import { upsertMoodEntry, getLast7Days } from '../mood.service';

describe('mood.service', () => {
  beforeEach(() => vi.clearAllMocks());

  describe('upsertMoodEntry', () => {
    it('calls upsert with correct data and returns the row', async () => {
      const mockRow = {
        id: '01HTEST',
        user_id: 'user-uuid',
        emoji: '😊',
        score: 8,
        note: 'Feeling good',
        entry_date: '2026-04-13',
        created_at: '2026-04-13T10:00:00Z',
      };
      mockSingle.mockResolvedValue({ data: mockRow, error: null });

      const result = await upsertMoodEntry({
        id: '01HTEST',
        user_id: 'user-uuid',
        emoji: '😊',
        score: 8,
        note: 'Feeling good',
        entry_date: '2026-04-13',
      });

      expect(result).toEqual(mockRow);
      expect(mockUpsert).toHaveBeenCalledWith(
        expect.objectContaining({ emoji: '😊', score: 8 }),
        { onConflict: 'user_id,entry_date' },
      );
    });

    it('throws on supabase error', async () => {
      mockSingle.mockResolvedValue({ data: null, error: { message: 'DB error' } });

      await expect(
        upsertMoodEntry({
          id: '01HTEST',
          user_id: 'user-uuid',
          emoji: '😊',
          score: 5,
          entry_date: '2026-04-13',
        }),
      ).rejects.toThrow('upsertMoodEntry: DB error');
    });
  });

  describe('getLast7Days', () => {
    it('queries the correct 7-day window and returns results', async () => {
      mockOrder.mockResolvedValue({ data: [], error: null });

      const result = await getLast7Days('user-uuid', '2026-04-13');

      expect(result).toEqual([]);
      expect(mockGte).toHaveBeenCalledWith('entry_date', '2026-04-07');
      expect(mockLte).toHaveBeenCalledWith('entry_date', '2026-04-13');
    });
  });
});
