import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  createTask: vi.fn(),
  toggleTask: vi.fn(),
  deleteTask: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() => Promise.resolve({ auth: { getUser: mocks.getUser } })),
}));

vi.mock('@/lib/services/task.service', () => ({
  createTask: mocks.createTask,
  toggleTask: mocks.toggleTask,
  deleteTask: mocks.deleteTask,
}));

import { createTaskAction, toggleTaskAction, deleteTaskAction } from '../actions';
const { revalidatePath } = await import('next/cache');

describe('task actions', () => {
  beforeEach(() => vi.clearAllMocks());

  describe('createTaskAction', () => {
    it('creates task and revalidates /tasks and /dashboard', async () => {
      mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-uuid' } } });
      mocks.createTask.mockResolvedValue({ id: '01HTASK' });

      const formData = new FormData();
      formData.set('title', 'Go for a walk');
      formData.set('priority', 'medium');

      const result = await createTaskAction({ success: false, error: '' }, formData);

      expect(result.success).toBe(true);
      expect(mocks.createTask).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Go for a walk', priority: 'medium' }),
      );
      expect(revalidatePath).toHaveBeenCalledWith('/tasks');
      expect(revalidatePath).toHaveBeenCalledWith('/dashboard');
    });

    it('returns error for empty title', async () => {
      mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-uuid' } } });

      const formData = new FormData();
      formData.set('title', '');
      formData.set('priority', 'low');

      const result = await createTaskAction({ success: false, error: '' }, formData);

      expect(result.success).toBe(false);
      expect(mocks.createTask).not.toHaveBeenCalled();
    });
  });

  describe('toggleTaskAction', () => {
    it('toggles task completion and revalidates', async () => {
      mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-uuid' } } });
      mocks.toggleTask.mockResolvedValue({});

      const formData = new FormData();
      formData.set('id', '01HTASK');
      formData.set('completed', 'true');

      await toggleTaskAction(formData);

      expect(mocks.toggleTask).toHaveBeenCalledWith('01HTASK', 'user-uuid', true);
      expect(revalidatePath).toHaveBeenCalledWith('/tasks');
    });
  });

  describe('deleteTaskAction', () => {
    it('deletes task and revalidates /tasks', async () => {
      mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-uuid' } } });
      mocks.deleteTask.mockResolvedValue(undefined);

      const formData = new FormData();
      formData.set('id', '01HTASK');

      await deleteTaskAction(formData);

      expect(mocks.deleteTask).toHaveBeenCalledWith('01HTASK', 'user-uuid');
      expect(revalidatePath).toHaveBeenCalledWith('/tasks');
    });
  });
});
