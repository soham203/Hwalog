// ============================================================
// Home: "Continue reading" shelf + the full library
// ============================================================

import { useState } from "react";
import useMangaList from "../hooks/useMangaList";
import useAdvance from "../hooks/useAdvance";
import { useToast } from "../context/ToastContext";
import { useUi } from "../context/uiContext";
import { SORTS, STATUSES, STATUS_LABELS } from "../lib/library";
import ContinueCard from "../components/ContinueCard";
import MangaCard from "../components/MangaCard";
import SearchModal from "../components/SearchModal";
import EditModal from "../components/EditModal";

const SHELF_SIZE = 6;
const GRID =
  "grid grid-cols-2 min-[480px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-7 md:gap-x-5";

const Skeleton = () => (
  <div role="status" aria-label="Loading your library" className={GRID}>
    {Array.from({ length: 12 }, (_, i) => (
      <div key={i} className="animate-pulse">
        <div className="aspect-[2/3] rounded-lg bg-bg-card" />
        <div className="mt-3 h-4 w-3/4 rounded bg-bg-card" />
      </div>
    ))}
  </div>
);

const Empty = ({ title, body, action, onAction }) => (
  <div className="py-16 text-center max-w-sm mx-auto">
    <h3 className="font-heading text-xl font-semibold break-words">{title}</h3>
    <p className="mt-2 text-text-secondary">{body}</p>
    {action && (
      <button
        onClick={onAction}
        className="mt-6 min-h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold max-w-full break-words"
      >
        {action}
      </button>
    )}
  </div>
);

