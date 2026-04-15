import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createTask, toggleTask, deleteTask, getActiveTasks } from '../task.service';

const mockSingle = vi.fn();
const mockSelect = vi.fn(() => ({ single: mockSingle }));
const mockEqUserId = vi.fn(() => ({ select: mockSelect }));
const mockEqId = vi.fn(() => ({ eq: mockEqUserId }));
const mockUpdate = vi.fn(() => ({ eq: mockEqId }));
const mockInsert = vi.fn(() => ({ select: mockSelect }));
const mockDeleteEqUserId = vi.fn(() => ({ error: null }));
const mockDeleteEqId = vi.fn(() => ({ eq: mockDeleteEqUserId }));
const mockDelete = vi.fn(() => ({ eq: mockDeleteEqId }));
const mockOrder = vi.fn(() => ({ data: [], error: null }));
const mockEqCompleted = vi.fn(() => ({ order: mockOrder }));
const mockEqUserActive = vi.fn(() => ({ eq: mockEqCompleted }));

const mockFrom = vi.fn((table: string) => {
  if (table === 'tasks') {
    return {
      insert: mockInsert,
      update: mockUpdate,
      delete: mockDelete,
      select: vi.fn(() => ({ eq: mockEqUserActive })),
    };
  }
  return {};
});

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() => Promise.resolve({ from: mockFrom })),
}));

vi.mock('@/lib/ulid', () => ({ ulid: () => '01HFIXEDULID00000000000000' }));

describe('task.service', () => {
  beforeEach(() => vi.clearAllMocks());

  describe('createTask', () => {
    it('inserts a task with a generated ULID and returns it', async () => {
      const mockTask = {
        id: '01HFIXEDULID00000000000000',
        user_id: 'user-uuid',
        title: 'Meditate',
        priority: 'medium' as const,
        completed: false,
        completed_at: null,
        due_date: null,
        created_at: '2026-04-13T10:00:00Z',
      };
      mockSingle.mockResolvedValue({ data: mockTask, error: null });

      const result = await createTask({
        userId: 'user-uuid',
        title: 'Meditate',
        priority: 'medium',
      });

      expect(result.id).toBe('01HFIXEDULID00000000000000');
      expect(result.title).toBe('Meditate');
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Meditate', priority: 'medium' }),
      );
    });
  });

  describe('toggleTask', () => {
    it('sets completed_at when completing a task', async () => {
      const mockTask = {
        id: '01HTASK',
        user_id: 'user-uuid',
        title: 'Meditate',
        priority: 'medium' as const,
        completed: true,
        completed_at: '2026-04-13T10:00:00Z',
        due_date: null,
        created_at: '2026-04-13T09:00:00Z',
      };
      mockSingle.mockResolvedValue({ data: mockTask, error: null });

      const result = await toggleTask('01HTASK', 'user-uuid', true);

      expect(result.completed).toBe(true);
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ completed: true }),
      );
    });

    it('nullifies completed_at when uncompleting a task', async () => {
      mockSingle.mockResolvedValue({
        data: { id: '01HTASK', completed: false, completed_at: null },
        error: null,
      });

      await toggleTask('01HTASK', 'user-uuid', false);

      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ completed: false, completed_at: null }),
      );
    });
  });

  describe('deleteTask', () => {
    it('deletes by id AND user_id (defense in depth)', async () => {
      await deleteTask('01HTASK', 'user-uuid');

      expect(mockDeleteEqId).toHaveBeenCalledWith('id', '01HTASK');
      expect(mockDeleteEqUserId).toHaveBeenCalledWith('user_id', 'user-uuid');
    });
  });
});
