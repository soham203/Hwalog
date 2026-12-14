const StatsStrip = ({ stats }) => (
  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-y-6">
    {[
      ["Chapters read", stats.chaptersRead],
      ["Titles", stats.total],
      ["Reading", stats.reading],
      ["Completed", stats.completed],
    ].map(([label, value]) => (
      <div key={label} className="flex flex-col-reverse justify-end">
        <dt className="text-sm text-text-muted">{label}</dt>
        <dd className="font-heading text-3xl font-semibold tabular-nums">{value.toLocaleString()}</dd>
      </div>
    ))}
  </dl>
);

export default StatsStrip;
