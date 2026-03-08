import type { ScoreBreakdown as ScoreBreakdownType } from '@vdx/shared';
import { twMerge } from 'tailwind-merge';

interface ScoreBreakdownProps {
  score: number;
  breakdown: ScoreBreakdownType[];
}

export function ScoreBreakdown({ score, breakdown }: ScoreBreakdownProps) {
  return (
    <div className="relative inline-block group">
      <div
        className={twMerge(
          'inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full cursor-default',
          score >= 70
            ? 'bg-green-100 text-green-700'
            : score >= 40
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-gray-100 text-gray-600'
        )}
      >
        {score}% match
      </div>

      <div className="absolute right-0 top-full mt-1 w-64 bg-white rounded-lg shadow-lg border border-gray-200 p-3 z-20 text-xs hidden group-hover:block">
        <p className="font-semibold text-gray-700 mb-2">Score breakdown</p>
        <ul className="space-y-1">
          {breakdown.map((b) => (
            <li key={b.questionId} className="flex items-center justify-between gap-2">
              <span className="text-gray-600 truncate">{b.label}</span>
              <span
                className={twMerge(
                  'font-medium shrink-0',
                  b.matched ? 'text-green-600' : 'text-gray-400'
                )}
              >
                {b.matched ? `+${b.contribution}` : '—'}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
