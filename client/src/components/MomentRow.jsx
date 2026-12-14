// One saved moment. The series is always named by whatever surrounds the row.

import { EditIcon } from "./icons";
import { momentPlace } from "../lib/moments";

const savedOn = (date) =>
  new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const MomentRow = ({ moment, onEdit }) => (
  <li className="flex gap-4 py-5">
    <div className="flex-1 min-w-0">
      <p className="font-semibold tabular-nums">{momentPlace(moment)}</p>
      <p className="mt-1 whitespace-pre-line break-words leading-relaxed max-w-prose">{moment.note}</p>
      <p className="mt-1.5 text-sm text-text-muted">
        {[...moment.tags, `saved ${savedOn(moment.createdAt)}`].join(" · ")}
      </p>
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
