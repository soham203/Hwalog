// ============================================================
// Progress Bar Component
// ============================================================
// Shows chapter reading progress as a styled bar.
// If totalChapters is null (ongoing series), shows only the count.
// ============================================================

const ProgressBar = ({ chaptersRead = 0, totalChapters = null }) => {
  const percentage = totalChapters
    ? Math.min((chaptersRead / totalChapters) * 100, 100)
    : 0;

  const isComplete = totalChapters && chaptersRead >= totalChapters;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-text-secondary">
          Ch. {chaptersRead}
          {totalChapters ? ` / ${totalChapters}` : ""}
        </span>
        {totalChapters && (
          <span
            className={`text-xs font-medium ${
              isComplete ? "text-completed" : "text-text-muted"
            }`}
          >
            {Math.round(percentage)}%
          </span>
        )}
      </div>
      {totalChapters ? (
        <div className="w-full h-1.5 bg-bg-primary rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${percentage}%`,
              backgroundColor: isComplete
                ? "var(--color-completed)"
                : "var(--color-accent)",
            }}
          />
        </div>
      ) : (
        <div className="w-full h-1.5 bg-bg-primary rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-accent/40"
            style={{ width: "100%" }}
          />
        </div>
      )}
    </div>
  );
};

export default ProgressBar;
