import type { Task, TaskCounts } from '../types';
import { ResultBar } from './ResultBar';

interface Props {
  task: Task;
  counts: TaskCounts;
}

export function TaskCard({ task, counts }: Props) {
  return (
    <div className="task-card">
      <div className="task-card-text">{task.text}</div>

      <div className="task-card-counts">
        <span className="count success">できた {counts.success}</span>
        <span className="count fail">できず {counts.fail}</span>
        <span className="count none">場面なし {counts.none}</span>
      </div>

      <ResultBar counts={counts} />
    </div>
  );
}
