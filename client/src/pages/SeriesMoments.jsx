// Every saved moment of one series, in chapter order.

import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useMangaList from "../hooks/useMangaList";
import { useMoments } from "../context/momentsContext";
import { useUi } from "../context/uiContext";
import { coverOf } from "../lib/covers";
import { byChapter, filterMoments, momentCount } from "../lib/moments";
import Cover from "../components/Cover";
import Message from "../components/Message";
import MomentRow from "../components/MomentRow";
import OpenLink from "../components/OpenLink";
import TagFilter from "../components/TagFilter";

const primary =
  "inline-flex items-center min-h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold";
const secondary =
  "inline-flex items-center gap-1 min-h-11 px-4 rounded-lg bg-bg-elevated hover:bg-border font-semibold";

const Content = ({ id }) => {
  const { moments, loading, error, reload, openEditor } = useMoments();
  const { items, loading: listLoading } = useMangaList();
  const { momentQuery, setMomentQuery } = useUi();
  const [tag, setTag] = useState(null);
  const [sort, setSort] = useState("chapter");

  const own = moments.filter((m) => m.mangaId === id);
  const item = items.find((i) => i.mangaId === id);
  const series = own[0] || item;

  const shown = filterMoments(own, momentQuery, tag);
  if (sort === "chapter") shown.sort(byChapter); // otherwise newest first, as loaded

  const renderBody = () => {
    if (error) {
      return (
        <Message title="Your moments didn't load" body={error}>
          <button onClick={reload} className={primary}>Try again</button>
        </Message>
      );
    }
    if (loading || (!series && listLoading)) {
      return (
        <div role="status" aria-label="Loading moments" className="mt-4 space-y-5 animate-pulse">
          {[0, 1, 2].map((i) => <div key={i} className="h-24 rounded-lg bg-bg-card" />)}
        </div>
      );
    }
    if (!series) {
      return (
        <Message title="No moments here" body="Nothing is saved for this series.">
          <Link to="/moments" className={primary}>See all moments</Link>
        </Message>
      );
    }
    return (
      <>
        <header className="mt-2 flex gap-4 md:gap-6">
          <Link to={`/manga/${id}`} aria-label={`${series.title} details`} className="group w-20 md:w-28 shrink-0 self-start rounded-lg">
            <Cover src={coverOf(item ?? series)} title="" isNSFW={series.isNSFW} size={256} badge={false} />
          </Link>
          <div className="min-w-0 flex flex-col">
            <h1 className="font-heading text-2xl md:text-3xl font-semibold leading-tight break-words">{series.title}</h1>
            <p className="mt-1 text-text-muted tabular-nums">{momentCount(own.length)}</p>
            <div className="mt-auto pt-3 flex flex-wrap gap-2">
              {item && (
                <button onClick={() => openEditor({ item, chapter: item.chaptersRead || "" })} className={secondary}>
                  Save a moment
                </button>
              )}
              <OpenLink item={item} className={secondary} />
            </div>
          </div>
        </header>

        {own.length > 1 && (
          <div className="mt-6 flex flex-col-reverse md:flex-row md:items-center justify-between gap-3">
            <div className="min-w-0"><TagFilter moments={own} value={tag} onChange={setTag} /></div>
            <select
              aria-label="Sort moments"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="self-start md:self-auto shrink-0 h-11 px-3 rounded-lg bg-bg-card border border-border"
            >
              <option value="chapter">Chapter order</option>
              <option value="newest">Recently saved</option>
            </select>
          </div>
        )}

        {shown.length > 0 ? (
          <ul className="mt-2 divide-y divide-border">
            {shown.map((moment) => (
              <MomentRow key={moment._id} moment={moment} onEdit={() => openEditor({ moment })} />
            ))}
          </ul>
        ) : own.length > 0 ? (
          <Message title="No moments match" body="Try fewer words, or a different tag.">
            <button
              onClick={() => {
                setMomentQuery("");
                setTag(null);
              }}
              className={primary}
            >
              Show all {own.length}
            </button>
          </Message>
        ) : (
          <p className="py-12 text-center text-text-muted">Nothing saved for this series yet.</p>
        )}
      </>
    );
  };

  return (
    <main className="max-w-3xl mx-auto px-4 md:px-6 pt-3 pb-28 md:pb-16">
      <Link
        to="/moments"
        onClick={() => setMomentQuery("")}
        className="inline-flex items-center min-h-11 -ml-3 px-3 rounded-lg font-semibold text-text-secondary hover:text-text-primary hover:bg-bg-elevated"
      >
        ← All moments
      </Link>
      {renderBody()}
    </main>
  );
};

export default function SeriesMoments() {
  const { id } = useParams();
  return <Content key={id} id={id} />;
}
