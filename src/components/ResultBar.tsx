import type { TaskCounts } from '../types';

interface Props {
  counts: TaskCounts;
}

export function ResultBar({ counts }: Props) {
  const total = counts.success + counts.fail + counts.none;

  if (total === 0) {
    return (
      <div className="result-bar">
        <div className="result-bar-empty" />
      </div>
    );
  }

  return (
    <div className="result-bar" role="img" aria-label={`できた${counts.success}件、できなかった${counts.fail}件、場面なし${counts.none}件`}>
      {counts.success > 0 && (
        <div
          className="result-bar-segment success"
          style={{ flexGrow: counts.success }}
        />
      )}
      {counts.fail > 0 && (
        <div
          className="result-bar-segment fail"
          style={{ flexGrow: counts.fail }}
        />
      )}
      {counts.none > 0 && (
        <div
          className="result-bar-segment none"
          style={{ flexGrow: counts.none }}
        />
      )}
    </div>
  );
}
