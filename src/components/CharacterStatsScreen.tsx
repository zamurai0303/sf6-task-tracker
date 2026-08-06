import type { NoteItem, TaskCounts } from '../types';
import { TaskCard } from './TaskCard';

interface Props {
  characterName: string;
  items: NoteItem[];
  counts: Record<string, TaskCounts>;
  onBack: () => void;
}

const EMPTY_COUNTS: TaskCounts = { success: 0, fail: 0, none: 0 };

export function CharacterStatsScreen({ characterName, items, counts, onBack }: Props) {
  const checkedItems = items.filter((item) => item.checked);

  return (
    <div className="task-list">
      <header className="task-list-header">
        <h1>{characterName}</h1>
        <button type="button" className="edit-link" onClick={onBack}>
          戻る
        </button>
      </header>

      {checkedItems.length === 0 && (
        <p className="hint">対策モードの課題が設定されていません（メモから✓を付けてください）</p>
      )}

      {checkedItems.map((item) => (
        <TaskCard key={item.id} task={item} counts={counts[item.id] ?? EMPTY_COUNTS} />
      ))}
    </div>
  );
}
