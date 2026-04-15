'use client';

import { toggleTaskAction, deleteTaskAction } from '@/app/tasks/actions';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import type { Database } from '@/lib/supabase/types';

type Task = Database['public']['Tables']['tasks']['Row'];
type Priority = 'low' | 'medium' | 'high';

interface TaskItemProps {
  task: Task;
}

export function TaskItem({ task }: TaskItemProps): React.ReactElement {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200">
      {/* Toggle checkbox */}
      <form action={toggleTaskAction}>
        <input type="hidden" name="id" value={task.id} />
        <input type="hidden" name="completed" value={String(!task.completed)} />
        <button
          type="submit"
          aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
          className={cn(
            'h-5 w-5 shrink-0 rounded-full border-2 transition-colors',
            task.completed
              ? 'border-indigo-600 bg-indigo-600'
              : 'border-gray-300 hover:border-indigo-400',
          )}
        >
          {task.completed && (
            <svg viewBox="0 0 12 12" className="mx-auto h-3 w-3 text-white" fill="currentColor">
              <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </form>

      {/* Title + badge */}
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'truncate text-sm font-medium',
            task.completed ? 'text-gray-400 line-through' : 'text-gray-900',
          )}
        >
          {task.title}
        </p>
        {task.due_date && !task.completed && (
          <p className="mt-0.5 text-xs text-gray-400">Due {task.due_date}</p>
        )}
      </div>

      <Badge variant={task.priority as Priority}>{task.priority}</Badge>

      {/* Delete */}
      <form action={deleteTaskAction}>
        <input type="hidden" name="id" value={task.id} />
        <button
          type="submit"
          aria-label="Delete task"
          className="text-gray-300 hover:text-red-500 transition-colors"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor">
            <path d="M6 2a1 1 0 0 0-1 1v.5H2.5a.5.5 0 0 0 0 1h.553l.696 8.355A1.5 1.5 0 0 0 5.244 14h5.512a1.5 1.5 0 0 0 1.495-1.145L12.947 4.5h.553a.5.5 0 0 0 0-1H11V3a1 1 0 0 0-1-1H6zm-.5 2.5h5l-.67 8.04a.5.5 0 0 1-.498.46H5.668a.5.5 0 0 1-.498-.46L4.5 4.5z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
