import { useState } from 'react';
import type { NoteItem, Task } from '../types';
import { ROUND_LABELS } from '../roundLabels';

interface Props {
  commonTasks: Task[];
  characterName?: string;
  characterTasks?: NoteItem[];
  onStart: (selectedRounds: string[]) => void;
}

const GAMES = [1, 2, 3];
const ROUNDS = [1, 2, 3];

export function PreSwipeScreen({ commonTasks, characterName, characterTasks, onStart }: Props) {
  const [selectedRounds, setSelectedRounds] = useState<Set<string>>(new Set());

  function toggleRound(label: string) {
    setSelectedRounds((prev) => {
      const next = new Set(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  }

  return (
    <div className="task-list">
      <header className="task-list-header">
        <h1>内容を確認</h1>
      </header>

      {characterName && characterTasks && characterTasks.length > 0 && (
        <>
          <h2 className="section-heading">{characterName}の課題</h2>
          <ul className="review-task-list">
            {characterTasks.map((item) => (
              <li key={item.id}>{item.text}</li>
            ))}
          </ul>
        </>
      )}

      <h2 className="section-heading">共通課題</h2>
      {commonTasks.length === 0 ? (
        <p className="hint">今日の課題がありません</p>
      ) : (
        <ul className="review-task-list">
          {commonTasks.map((task) => (
            <li key={task.id}>{task.text}</li>
          ))}
        </ul>
      )}

      <h2 className="section-heading">振り返るラウンドを選択</h2>
      <div className="round-picker">
        {GAMES.map((game) => (
          <div className="round-picker-row" key={game}>
            <span className="round-picker-game-label">{game}試合目</span>
            <div className="round-picker-chips">
              {ROUNDS.map((round) => {
                const label = `${game}-${round}`;
                const selected = selectedRounds.has(label);
                return (
                  <button
                    type="button"
                    key={label}
                    className={`round-chip${selected ? ' selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => toggleRound(label)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="start-swipe-btn"
        onClick={() => onStart(ROUND_LABELS.filter((label) => selectedRounds.has(label)))}
      >
        スワイプを開始する
      </button>
    </div>
  );
}
