// All saved moments. The header search box filters notes, titles and tags here.

import { useState } from "react";
import useMangaList from "../hooks/useMangaList";
import { useMoments } from "../context/momentsContext";
import { useUi } from "../context/uiContext";
import { MOMENT_TAGS } from "../lib/moments";
import MomentRow from "../components/MomentRow";

const primary =
  "min-h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold";

const Message = ({ title, body, children }) => (
  <div className="py-16 text-center max-w-sm mx-auto">
    <h2 className="font-heading text-xl font-bold break-words">{title}</h2>
    <p className="mt-2 mb-6 text-text-secondary">{body}</p>
    {children}
  </div>
);

export default function Moments() {
  const { moments, loading, error, reload, openEditor } = useMoments();
  const { items } = useMangaList();
  const { momentQuery, setMomentQuery, adult } = useUi();
  const [tag, setTag] = useState(null);

  const visible = adult === "hide" ? moments.filter((m) => !m.isNSFW) : moments;
  const words = momentQuery.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = visible.filter((m) => {
    const text = `${m.title} ${m.note} ${m.tags.join(" ")} ${m.chapter}`.toLowerCase();
    return (!tag || m.tags.includes(tag)) && words.every((word) => text.includes(word));
  });
  const usedTags = MOMENT_TAGS.filter((t) => t === tag || visible.some((m) => m.tags.includes(t)));

  const add = () => openEditor({ items });

  const renderBody = () => {
    if (loading) {
      return (
        <div role="status" aria-label="Loading your moments" className="space-y-5 animate-pulse">
          {[0, 1, 2].map((i) => <div key={i} className="h-28 rounded-lg bg-bg-card" />)}
        </div>
      );
    }
    if (error) {
      return (
        <Message title="Your moments didn't load" body={error}>
          <button onClick={reload} className={primary}>Try again</button>
        </Message>
      );
    }
    if (visible.length === 0) {
      return (
        <Message
          title="Keep the chapters worth rereading"
          body="Save a chapter with a note about what happens, then search your notes to find it again."
        >
          {items.length > 0 && <button onClick={add} className={primary}>Save your first moment</button>}
        </Message>
      );
    }
    if (shown.length === 0) {
      return (
        <Message title="No moments match" body="Try fewer words, or a different tag.">
          <button
            onClick={() => {
              setMomentQuery("");
              setTag(null);
            }}
            className={primary}
          >
            Show all moments
          </button>
        </Message>
      );
    }
    return (
      <ul className="divide-y divide-border">
        {shown.map((moment) => (
          <MomentRow
            key={moment._id}
            moment={moment}
            item={items.find((i) => i.mangaId === moment.mangaId)}
            showTitle
            onEdit={() => openEditor({ moment })}
          />
        ))}
      </ul>
    );
  };

  return (
    <main className="max-w-3xl mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-28 md:pb-16">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h1 className="font-heading text-2xl md:text-3xl font-bold">Moments</h1>
        {visible.length > 0 && items.length > 0 && (
          <button onClick={add} className="min-h-11 px-4 rounded-lg bg-bg-elevated hover:bg-border font-semibold">
            Save a moment
          </button>
        )}
      </div>

      {usedTags.length > 0 && (
        <div className="relative no-scrollbar -mx-4 md:mx-0 px-4 md:px-0 py-1 mb-2 flex gap-2 overflow-x-auto">
          {[null, ...usedTags].map((option) => (
            <button
              key={option ?? "all"}
              onClick={() => setTag(option)}
              aria-pressed={tag === option}
              className={`shrink-0 min-h-11 px-4 rounded-lg text-sm font-semibold transition-colors ${
                tag === option
                  ? "bg-text-primary text-bg-primary"
                  : "text-text-muted hover:text-text-primary hover:bg-bg-elevated"
              }`}
            >
              {option ?? "All"}
            </button>
          ))}
        </div>
      )}

      {renderBody()}
    </main>
  );
}
