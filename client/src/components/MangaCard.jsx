// ============================================================
// Manga Card Component
// ============================================================
// Each card in the My List grid. Shows cover, title, type, genre,
// chapter progress, rating, and NSFW badge.
// Hover reveals quick action buttons: +Ch and Edit.
// ============================================================

import ProgressBar from "./ProgressBar";

const STATUS_COLORS = {
  Reading: "var(--color-reading)",
  Completed: "var(--color-completed)",
  "On Hold": "var(--color-on-hold)",
  Dropped: "var(--color-dropped)",
  "Plan to Read": "var(--color-plan-to-read)",
};

const StarRating = ({ rating }) => {
  if (!rating) return null;
  return (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, i) => {
        const starValue = (i + 1) * 2;
        return (
          <svg
            key={i}
            className="w-3.5 h-3.5"
            fill={rating >= starValue ? "#FFD166" : rating >= starValue - 1 ? "#FFD166" : "#2a2a40"}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      })}
      <span className="text-xs text-text-muted ml-1">{rating}/10</span>
    </div>
  );
};

const MangaCard = ({ item, onEdit, onIncrementChapter, hideNSFW = false }) => {
  if (hideNSFW && item.isNSFW) return null;

  const statusColor = STATUS_COLORS[item.status] || "var(--color-accent)";

  return (
    <div className="group relative bg-bg-card border border-border rounded-xl overflow-hidden hover:border-border-hover transition-all duration-300 hover:shadow-lg hover:shadow-accent/5 hover:-translate-y-0.5 animate-fade-in">
      {/* ── Cover Image ────────────────────────────── */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={item.coverUrl || "/placeholder-cover.jpg"}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.target.src = `https://placehold.co/300x400/0f0f1e/6b6b80?text=${encodeURIComponent(item.title?.substring(0, 10) || "No Cover")}`;
          }}
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        {/* Status dot */}
        <div
          className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white/90 backdrop-blur-sm"
          style={{ backgroundColor: `${statusColor}cc` }}
        >
          {item.status}
        </div>

        {/* Type badge */}
        <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider bg-white/10 text-white/80 backdrop-blur-sm">
          {item.type}
        </div>

        {/* NSFW badge */}
        {item.isNSFW && (
          <div className="absolute top-10 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-nsfw/90 text-white backdrop-blur-sm">
            18+
          </div>
        )}

        {/* Hover Actions */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onIncrementChapter(item._id);
            }}
            className="px-3 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-semibold transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 shadow-lg"
            title="Add chapter"
          >
            +Ch
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(item);
            }}
            className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 backdrop-blur-sm"
            title="Edit"
          >
            Edit
          </button>
        </div>
      </div>

      {/* ── Card Info ──────────────────────────────── */}
      <div className="p-3 space-y-2">
        <h3 className="text-sm font-semibold text-white truncate" title={item.title}>
          {item.title}
        </h3>

        {/* Genres */}
        {item.genres && item.genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {item.genres.slice(0, 3).map((genre) => (
              <span
                key={genre}
                className="px-1.5 py-0.5 text-[10px] rounded bg-bg-elevated text-text-muted"
              >
                {genre}
              </span>
            ))}
          </div>
        )}

        {/* Progress */}
        <ProgressBar
          chaptersRead={item.chaptersRead}
          totalChapters={item.totalChapters}
        />

        {/* Rating */}
        <StarRating rating={item.userRating} />
      </div>
    </div>
  );
};

export default MangaCard;
