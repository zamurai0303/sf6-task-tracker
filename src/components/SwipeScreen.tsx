import { useEffect, useRef, useState } from 'react';
import type { ResultType, Task } from '../types';

interface Props {
  tasks: Task[];
  startIndex?: number;
  canUndo: boolean;
  onRecord: (taskId: string, result: ResultType) => void;
  onUndo: () => void;
  onFinish: () => void;
  onCancel: () => void;
}

const THRESHOLD = 90;
const EXIT_DISTANCE = 600;
const EXIT_DURATION = 220;
const TINT_COUNT = 5;

export function SwipeScreen({
  tasks,
  startIndex = 0,
  canUndo,
  onRecord,
  onUndo,
  onFinish,
  onCancel,
}: Props) {
  const [index, setIndex] = useState(startIndex);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [locked, setLocked] = useState(false);
  const startRef = useRef({ x: 0, y: 0 });
  const exitTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(exitTimeoutRef.current), []);

  const task = tasks[index];

  function handlePointerDown(e: React.PointerEvent) {
    if (locked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startRef.current = { x: e.clientX, y: e.clientY };
    setDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!dragging || locked) return;
    setDrag({ x: e.clientX - startRef.current.x, y: e.clientY - startRef.current.y });
  }

  function handlePointerUp() {
    if (!dragging || locked) return;
    setDragging(false);

    const { x, y } = drag;
    const absX = Math.abs(x);
    const absY = Math.abs(y);

    if (absX < THRESHOLD && absY < THRESHOLD) {
      setDrag({ x: 0, y: 0 });
      return;
    }

    if (absX > absY) {
      commit(x > 0 ? 'success' : 'fail');
    } else if (y < 0) {
      commit('none');
    } else {
      commitUndo();
    }
  }

  function commit(result: ResultType) {
    const exitOffset =
      result === 'success'
        ? { x: EXIT_DISTANCE, y: 0 }
        : result === 'fail'
          ? { x: -EXIT_DISTANCE, y: 0 }
          : { x: 0, y: -EXIT_DISTANCE };

    onRecord(task.id, result);
    setLocked(true);
    setDrag(exitOffset);

    exitTimeoutRef.current = window.setTimeout(() => {
      setLocked(false);
      setDrag({ x: 0, y: 0 });
      if (index + 1 >= tasks.length) {
        onFinish();
      } else {
        setIndex(index + 1);
      }
    }, EXIT_DURATION);
  }

  function commitUndo() {
    if (!canUndo) {
      setDrag({ x: 0, y: 0 });
      return;
    }
    setLocked(true);
    setDrag({ x: 0, y: EXIT_DISTANCE });
    exitTimeoutRef.current = window.setTimeout(() => {
      onUndo();
    }, EXIT_DURATION);
  }

  function handleUndoClick() {
    if (locked) return;
    commitUndo();
  }

  const rotation = drag.x / 20;
  const directionClass = (() => {
    if (Math.abs(drag.x) > Math.abs(drag.y)) {
      return drag.x > 0 ? 'lean-success' : 'lean-fail';
    }
    if (drag.y < 0) return 'lean-none';
    if (drag.y > 0 && canUndo) return 'lean-undo';
    return '';
  })();

  return (
    <div className="swipe-screen">
      <div className="swipe-topbar">
        <button type="button" className="swipe-close" onClick={onCancel} aria-label="閉じる">
          ×
        </button>
        <span className="swipe-progress">
          {index + 1} / {tasks.length}
        </span>
      </div>

      {canUndo && (
        <button type="button" className="swipe-undo" onClick={handleUndoClick}>
          ↺ 一つ前に戻る
        </button>
      )}

      <div className="swipe-hint hint-none">↑ 場面なし</div>

      <div
        key={task.id}
        className={`swipe-card tint-${index % TINT_COUNT} ${directionClass}`}
        style={{
          transform: `translate(${drag.x}px, ${drag.y}px) rotate(${rotation}deg)`,
          transition: dragging ? 'none' : `transform ${EXIT_DURATION}ms ease`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {task.text}
      </div>

      <div className="swipe-hint-row">
        <div className="swipe-hint hint-fail">← できなかった</div>
        <div className="swipe-hint hint-success">できた →</div>
      </div>

      {canUndo && <div className="swipe-hint hint-undo">↓ 戻る</div>}
    </div>
  );
}
