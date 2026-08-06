interface Props {
  active: 'home' | 'notes';
  onSelect: (screen: 'home' | 'notes') => void;
  onRecord: () => void;
}

export function BottomNav({ active, onSelect, onRecord }: Props) {
  return (
    <nav className="bottom-nav">
      <button
        type="button"
        className={`bottom-nav-btn nav-home ${active === 'home' ? 'active' : ''}`}
        onClick={() => onSelect('home')}
      >
        ホーム
      </button>
      <button type="button" className="bottom-nav-record-btn" onClick={onRecord}>
        記録する
      </button>
      <button
        type="button"
        className={`bottom-nav-btn nav-notes ${active === 'notes' ? 'active' : ''}`}
        onClick={() => onSelect('notes')}
      >
        メモ
      </button>
    </nav>
  );
}
