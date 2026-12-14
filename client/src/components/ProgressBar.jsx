// Only meaningful when the total is known. With no total there is nothing
// honest to draw, so it keeps its space and stays empty.

const ProgressBar = ({ value, total }) => {
  if (!total) return <div className="h-1" />;
  const pct = Math.min(100, (value / total) * 100);
  return (
    <div className="h-1 rounded-full bg-bg-elevated overflow-hidden">
      <div
        className="h-full rounded-full bg-text-secondary transition-[width] duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};

export default ProgressBar;
