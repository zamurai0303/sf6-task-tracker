interface Props {
  rounds: string[];
  onDone: () => void;
}

export function RoundRecapScreen({ rounds, onDone }: Props) {
  return (
    <div className="task-list">
      <header className="task-list-header">
        <h1>振り返るラウンド</h1>
      </header>
      <p className="hint">見直したいと選んでいたラウンドはこちらです</p>

      <div className="round-recap-chips">
        {rounds.map((label) => (
          <span key={label} className="round-chip selected">
            {label}
          </span>
        ))}
      </div>

      <button type="button" className="start-swipe-btn" onClick={onDone}>
        ホームに戻る
      </button>
    </div>
  );
}
