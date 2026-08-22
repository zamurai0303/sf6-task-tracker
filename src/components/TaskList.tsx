import type { User } from '@supabase/supabase-js';
import type { DailyRecord } from '../types';
import type { Theme } from '../storage';
import { TaskCard } from './TaskCard';
import { ToggleSwitch } from './ToggleSwitch';
import { CharacterSearchGrid } from './CharacterSearchGrid';
import { ThemeToggle } from './ThemeToggle';
import { AccountButton } from './AccountButton';

interface Props {
  record: DailyRecord;
  onEditTasks: () => void;
  resumeTaskText?: string;
  onResume?: () => void;
  characterModeOn: boolean;
  onToggleCharacterMode: (on: boolean) => void;
  onSelectCharacterStats: (name: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
  user: User | null;
}

export function TaskList({
  record,
  onEditTasks,
  resumeTaskText,
  onResume,
  characterModeOn,
  onToggleCharacterMode,
  onSelectCharacterStats,
  theme,
  onToggleTheme,
  user,
}: Props) {
  const totalSuccess = record.tasks.reduce(
    (sum, task) => sum + (record.counts[task.id]?.success ?? 0),
    0
  );

  return (
    <div className="task-list">
      <header className="task-list-header">
        <div className="task-list-title-row">
          <h1>今日の課題</h1>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <AccountButton user={user} />
        </div>
        <button type="button" className="edit-link" onClick={onEditTasks}>
          課題を編集
        </button>
      </header>

      <div className="today-stat">
        <span className="today-stat-number">{totalSuccess}</span>
        <span className="today-stat-label">今日「できた」</span>
      </div>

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
      <CharacterSearchGrid onSelect={onSelectCharacterStats} />
    </div>
  );
}
