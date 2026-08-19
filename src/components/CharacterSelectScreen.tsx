import { CharacterSearchGrid } from './CharacterSearchGrid';

interface Props {
  checkedCounts: Record<string, number>;
  onSelectCharacter: (name: string) => void;
  onSkip: () => void;
}

export function CharacterSelectScreen({ checkedCounts, onSelectCharacter, onSkip }: Props) {
  return (
    <div className="notes-menu">
      <h1>キャラを選択</h1>
      <p className="hint">対戦する、対戦したキャラを選んでください</p>
      <button type="button" className="char-skip-btn" onClick={onSkip}>
        キャラを選ばずに進む
      </button>
      <CharacterSearchGrid counts={checkedCounts} disableWhenZero onSelect={onSelectCharacter} />
    </div>
  );
}
