// Add titles: results appear while typing, one tap adds, and the dialog stays
// open so several titles can be added in a row.

import { useEffect, useState } from "react";
import api from "../api/axios";
import Cover from "./Cover";
import Dialog from "./Dialog";
import { SearchIcon } from "./icons";
import { STATUS_LABELS } from "../lib/library";
import { useUi } from "../context/uiContext";

const MIN_LENGTH = 2;
const TYPING_PAUSE = 400;

const toItem = (manga, status) => ({
  mangaId: manga.mangaId,
  title: manga.title,
  coverUrl: manga.coverUrl,
  type: manga.type,
  genres: manga.genres,
  isNSFW: manga.isNSFW,
  totalChapters: manga.totalChapters,
  status,
});

const Result = ({ manga, saved, onAdd, onEdit }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const add = async (status) => {
    setBusy(true);
    setError("");
    try {
      await onAdd(toItem(manga, status));
    } catch (err) {
      setError(err.response?.data?.message || "That wasn't added. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const meta = [
    manga.type,
    manga.year,
    manga.totalChapters ? `${manga.totalChapters} chapters` : manga.status,
    manga.isNSFW && "18+",
  ].filter(Boolean);

  return (
    <li className="flex gap-4 py-4">
      <div className="w-18 shrink-0">
        <Cover src={manga.coverUrl} title="" isNSFW={manga.isNSFW} size={256} badge={false} />
      </div>
      <div className="flex-1 min-w-0 flex flex-col">
        <h3 className="font-semibold leading-snug line-clamp-2">{manga.title}</h3>
        <p className="mt-0.5 text-sm text-text-muted first-letter:uppercase">{meta.join(" · ")}</p>
        <div className="mt-auto pt-2 flex flex-wrap items-center gap-2">
          {saved ? (
            <>
              <span className="text-sm font-medium text-success">
                ✓ In your library, {STATUS_LABELS[saved.status]?.toLowerCase()}
              </span>
              <button
                onClick={() => onEdit(saved)}
                className="min-h-11 px-3 rounded-lg text-sm font-semibold text-accent hover:bg-bg-elevated"
              >
                Set progress
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => add("Reading")}
                disabled={busy}
                aria-label={`Add ${manga.title} as reading`}
                className="min-h-11 px-4 rounded-lg bg-accent hover:bg-accent-hover text-on-accent text-sm font-semibold disabled:opacity-60"
              >
                Reading
              </button>
              <button
                onClick={() => add("Plan to Read")}
                disabled={busy}
                aria-label={`Add ${manga.title} as plan to read`}
                className="min-h-11 px-4 rounded-lg bg-bg-elevated hover:bg-border text-sm font-semibold disabled:opacity-60"
              >
                Plan to read
              </button>
            </>
          )}
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-error">{error}</p>}
      </div>
    </li>
  );
};

const SearchModal = ({ initialQuery = "", items, onClose, onAdd, onEdit }) => {
  const { adult } = useUi();
  const [query, setQuery] = useState(initialQuery);
  const [attempt, setAttempt] = useState(0);
  // The last finished search: { term, attempt, results } or { term, attempt, error }
  const [done, setDone] = useState(null);

  const term = query.trim();
  const longEnough = term.length >= MIN_LENGTH;

  useEffect(() => {
    if (!longEnough) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/manga/search", {
          params: { title: term },
          signal: controller.signal,
        });
        setDone({ term, attempt, results: data.results || [] });
      } catch (err) {
        if (controller.signal.aborted) return;
        setDone({
          term,
          attempt,
          error: err.response?.data?.message || "Couldn't reach MangaDex. Check your connection.",
        });
      }
    }, TYPING_PAUSE);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, longEnough, attempt]);

  const searching = longEnough && (done?.term !== term || done?.attempt !== attempt);
  const all = (longEnough && done?.results) || [];
  const results = adult === "hide" ? all.filter((m) => !m.isNSFW) : all;
  const hidden = all.length - results.length;

  const renderBody = () => {
    if (!longEnough) {
      return <p className="py-12 text-center text-text-muted">Type a title to search MangaDex.</p>;
    }
    if (!searching && done?.error) {
      return (
        <div className="py-12 text-center">
          <p role="alert" className="text-text-secondary">{done.error}</p>
          <button
            onClick={() => setAttempt((n) => n + 1)}
            className="mt-4 min-h-11 px-5 rounded-lg bg-bg-elevated hover:bg-border font-semibold"
          >
            Try again
          </button>
        </div>
      );
    }
    if (results.length === 0) {
      return (
        <p className="py-12 text-center text-text-muted break-words">
          {searching ? "Searching…" : `Nothing found for “${term}”. Try another spelling.`}
        </p>
      );
    }
    return (
      <ul className={`divide-y divide-border transition-opacity ${searching ? "opacity-50" : ""}`}>
        {results.map((manga) => (
          <Result
            key={manga.mangaId}
            manga={manga}
            saved={items.find((i) => i.mangaId === manga.mangaId)}
            onAdd={onAdd}
            onEdit={onEdit}
          />
        ))}
      </ul>
    );
  };

  return (
    <Dialog title="Add a title" onClose={onClose}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          e.currentTarget.querySelector("input").blur(); // closes the phone keyboard
        }}
        className="relative shrink-0 p-4 md:px-5"
      >
        <SearchIcon className="size-4.5 absolute left-8 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
        <input
          type="text"
          data-autofocus
          enterKeyHint="search"
          aria-label="Search MangaDex"
          placeholder="Search manga, manhwa or manhua"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full h-12 pl-11 pr-4 rounded-lg bg-bg-primary border border-border text-base placeholder-text-muted hover:border-border-hover focus:border-accent focus:outline-none"
        />
      </form>
      <div className="flex-1 md:h-[60dvh] md:flex-none min-h-0 overflow-y-auto px-4 md:px-5 pb-6">
        {renderBody()}
        {hidden > 0 && !searching && (
          <p className="pt-4 text-sm text-text-muted">
            {hidden} 18+ {hidden === 1 ? "result is" : "results are"} hidden by your profile setting.
          </p>
        )}
      </div>
    </Dialog>
  );
};

export default SearchModal;
