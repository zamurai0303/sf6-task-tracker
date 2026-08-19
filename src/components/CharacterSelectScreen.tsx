import { useMemo, useState } from 'react';
import { CHARACTERS, searchCharacters } from '../characterData';

interface Props {
  checkedCounts: Record<string, number>;
  onSelectCharacter: (name: string) => void;
  onSkip: () => void;
}

export function CharacterSelectScreen({ checkedCounts, onSelectCharacter, onSkip }: Props) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => searchCharacters(query, CHARACTERS), [query]);

  return (
    <div className="notes-menu">
      <h1>キャラを選択</h1>
      <p className="hint">対戦する、対戦したキャラを選んでください</p>
      <button type="button" className="resume-btn" onClick={onSkip}>
        キャラを選ばずに進む
      </button>
      <input
        type="text"
        className="char-search-input"
        placeholder="キャラを検索（ひらがな・ローマ字）"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {filtered.length === 0 ? (
        <p className="hint">該当するキャラが見つかりません</p>
      ) : (
        <div className="notes-char-grid">
          {filtered.map(({ name }) => {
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
      )}
    </div>
  );
}
