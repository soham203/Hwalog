// ============================================================
// Stats Strip Component
// ============================================================
// Horizontal strip showing 4 key stats at the top of My List page:
// Total Titles | Chapters Read | Completed | Reading Now
// ============================================================

const StatsStrip = ({ stats }) => {
  const statItems = [
    {
      label: "Total Titles",
      value: stats.total,
      icon: "📚",
      color: "text-accent",
    },
    {
      label: "Chapters Read",
      value: stats.chaptersRead.toLocaleString(),
      icon: "📖",
      color: "text-plan-to-read",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: "✅",
      color: "text-completed",
    },
    {
      label: "Reading Now",
      value: stats.reading,
      icon: "🔥",
      color: "text-reading",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {statItems.map((stat) => (
        <div
          key={stat.label}
          className="bg-bg-card border border-border rounded-xl p-4 text-center hover:border-border-hover transition-all duration-200 group"
        >
          <div className="text-2xl mb-1">{stat.icon}</div>
          <div className={`text-2xl font-bold ${stat.color}`}>
            {stat.value}
          </div>
          <div className="text-xs text-text-muted mt-1">{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

export default StatsStrip;