export default function MyList() {
  const { showToast } = useToast();
  const { query, addQuery, setAddQuery, adult } = useUi();
  const {
    items, loading, error, fetchList, addItem, updateItem, updateCover, deleteItem, incrementChapter,
  } = useMangaList();

  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("recent");
  const [editItem, setEditItem] = useState(null);
  const { advance, isBusy } = useAdvance({ updateItem, incrementChapter });

  // ── What to show ───────────────────────────────────────────
  const visible = adult === "hide" ? items.filter((i) => !i.isNSFW) : items;
  const hiddenCount = items.length - visible.length;
  const search = query.trim().toLowerCase();

  const reading = visible.filter((i) => i.status === "Reading");
  const countFor = (status) =>
    status === "All" ? visible.length : visible.filter((i) => i.status === status).length;

  const shown = visible.filter(
    (i) =>
      (filter === "All" || i.status === filter) &&
      (!search || i.title.toLowerCase().includes(search))
  );
  if (SORTS[sort].compare) shown.sort(SORTS[sort].compare);

  // ── Actions ────────────────────────────────────────────────
  // The dialogs show their own errors, so these only report success.
  const handleUpdateCover = async (id, image) => {
    await updateCover(id, image);
    showToast(image ? "Cover updated" : "Back to the default cover", "success", { key: "cover" });
  };

  const handleUpdate = async (id, updates) => {
    await updateItem(id, updates);
    showToast("Changes saved", "success");
  };

  const handleDelete = async (id) => {
    await deleteItem(id);
    showToast("Removed from your library", "info");
  };

  // ── Library body ───────────────────────────────────────────
  const renderLibrary = () => {
    if (loading) return <Skeleton />;
    if (error) {
      return (
        <Empty title="Your library didn't load" body={error} action="Try again" onAction={fetchList} />
      );
    }
    if (items.length === 0 && !search) {
      return (
        <Empty
          title="Your library is empty"
          body="Find a manga, manhwa or manhua you're reading and add it here."
          action="Add your first title"
          onAction={() => setAddQuery("")}
        />
      );
    }
    if (shown.length === 0 && !search) {
      return filter === "All" ? (
        <Empty title="Everything here is hidden" body="All your titles are 18+. Change this in your profile." />
      ) : (
        <Empty
          title={`Nothing in ${STATUS_LABELS[filter]}`}
          body="Titles appear here when you give them this status."
        />
      );
    }
    return (
      <>
        {shown.length > 0 && (
          <ul className={GRID}>
            {shown.map((item) => (
              <MangaCard
                key={item._id}
                item={item}
                busy={isBusy(item._id)}
                showStatus={filter === "All"}
                onAdvance={advance}
                onEdit={setEditItem}
              />
            ))}
          </ul>
        )}
        {search && (
          <Empty
            title={shown.length ? "Looking for something else?" : `No match for “${query.trim()}”`}
            body={
              shown.length === 0 && filter !== "All"
                ? `You're only searching ${STATUS_LABELS[filter]}. Switch to All, or look on MangaDex.`
                : "Search MangaDex to add a new title."
            }
            action={`Find “${query.trim()}” on MangaDex`}
            onAction={() => setAddQuery(query.trim())}
          />
        )}
      </>
    );
  };

  return (
    <>
      <main className="max-w-[1248px] mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-28 md:pb-16">
        {/* ── Continue reading ───────────────────────────── */}
        {!loading && !search && reading.length > 0 && (
          <section aria-labelledby="continue-heading" className="mb-12">
            <h2 id="continue-heading" className="font-heading text-2xl md:text-3xl font-semibold mb-4">
              Continue reading
            </h2>
            <ul className="relative no-scrollbar -mx-4 md:-mx-6 px-4 md:px-6 py-1 scroll-px-4 md:scroll-px-6 flex gap-4 md:gap-6 overflow-x-auto snap-x">
              {reading.slice(0, SHELF_SIZE).map((item) => (
                <ContinueCard
                  key={item._id}
                  item={item}
                  busy={isBusy(item._id)}
                  onAdvance={advance}
                />
              ))}
            </ul>
          </section>
        )}

        {/* ── Library ────────────────────────────────────── */}
        <section aria-labelledby="library-heading">
          <div className="flex items-center justify-between gap-4 mb-3">
            <h1 id="library-heading" className="font-heading text-2xl font-semibold">Library</h1>
            <label className="flex items-center gap-2 text-sm text-text-muted">
              <span className="hidden sm:inline">Sort by</span>
              <select
                aria-label="Sort library"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-11 px-3 rounded-lg bg-bg-card border border-border text-text-primary"
              >
                {Object.entries(SORTS).map(([value, { label }]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="no-scrollbar -mx-4 md:mx-0 px-4 md:px-0 mb-6 flex gap-1 overflow-x-auto border-b border-border">
            {["All", ...STATUSES].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                aria-pressed={filter === status}
                className={`shrink-0 min-h-11 px-3 border-b-2 -outline-offset-2 text-[15px] font-medium transition-colors ${
                  filter === status
                    ? "border-text-primary text-text-primary"
                    : "border-transparent text-text-muted hover:text-text-primary"
                }`}
              >
                {STATUS_LABELS[status] || status}
                <span className="ml-1.5 text-sm text-text-muted tabular-nums">{countFor(status)}</span>
              </button>
            ))}
          </div>

          {renderLibrary()}

          {!loading && hiddenCount > 0 && visible.length > 0 && (
            <p className="mt-10 text-sm text-text-muted">
              {hiddenCount} 18+ {hiddenCount === 1 ? "title is" : "titles are"} hidden. You can change this in your profile.
            </p>
          )}
        </section>
      </main>

      {addQuery !== null && (
        <SearchModal
          initialQuery={addQuery}
          items={items}
          onClose={() => setAddQuery(null)}
          onAdd={addItem}
          onEdit={(item) => {
            setAddQuery(null);
            setEditItem(item);
          }}
        />
      )}

      {editItem && (
        <EditModal
          key={editItem._id}
          item={editItem}
          onClose={() => setEditItem(null)}
          onUpdate={handleUpdate}
          onUpdateCover={handleUpdateCover}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
