import type { NoteItem } from '../types';

interface Checkable {
  isChecked: (item: NoteItem) => boolean;
  onToggle: (item: NoteItem) => void;
  isDisabled?: (item: NoteItem) => boolean;
}

interface Props {
  title: string;
  items: NoteItem[];
  onChange: (items: NoteItem[]) => void;
  onBack: () => void;
  checkable?: Checkable;
  checkHint?: string;
  suggestions?: string[];
}

function createId(): string {
  return crypto.randomUUID();
}

export function NoteEditScreen({
  title,
  items,
  onChange,
  onBack,
  checkable,
  checkHint,
  suggestions,
}: Props) {
  function updateText(id: string, text: string) {
    onChange(items.map((item) => (item.id === id ? { ...item, text } : item)));
  }

  function addRow() {
    onChange([...items, { id: createId(), text: '' }]);
  }

  function removeRow(id: string) {
    onChange(items.filter((item) => item.id !== id));
  }

  function addSuggestion(text: string) {
    onChange([...items, { id: createId(), text }]);
  }

  const remainingSuggestions = suggestions?.filter(
    (s) => !items.some((item) => item.text.trim() === s)
  );

  return (
    <div className="task-input-form">
      <div className="form-header">
        <h1>{title}</h1>
        <button type="button" className="edit-link" onClick={onBack}>
          戻る
        </button>
      </div>

      {checkable && checkHint && <p className="hint">{checkHint}</p>}

      {items.length === 0 && <p className="hint">課題がありません。下のボタンで追加してください</p>}

      {items.map((item, index) => (
        <div className="task-input-row" key={item.id}>
          <input
            type="text"
            placeholder={`課題 ${index + 1}`}
            value={item.text}
            onChange={(e) => updateText(item.id, e.target.value)}
            maxLength={100}
          />
          {checkable && (
            <button
              type="button"
              className={`check-btn ${checkable.isChecked(item) ? 'checked' : ''}`}
              onClick={() => checkable.onToggle(item)}
              disabled={item.text.trim().length === 0 || (checkable.isDisabled?.(item) ?? false)}
              aria-label="チェック"
            >
              ✓
            </button>
          )}
          <button
            type="button"
            className="remove-btn"
            onClick={() => removeRow(item.id)}
            aria-label="削除"
          >
            ×
          </button>
        </div>
      ))}

      <button type="button" className="add-btn" onClick={addRow}>
        ＋ 課題を追加
      </button>

      {remainingSuggestions && remainingSuggestions.length > 0 && (
        <div className="suggestion-list">
          <p className="hint">課題例(タップで追加)</p>
          <div className="suggestion-chips">
            {remainingSuggestions.map((text) => (
              <button
                type="button"
                key={text}
                className="suggestion-chip"
                onClick={() => addSuggestion(text)}
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
