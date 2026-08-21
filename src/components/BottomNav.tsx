interface Props {
  active: 'home' | 'notes';
  onSelect: (screen: 'home' | 'notes') => void;
  onRecord: () => void;
  recordLabel?: string;
}

function HomeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" />
    </svg>
  );
}

function NotesIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h9l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
      <path d="M9 12h6M9 16h6" />
    </svg>
  );
}

function RecordIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />
    </svg>
  );
}

export function BottomNav({ active, onSelect, onRecord, recordLabel = '記録する' }: Props) {
  return (
    <nav className="bottom-nav">
      <button
        type="button"
        className={`bottom-nav-btn nav-home ${active === 'home' ? 'active' : ''}`}
        onClick={() => onSelect('home')}
      >
        <HomeIcon />
        ホーム
      </button>
      <button type="button" className="bottom-nav-record-btn" onClick={onRecord}>
        <RecordIcon />
        {recordLabel}
      </button>
      <button
        type="button"
        className={`bottom-nav-btn nav-notes ${active === 'notes' ? 'active' : ''}`}
        onClick={() => onSelect('notes')}
      >
        <NotesIcon />
        メモ
      </button>
    </nav>
  );
}
