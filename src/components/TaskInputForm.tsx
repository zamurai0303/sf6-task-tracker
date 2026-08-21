import { useState } from 'react';
import type { NoteItem, Task } from '../types';
import { COMMON_TASK_SUGGESTIONS, MAX_TASKS } from '../constants';

interface Props {
  initialTasks: Task[];
  commonTasks: NoteItem[];
  onSubmit: (tasks: Task[]) => void;
  onCancel?: () => void;
}

function createId(): string {
  return crypto.randomUUID();
}

export function TaskInputForm({ initialTasks, commonTasks, onSubmit, onCancel }: Props) {
  const [rows, setRows] = useState<Task[]>(initialTasks);

  function updateText(id: string, text: string) {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, text } : row)));
  }

  function addRow() {
    if (rows.length >= MAX_TASKS) return;
    setRows((prev) => [...prev, { id: createId(), text: '' }]);
  }

  function removeRow(id: string) {
    setRows((prev) => prev.filter((row) => row.id !== id));
  }

  function addFromCommon(text: string) {
    if (rows.length >= MAX_TASKS) return;
    if (rows.some((row) => row.text.trim() === text.trim())) return;
    setRows((prev) => [...prev, { id: createId(), text }]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = rows
      .map((row) => ({ ...row, text: row.text.trim() }))
      .filter((row) => row.text.length > 0);
    if (cleaned.length === 0) return;
    onSubmit(cleaned);
  }

  const canSubmit = rows.some((row) => row.text.trim().length > 0);
  const suggestions = COMMON_TASK_SUGGESTIONS.filter(
    (s) =>
      !rows.some((row) => row.text.trim() === s) && !commonTasks.some((c) => c.text.trim() === s)
  );

  return (
    <form className="task-input-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h1>今日の課題</h1>
        {onCancel && (
          <button type="button" className="edit-link" onClick={onCancel}>
            キャンセル
          </button>
        )}
      </div>
      <p className="hint">推奨は1〜3個です（最大{MAX_TASKS}個まで追加できます）</p>

      {commonTasks.length > 0 && (
        <div className="common-picker">
          <p className="hint">共通課題から選ぶ</p>
          <div className="common-picker-chips">
            {commonTasks.map((c) => {
              const added = rows.some((row) => row.text.trim() === c.text.trim());
              return (
                <button
                  type="button"
                  key={c.id}
                  className={`common-chip ${added ? 'added' : ''}`}
                  disabled={added || rows.length >= MAX_TASKS}
                  onClick={() => addFromCommon(c.text)}
                >
                  {c.text}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="suggestion-list">
          <p className="hint">課題例(タップで追加)</p>
          <div className="suggestion-chips">
            {suggestions.map((text) => (
              <button
                type="button"
                key={text}
                className="suggestion-chip"
                disabled={rows.length >= MAX_TASKS}
                onClick={() => addFromCommon(text)}
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      )}

      {rows.length === 0 && <p className="hint">課題がありません。下のボタンで追加してください</p>}

      {rows.map((row, index) => (
        <div className="task-input-row" key={row.id}>
          <input
            type="text"
            placeholder={`課題 ${index + 1}`}
            value={row.text}
            onChange={(e) => updateText(row.id, e.target.value)}
            maxLength={100}
          />
          <button
            type="button"
            className="remove-btn"
            onClick={() => removeRow(row.id)}
            aria-label="削除"
          >
            ×
          </button>
        </div>
      ))}
      {rows.length < MAX_TASKS && (
        <button type="button" className="add-btn" onClick={addRow}>
          ＋ 課題を追加
        </button>
      )}
      <button type="submit" className="submit-btn" disabled={!canSubmit}>
        この課題で始める
      </button>
    </form>
  );
}
