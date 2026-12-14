// Library grid card: cover opens the details, "+1" logs a chapter, pencil edits.

import { Link } from "react-router-dom";
import Cover from "./Cover";
import { coverOf } from "../lib/covers";
import { EditIcon } from "./icons";
import { STATUS_LABELS, canAdvance, isCaughtUp, progressText } from "../lib/library";

const MangaCard = ({ item, busy, showStatus, onAdvance, onEdit }) => {
  const notStarted = item.status === "Plan to Read" && !item.chaptersRead;
  const details = [
    notStarted && showStatus ? null : progressText(item),
    showStatus && item.status !== "Reading" ? STATUS_LABELS[item.status] : null,
  ].filter(Boolean);

  return (
    <li className="min-w-0">
      <div className="relative">
        <Link to={`/manga/${item.mangaId}`} aria-label={item.title} className="group block rounded-lg">
          <Cover src={coverOf(item)} title={item.title} isNSFW={item.isNSFW} />
        </Link>
        {canAdvance(item) && !isCaughtUp(item) && (
          <button
            onClick={() => onAdvance(item)}
            disabled={busy}
            aria-label={`Mark chapter ${item.chaptersRead + 1} of ${item.title} read`}
            title={`Mark chapter ${item.chaptersRead + 1} read`}
            className="absolute bottom-2 right-2 size-11 rounded-full bg-black/75 text-white text-sm font-bold transition-colors hover:bg-accent hover:text-on-accent disabled:opacity-60"
          >
            +1
          </button>
        )}
      </div>

      <div className="mt-2 flex items-start gap-1">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold leading-snug line-clamp-2">{item.title}</h3>
          <p className="mt-0.5 text-[13px] text-text-muted tabular-nums">{details.join(" · ")}</p>
          {item.userRating && (
            <p className="text-[13px] text-text-muted tabular-nums">
              <span aria-hidden="true">★ </span>
              <span className="sr-only">Your rating: </span>
              {item.userRating}
            </p>
          )}
        </div>
        <button
          onClick={() => onEdit(item)}
          aria-label={`Edit ${item.title}`}
          title="Edit"
          className="shrink-0 -mt-1.5 -mr-1 size-9 grid place-items-center rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated"
        >
          <EditIcon className="size-4" />
        </button>
      </div>
    </li>
  );
};

export default MangaCard;
