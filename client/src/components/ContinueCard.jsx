// Large card in "Continue reading". Its one job: log the next chapter.

import { Link } from "react-router-dom";
import Cover from "./Cover";
import ProgressBar from "./ProgressBar";
import { isCaughtUp, progressText } from "../lib/library";

const ContinueCard = ({ item, busy, onAdvance }) => (
  <li className="w-40 sm:w-44 shrink-0 snap-start flex flex-col">
    <Link to={`/manga/${item.mangaId}`} className="group block rounded-lg">
      <Cover src={item.coverUrl} title={item.title} isNSFW={item.isNSFW} />
      <h3 className="mt-3 text-[15px] font-semibold leading-snug line-clamp-2 min-h-[2lh]">
        {item.title}
      </h3>
    </Link>
    <p className="mt-1 mb-2 text-sm text-text-secondary tabular-nums">{progressText(item)}</p>
    <ProgressBar value={item.chaptersRead} total={item.totalChapters} />
    <button
      onClick={() => onAdvance(item)}
      disabled={busy}
      className="mt-3 min-h-11 px-2 rounded-lg bg-bg-elevated text-accent text-sm font-semibold tabular-nums transition-colors hover:bg-accent hover:text-on-accent disabled:opacity-60"
    >
      {isCaughtUp(item) ? "Mark completed" : `Mark ch. ${item.chaptersRead + 1} read`}
      <span className="sr-only">, {item.title}</span>
    </button>
  </li>
);

export default ContinueCard;
