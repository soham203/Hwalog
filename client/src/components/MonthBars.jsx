// Chapters read per month, as bars that also pick the month shown below.

import { MONTHS, chapterCount } from "../lib/history";

const MonthBars = ({ totals, value, onChange }) => {
  const max = Math.max(...totals, 1);
  return (
    <div role="group" aria-label="Chapters read each month" className="grid grid-cols-12 border-b border-border">
      {totals.map((total, month) => {
        const selected = month === value;
        return (
          <button
            key={month}
            type="button"
            disabled={total === 0}
            aria-pressed={selected}
            aria-label={`${MONTHS[month].long}: ${chapterCount(total)}`}
            onClick={() => onChange(month)}
            className="group pt-7 rounded-t-lg enabled:hover:bg-bg-card"
          >
            <span className="flex h-32 items-end justify-center px-1">
              {total > 0 && (
                <span
                  style={{ height: `${(total / max) * 100}%` }}
                  className={`relative block w-full max-w-6 min-h-1 rounded-t ${
                    selected ? "bg-text-primary" : "bg-[#74777e] group-hover:bg-text-secondary"
                  }`}
                >
                  <span
                    className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-1 text-xs font-semibold tabular-nums ${
                      selected ? "" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                    }`}
                  >
                    {total.toLocaleString()}
                  </span>
                </span>
              )}
            </span>
            <span
              className={`block py-2 text-xs font-medium border-b-2 -mb-px ${
                selected ? "border-text-primary text-text-primary" : "border-transparent text-text-muted"
              }`}
            >
              {MONTHS[month].short}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default MonthBars;
