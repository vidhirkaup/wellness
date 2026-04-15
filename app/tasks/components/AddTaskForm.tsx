'use client';

import { useActionState } from 'react';
import { createTaskAction } from '@/app/tasks/actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { ActionState } from '@/lib/utils';

const initialState: ActionState = { success: false, error: '' };

export function AddTaskForm(): React.ReactElement {
  const [state, action, isPending] = useActionState(createTaskAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <Input
          id="title"
          name="title"
          label="New task"
          placeholder="What do you need to do?"
          maxLength={200}
          error={(!state.success && state.fieldErrors?.['title']?.[0]) || undefined}
        />
      </div>

      <div className="w-full sm:w-32">
        <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
          Priority
        </label>
        <select
          id="priority"
          name="priority"
          defaultValue="medium"
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <Button type="submit" disabled={isPending} className="shrink-0">
        {isPending ? 'Adding…' : 'Add task'}
      </Button>
    </form>
  );
}
