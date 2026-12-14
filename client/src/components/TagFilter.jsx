// Tag chips for a set of moments. Only tags that are in use are offered.

import { MOMENT_TAGS } from "../lib/moments";

const TagFilter = ({ moments, value, onChange }) => {
  const used = MOMENT_TAGS.filter((t) => t === value || moments.some((m) => m.tags.includes(t)));
  if (used.length === 0) return null;
  return (
    <div role="group" aria-label="Filter by tag" className="relative no-scrollbar -mx-4 md:mx-0 px-4 md:px-0 py-1 flex gap-2 overflow-x-auto">
      {[null, ...used].map((option) => (
        <button
          key={option ?? "all"}
          onClick={() => onChange(option)}
          aria-pressed={value === option}
          className={`shrink-0 min-h-11 px-4 rounded-lg text-sm font-semibold transition-colors ${
            value === option
              ? "bg-text-primary text-bg-primary"
              : "text-text-muted hover:text-text-primary hover:bg-bg-elevated"
          }`}
        >
          {option ?? "All"}
        </button>
      ))}
    </div>
  );
};

export default TagFilter;
