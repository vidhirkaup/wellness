import { TaskItem } from './TaskItem';
import type { Database } from '@/lib/supabase/types';

type Task = Database['public']['Tables']['tasks']['Row'];

interface TaskListProps {
  tasks: Task[];
}

export function TaskList({ tasks }: TaskListProps): React.ReactElement {
  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-200 p-8 text-center">
        <p className="text-sm text-gray-400">No tasks yet. Add one above.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <li key={task.id}>
          <TaskItem task={task} />
        </li>
      ))}
    </ul>
  );
}
