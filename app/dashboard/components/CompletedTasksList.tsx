import { Badge } from '@/components/ui/Badge';
import type { Database } from '@/lib/supabase/types';

type Task = Database['public']['Tables']['tasks']['Row'];
type Priority = 'low' | 'medium' | 'high';

interface CompletedTasksListProps {
  tasks: Task[];
}

export function CompletedTasksList({ tasks }: CompletedTasksListProps): React.ReactElement {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
      <h2 className="mb-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">
        Completed this week ({tasks.length})
      </h2>
      {tasks.length === 0 ? (
        <p className="text-sm text-gray-400">No tasks completed yet this week.</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-center justify-between gap-2">
              <span className="text-sm text-gray-600 line-through">{task.title}</span>
              <Badge variant={task.priority as Priority}>{task.priority}</Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
