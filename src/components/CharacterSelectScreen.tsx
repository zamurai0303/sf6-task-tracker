import { CHARACTER_NAMES } from '../storage';

interface Props {
  checkedCounts: Record<string, number>;
  onSelectCharacter: (name: string) => void;
}

export function CharacterSelectScreen({ checkedCounts, onSelectCharacter }: Props) {
  return (
    <div className="notes-menu">
      <h1>キャラを選択</h1>
      <p className="hint">対戦する、対戦したキャラを選んでください</p>
      <div className="notes-char-grid">
        {CHARACTER_NAMES.map((name) => {
          const count = checkedCounts[name] ?? 0;
          return (
            <button
              type="button"
              key={name}
              className="notes-char-btn"
              disabled={count === 0}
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
