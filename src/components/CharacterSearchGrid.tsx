import { useMemo, useState } from 'react';
import { CHARACTERS, searchCharacters } from '../characterData';

interface Props {
  onSelect: (name: string) => void;
  counts?: Record<string, number>;
  disableWhenZero?: boolean;
}

export function CharacterSearchGrid({ onSelect, counts, disableWhenZero }: Props) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => searchCharacters(query, CHARACTERS), [query]);

  return (
    <>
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
            const count = counts?.[name] ?? 0;
            const disabled = Boolean(disableWhenZero) && count === 0;
            return (
              <button
                type="button"
                key={name}
                className="notes-char-btn"
                disabled={disabled}
                onClick={() => onSelect(name)}
              >
                {name}
                {counts && count > 0 && <span className="notes-count-badge">{count}</span>}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
