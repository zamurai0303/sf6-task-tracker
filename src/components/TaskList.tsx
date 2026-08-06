import type { DailyRecord } from '../types';
import { TaskCard } from './TaskCard';
import { ToggleSwitch } from './ToggleSwitch';
import { CHARACTER_NAMES } from '../storage';

interface Props {
  record: DailyRecord;
  onEditTasks: () => void;
  resumeTaskText?: string;
  onResume?: () => void;
  characterModeOn: boolean;
  onToggleCharacterMode: (on: boolean) => void;
  onSelectCharacterStats: (name: string) => void;
}

export function TaskList({
  record,
  onEditTasks,
  resumeTaskText,
  onResume,
  characterModeOn,
  onToggleCharacterMode,
  onSelectCharacterStats,
}: Props) {
  return (
    <div className="task-list">
      <header className="task-list-header">
        <h1>今日の課題</h1>
        <button type="button" className="edit-link" onClick={onEditTasks}>
          課題を編集
        </button>
      </header>

      <ToggleSwitch checked={characterModeOn} onChange={onToggleCharacterMode} label="キャラ対策モード" />

      {record.tasks.map((task) => (
        <TaskCard key={task.id} task={task} counts={record.counts[task.id]} />
      ))}

      {onResume && resumeTaskText && (
        <button type="button" className="resume-btn" onClick={onResume}>
          ↺「{resumeTaskText}」をやり直す
        </button>
      )}

      <h2 className="section-heading">キャラクター別</h2>
      <div className="notes-char-grid">
        {CHARACTER_NAMES.map((name) => (
          <button
            type="button"
            key={name}
            className="notes-char-btn"
            onClick={() => onSelectCharacterStats(name)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
