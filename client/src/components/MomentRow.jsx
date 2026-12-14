// One saved moment. With `showTitle` it also says which series it belongs to.

import { Link } from "react-router-dom";
import Cover from "./Cover";
import OpenLink from "./OpenLink";
import { EditIcon } from "./icons";
import { momentPlace } from "../lib/moments";

const MomentRow = ({ moment, item, showTitle, onEdit }) => (
  <li className="flex gap-4 py-5">
    {showTitle && (
      <Link to={`/manga/${moment.mangaId}`} aria-label={moment.title} className="group w-16 md:w-18 shrink-0 self-start rounded-lg">
        <Cover src={moment.coverUrl} title="" isNSFW={moment.isNSFW} size={256} badge={false} />
      </Link>
    )}
    <div className="flex-1 min-w-0">
      <p className="text-sm text-text-muted">
        {showTitle && (
          <>
            <Link to={`/manga/${moment.mangaId}`} className="font-semibold text-text-secondary hover:text-text-primary">
              {moment.title}
            </Link>
            <br />
          </>
        )}
        <span className="text-base font-semibold text-text-primary tabular-nums">{momentPlace(moment)}</span>
      </p>
      <p className="mt-1 whitespace-pre-line break-words leading-relaxed max-w-prose">{moment.note}</p>
      <p className="mt-1.5 text-sm text-text-muted">
        {[
          ...moment.tags,
          `saved ${new Date(moment.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`,
        ].join(" · ")}
      </p>
      {showTitle && (
        <OpenLink
          item={item}
          className="mt-2 inline-flex items-center gap-1 min-h-11 px-4 rounded-lg bg-bg-elevated hover:bg-border text-sm font-semibold"
        />
      )}
    </div>
    <button
      onClick={onEdit}
      aria-label={`Edit moment, ${moment.title} chapter ${moment.chapter}`}
      title="Edit"
      className="shrink-0 size-11 -mt-2 -mr-2 grid place-items-center rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated"
    >
      <EditIcon className="size-4" />
    </button>
  </li>
);

export default MomentRow;
