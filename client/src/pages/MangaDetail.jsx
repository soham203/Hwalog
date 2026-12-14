// Detail page: what the series is, and where you are in it.

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import useMangaList from "../hooks/useMangaList";
import useAdvance from "../hooks/useAdvance";
import { useToast } from "../context/ToastContext";
import { useMoments } from "../context/momentsContext";
import { coverOf } from "../lib/covers";
import { byChapter } from "../lib/moments";
import { isKotatsuLink, readHref } from "../lib/readLink";
import Cover from "../components/Cover";
import EditModal from "../components/EditModal";
import MomentRow from "../components/MomentRow";
import OpenLink from "../components/OpenLink";
import ProgressBar from "../components/ProgressBar";
import { STATUS_LABELS, canAdvance, isCaughtUp, progressText } from "../lib/library";

const primary =
  "min-h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold tabular-nums disabled:opacity-60";
const secondary =
  "min-h-11 px-5 rounded-lg bg-bg-elevated hover:bg-border font-semibold disabled:opacity-60";

// MangaDex descriptions contain light markdown; show them as plain text
const plain = (text) =>
  text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*|__/g, "")
    .replace(/^\s*-{3,}\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const Description = ({ text }) => {
  const [open, setOpen] = useState(false);
  const long = text.length > 420;
  return (
    <section>
      <h2 className="font-heading text-xl font-semibold mb-2">About</h2>
      <p className={`whitespace-pre-line break-words leading-relaxed text-text-secondary max-w-prose ${long && !open ? "line-clamp-5" : ""}`}>
        {text}
      </p>
      {long && (
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="min-h-11 font-semibold text-accent hover:underline"
        >
          {open ? "Show less" : "Show more"}
        </button>
      )}
    </section>
  );
};

const Tracking = ({ item, loading, error, retry, onAdd, onAdvance, advancing, onEdit }) => {
  const [adding, setAdding] = useState(false);

  if (loading) return <div className="h-28 rounded-xl bg-bg-card animate-pulse" />;
  if (error) {
    return (
      <div className="rounded-xl bg-bg-card p-5">
        <p className="text-text-secondary mb-3">We couldn't check your library.</p>
        <button onClick={retry} className={secondary}>Try again</button>
      </div>
    );
  }

  if (!item) {
    const add = async (status) => {
      setAdding(true);
      await onAdd(status);
      setAdding(false);
    };
    return (
      <div className="rounded-xl bg-bg-card p-5">
        <p className="font-semibold mb-3">Add to your library</p>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => add("Reading")} disabled={adding} className={primary}>Reading</button>
          <button onClick={() => add("Plan to Read")} disabled={adding} className={secondary}>Plan to read</button>
        </div>
      </div>
    );
  }

  const status = STATUS_LABELS[item.status];
  const progress = progressText(item);
  return (
    <div className="rounded-xl bg-bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-3">
        <p className="text-lg font-semibold tabular-nums">{progress}</p>
        <p className="text-text-muted">
          {status}
          {item.userRating ? ` · ★ ${item.userRating}` : ""}
        </p>
      </div>
      {item.totalChapters && <ProgressBar value={item.chaptersRead} total={item.totalChapters} />}
      {item.notes && (
        <p className="mt-4 whitespace-pre-line break-words text-text-secondary">{item.notes}</p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        {canAdvance(item) && (
          <button onClick={() => onAdvance(item)} disabled={advancing} className={primary}>
            {isCaughtUp(item) ? "Mark completed" : `Mark ch. ${item.chaptersRead + 1} read`}
          </button>
        )}
        <OpenLink item={item} className={`${secondary} inline-flex items-center gap-1`} />
        <button onClick={onEdit} className={secondary}>Edit</button>
      </div>
      {isKotatsuLink(item.readLink) && !readHref(item.readLink) && (
        <p className="mt-3 text-sm text-text-muted">Linked to Kotatsu. Open this page on your phone to jump there.</p>
      )}
    </div>
  );
};

// Enough for a glance; the Moments page has the full list
const PREVIEW = 3;

const SeriesMoments = ({ id, item }) => {
  const { moments, openEditor } = useMoments();
  const own = moments.filter((m) => m.mangaId === id).sort(byChapter);
  if (!item && own.length === 0) return null;
  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-heading text-xl font-semibold">Moments</h2>
        {item && (
          <button onClick={() => openEditor({ item, chapter: item.chaptersRead || "" })} className={secondary}>
            Save a moment
          </button>
        )}
      </div>
      {own.length ? (
        <ul className="mt-1 divide-y divide-border">
          {own.slice(0, PREVIEW).map((moment) => (
            <MomentRow key={moment._id} moment={moment} onEdit={() => openEditor({ moment })} />
          ))}
          {own.length > PREVIEW && (
            <li>
              <Link to={`/moments/${id}`} className="inline-flex items-center min-h-12 font-semibold text-accent hover:underline">
                See all {own.length} moments
              </Link>
            </li>
          )}
        </ul>
      ) : (
        <p className="mt-2 text-text-muted">Save a chapter you'll want to find again, with a note about why.</p>
      )}
    </section>
  );
};

const DetailContent = ({ id }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const list = useMangaList();
  const { advance, isBusy } = useAdvance(list);
  const [fetched, setFetched] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/manga/${id}`)
      .then(({ data }) => {
        if (cancelled) return;
        setFetched(data);
        setError("");
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Couldn't load this title.");
      });
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const item = list.items.find((i) => i.mangaId === id);
  // The saved copy is enough to show something while MangaDex loads or is down
  const manga = fetched || item;

  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate("/"));

  const handleAdd = async (status) => {
    try {
      await list.addItem({
        mangaId: manga.mangaId,
        title: manga.title,
        coverUrl: manga.coverUrl,
        type: manga.type,
        genres: manga.genres,
        isNSFW: manga.isNSFW,
        totalChapters: manga.totalChapters,
        status,
      });
      showToast(`Added ${manga.title}`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || "That wasn't added. Try again.", "error");
    }
  };

  const back = (
    <button onClick={goBack} className="min-h-11 -ml-3 px-3 rounded-lg font-semibold text-text-secondary hover:text-text-primary hover:bg-bg-elevated">
      ← Back
    </button>
  );
  const shell = "max-w-5xl mx-auto px-4 md:px-6 pt-3 pb-28 md:pb-16";

  if (!manga) {
    return (
      <main className={shell}>
        {back}
        {error ? (
          <div className="py-16 text-center">
            <h1 className="font-heading text-xl font-semibold">This title didn't load</h1>
            <p className="mt-2 mb-6 text-text-secondary">{error}</p>
            <button onClick={() => setAttempt((n) => n + 1)} className={primary}>Try again</button>
          </div>
        ) : (
          <div role="status" aria-label="Loading title" className="mt-4 flex gap-6 animate-pulse">
            <div className="w-32 md:w-64 shrink-0 aspect-[2/3] rounded-lg bg-bg-card" />
            <div className="flex-1 space-y-4">
              <div className="h-9 w-2/3 rounded bg-bg-card" />
              <div className="h-5 w-1/3 rounded bg-bg-card" />
            </div>
          </div>
        )}
      </main>
    );
  }

  const people = [...new Set([...(manga.authors || []), ...(manga.artists || [])])];
  const facts = [
    manga.type,
    fetched?.year,
    fetched?.status && fetched.status[0].toUpperCase() + fetched.status.slice(1),
    fetched?.totalChapters && `${fetched.totalChapters} chapters`,
    manga.isNSFW && "18+",
  ].filter(Boolean);
  const tags = fetched?.tags?.length ? fetched.tags : manga.genres || [];

  return (
    <main className={shell}>
      {back}
      <div className="mt-2 grid grid-cols-[7.5rem_1fr] md:grid-cols-[16rem_1fr] gap-x-5 md:gap-x-10 gap-y-6">
        <div className="md:row-span-2">
          <Cover src={item?.customCover ? coverOf(item) : manga.coverUrl} title={manga.title} isNSFW={manga.isNSFW} badge={false} />
        </div>

        <header className="min-w-0 self-end md:self-start">
          <h1 className="font-heading text-2xl md:text-4xl font-semibold leading-tight break-words">{manga.title}</h1>
          {fetched?.originalTitle && fetched.originalTitle !== manga.title && (
            <p className="mt-1 text-text-muted break-words">{fetched.originalTitle}</p>
          )}
          <p className="mt-3 text-text-secondary">{facts.join(" · ")}</p>
          {people.length > 0 && <p className="mt-1 text-sm text-text-muted">By {people.join(", ")}</p>}
        </header>

        <div className="col-span-2 md:col-span-1 min-w-0 space-y-8">
          <Tracking
            item={item}
            loading={list.loading}
            error={list.error}
            retry={list.fetchList}
            onAdd={handleAdd}
            onAdvance={advance}
            advancing={item ? isBusy(item._id) : false}
            onEdit={() => setEditing(true)}
          />

          {error && (
            <p className="text-text-secondary">
              MangaDex details didn't load.{" "}
              <button onClick={() => setAttempt((n) => n + 1)} className="font-semibold text-accent underline">Try again</button>
            </p>
          )}

          <SeriesMoments id={id} item={item} />

          {fetched?.description && <Description text={plain(fetched.description)} />}

          {tags.length > 0 && (
            <section>
              <h2 className="font-heading text-xl font-semibold mb-2">Tags</h2>
              <p className="text-text-secondary leading-relaxed max-w-prose">{tags.join(", ")}</p>
            </section>
          )}

          <a
            href={`https://mangadex.org/title/${id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-11 font-semibold text-accent hover:underline"
          >
            Open on MangaDex ↗
          </a>
        </div>
      </div>

      {editing && item && (
        <EditModal
          item={item}
          onClose={() => setEditing(false)}
          onUpdate={async (itemId, updates) => {
            await list.updateItem(itemId, updates);
            showToast("Changes saved", "success");
          }}
          onUpdateCover={async (itemId, image) => {
            await list.updateCover(itemId, image);
            showToast(image ? "Cover updated" : "Back to the default cover", "success", { key: "cover" });
          }}
          onDelete={async (itemId) => {
            await list.deleteItem(itemId);
            showToast("Removed from your library", "info");
          }}
        />
      )}
    </main>
  );
};

// Keyed so moving between titles starts fresh
export default function MangaDetail() {
  const { id } = useParams();
  return <DetailContent key={id} id={id} />;
}
