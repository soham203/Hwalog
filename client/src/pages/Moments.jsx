// Moments overview: one tile per series. Searching or picking a tag looks
// across every series and shows the matches grouped under their titles.

import { useState } from "react";
import { Link } from "react-router-dom";
import useMangaList from "../hooks/useMangaList";
import { useMoments } from "../context/momentsContext";
import { useUi } from "../context/uiContext";
import { coverOf } from "../lib/covers";
import { filterMoments, groupBySeries, momentCount } from "../lib/moments";
import Cover from "../components/Cover";
import Message from "../components/Message";
import MomentRow from "../components/MomentRow";
import TagFilter from "../components/TagFilter";

const primary =
  "min-h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold";
const GRID =
  "grid grid-cols-2 min-[480px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-7 md:gap-x-5";

export default function Moments() {
  const { moments, loading, error, reload, openEditor } = useMoments();
  const { items } = useMangaList();
  const { momentQuery, setMomentQuery, adult } = useUi();
  const [tag, setTag] = useState(null);

  const visible = adult === "hide" ? moments.filter((m) => !m.isNSFW) : moments;
  const filtering = Boolean(momentQuery.trim() || tag);
  const matches = filterMoments(visible, momentQuery, tag);
  const groups = groupBySeries(matches);

  // Moments keep a copy of the default cover; prefer the library's current one
  const coverFor = (group) => coverOf(items.find((i) => i.mangaId === group.mangaId) ?? group);

  const add = () => openEditor({ items });

  const renderBody = () => {
    if (loading) {
      return (
        <div role="status" aria-label="Loading your moments" className={`${GRID} animate-pulse`}>
          {[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[2/3] rounded-lg bg-bg-card" />)}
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
    if (groups.length === 0) {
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
    if (filtering) {
      return (
        <div className="max-w-3xl space-y-8">
          {groups.map((group) => (
            <section key={group.mangaId} aria-label={group.title}>
              <Link
                to={`/moments/${group.mangaId}`}
                onClick={() => setMomentQuery("")}
                className="group flex items-center gap-3 rounded-lg"
              >
                <span className="w-10 shrink-0">
                  <Cover src={coverFor(group)} title="" isNSFW={group.isNSFW} size={256} badge={false} />
                </span>
                <span className="font-heading text-lg font-semibold leading-snug group-hover:underline">{group.title}</span>
              </Link>
              <ul className="divide-y divide-border">
                {group.moments.map((moment) => (
                  <MomentRow key={moment._id} moment={moment} onEdit={() => openEditor({ moment })} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      );
    }
    return (
      <ul className={GRID}>
        {groups.map((group) => (
          <li key={group.mangaId} className="min-w-0">
            <Link to={`/moments/${group.mangaId}`} className="group block rounded-lg">
              <Cover src={coverFor(group)} title={group.title} isNSFW={group.isNSFW} />
              <h2 className="mt-2 text-sm font-semibold leading-snug line-clamp-2">{group.title}</h2>
              <p className="mt-0.5 text-[13px] text-text-muted tabular-nums">{momentCount(group.moments.length)}</p>
            </Link>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <main className="max-w-[1248px] mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-28 md:pb-16">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h1 className="font-heading text-2xl md:text-3xl font-semibold">Moments</h1>
        {visible.length > 0 && items.length > 0 && (
          <button onClick={add} className="min-h-11 px-4 rounded-lg bg-bg-elevated hover:bg-border font-semibold">
            Save a moment
          </button>
        )}
      </div>
      <div className="mb-5">
        <TagFilter moments={visible} value={tag} onChange={setTag} />
      </div>
      {renderBody()}
    </main>
  );
}
