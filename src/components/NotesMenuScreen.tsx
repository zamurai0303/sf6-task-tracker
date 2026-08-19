import { CharacterSearchGrid } from './CharacterSearchGrid';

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
      <CharacterSearchGrid counts={characterCounts} onSelect={onSelectCharacter} />
    </div>
  );
}
