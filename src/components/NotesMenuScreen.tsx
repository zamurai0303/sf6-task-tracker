import { CHARACTER_NAMES } from '../storage';

interface Props {
  commonCount: number;
  characterCounts: Record<string, number>;
  onSelectCommon: () => void;
  onSelectCharacter: (name: string) => void;
}

export function NotesMenuScreen({
  commonCount,
  characterCounts,
  onSelectCommon,
  onSelectCharacter,
}: Props) {
  return (
    <div className="notes-menu">
      <h1>メモ</h1>

      <button type="button" className="notes-common-btn" onClick={onSelectCommon}>
        共通課題
        {commonCount > 0 && <span className="notes-count-badge">{commonCount}</span>}
      </button>

      <h2>キャラクター別</h2>
      <div className="notes-char-grid">
        {CHARACTER_NAMES.map((name) => {
          const count = characterCounts[name] ?? 0;
          return (
            <button
              type="button"
              key={name}
              className="notes-char-btn"
              onClick={() => onSelectCharacter(name)}
            >
              {name}
              {count > 0 && <span className="notes-count-badge">{count}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
