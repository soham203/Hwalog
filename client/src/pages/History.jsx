// Reading history: a year at a glance, then one month day by day.

import { useState } from "react";
import { Link } from "react-router-dom";
import useHistory from "../hooks/useHistory";
import useMangaList from "../hooks/useMangaList";
import { useToast } from "../context/ToastContext";
import { useUi } from "../context/uiContext";
import { coverOf } from "../lib/covers";
import {
  MONTHS, chapterCount, dayLabel, daysOfMonth, monthTotals, mostRead, seriesCount,
} from "../lib/history";
import Cover from "../components/Cover";
import Message from "../components/Message";
import MonthBars from "../components/MonthBars";

const primary =
  "min-h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold inline-flex items-center";
const yearButton =
  "size-11 rounded-lg text-lg text-text-secondary enabled:hover:bg-bg-elevated enabled:hover:text-text-primary disabled:opacity-30";

const HistoryRow = ({ row, cover, onRemove }) => {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    await onRemove(row);
    setBusy(false);
    setConfirming(false);
  };

  return (
    <li className="flex items-center gap-3 py-2.5">
      <Link to={`/manga/${row.mangaId}`} className="group flex flex-1 min-w-0 items-center gap-3 rounded-lg">
        <span className="w-10 shrink-0">
          <Cover src={cover} title="" isNSFW={row.isNSFW} size={256} badge={false} />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold leading-snug line-clamp-2 group-hover:underline">{row.title}</span>
          <span className="block text-sm text-text-muted tabular-nums">
            {row.count === 1 ? `Ch. ${row.to}` : `Ch. ${row.from} to ${row.to}`}
          </span>
        </span>
      </Link>
      {confirming ? (
        <span className="shrink-0 flex">
          <button
            autoFocus
            disabled={busy}
            onClick={remove}
            className="min-h-11 px-3 rounded-lg text-sm font-semibold text-error hover:bg-bg-elevated disabled:opacity-60"
          >
            Remove
          </button>
          <button
            disabled={busy}
            onClick={() => setConfirming(false)}
            className="min-h-11 px-3 rounded-lg text-sm font-semibold hover:bg-bg-elevated"
          >
            Cancel
          </button>
        </span>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          aria-label={`Remove ${row.title} from this day`}
          title="Remove from history"
          className="shrink-0 size-11 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated"
        >
          ✕
        </button>
      )}
    </li>
  );
};

export default function History() {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [picked, setPicked] = useState(null); // month the user chose, if any
  const { events, firstReadAt, loading, error, reload, remove } = useHistory(year);
  const { items } = useMangaList();
  const { adult } = useUi();
  const { showToast } = useToast();

  const visible = adult === "hide" ? events.filter((e) => !e.isNSFW) : events;
  const totals = monthTotals(visible);
  const total = totals.reduce((a, b) => a + b, 0);
  const latest = totals.findLastIndex((n) => n > 0);
  const month = picked !== null && totals[picked] > 0 ? picked : latest;
  const firstYear = firstReadAt ? new Date(firstReadAt).getFullYear() : thisYear;

  // History keeps a copy of the default cover; prefer the library's current one
  const coverFor = (row) => coverOf(items.find((i) => i.mangaId === row.mangaId) ?? row);

  const goTo = (next) => {
    setYear(next);
    setPicked(null);
  };

  const handleRemove = async (row) => {
    try {
      await remove(row.ids);
      showToast("Removed from history. Your progress is unchanged.", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "That wasn't removed. Try again.", "error");
    }
  };

  const renderBody = () => {
    if (loading) {
      return <div role="status" aria-label="Loading your history" className="h-64 rounded-xl bg-bg-card animate-pulse" />;
    }
    if (error) {
      return (
        <Message title="Your history didn't load" body={error}>
          <button onClick={reload} className={primary}>Try again</button>
        </Message>
      );
    }
    if (total === 0) {
      return firstReadAt ? (
        <Message title={`Nothing to show for ${year}`} body="Chapters you mark read show up here." />
      ) : (
        <Message
          title="Your history starts now"
          body="Mark a chapter read and it shows up here, with the day you read it."
        >
          <Link to="/" className={primary}>Go to your library</Link>
        </Message>
      );
    }

    const titles = seriesCount(visible);
    return (
      <>
        <p className="text-text-secondary">
          <span className="block font-heading text-4xl font-semibold text-text-primary">{chapterCount(total)}</span>
          across {titles} {titles === 1 ? "title" : "titles"} in {year}
        </p>

        <div className="mt-4">
          <MonthBars totals={totals} value={month} onChange={setPicked} />
        </div>

        <section aria-labelledby="month-heading" className="mt-8">
          <h2 id="month-heading" className="font-heading text-xl font-semibold">{MONTHS[month].long}</h2>
          <p className="text-sm text-text-muted">{chapterCount(totals[month])}</p>
          {daysOfMonth(visible, month).map((day) => (
            <section key={day.date.getDate()} className="mt-5">
              <h3 className="flex justify-between gap-4 pb-1 border-b border-border text-sm font-semibold text-text-secondary">
                {dayLabel(day.date)}
                <span className="font-normal text-text-muted tabular-nums">{chapterCount(day.count)}</span>
              </h3>
              <ul className="divide-y divide-border">
                {day.rows.map((row) => (
                  <HistoryRow key={row.mangaId} row={row} cover={coverFor(row)} onRemove={handleRemove} />
                ))}
              </ul>
            </section>
          ))}
        </section>

        <section aria-labelledby="most-read" className="mt-12">
          <h2 id="most-read" className="font-heading text-xl font-semibold mb-3">Most read in {year}</h2>
          <ol className="grid grid-cols-3 gap-4 max-w-md">
            {mostRead(visible, 3).map((row) => (
              <li key={row.mangaId} className="min-w-0">
                <Link to={`/manga/${row.mangaId}`} className="group block rounded-lg">
                  <Cover src={coverFor(row)} title={row.title} isNSFW={row.isNSFW} badge={false} />
                  <p className="mt-2 text-sm font-semibold leading-snug line-clamp-2">{row.title}</p>
                  <p className="mt-0.5 text-[13px] text-text-muted tabular-nums">{chapterCount(row.count)}</p>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </>
    );
  };

  return (
    <main className="max-w-2xl mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-28 md:pb-16">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h1 className="font-heading text-2xl md:text-3xl font-semibold">History</h1>
        {firstYear < thisYear && (
          <div className="flex items-center">
            <button aria-label="Previous year" disabled={year <= firstYear} onClick={() => goTo(year - 1)} className={yearButton}>‹</button>
            <span aria-live="polite" className="w-12 text-center font-semibold tabular-nums">{year}</span>
            <button aria-label="Next year" disabled={year >= thisYear} onClick={() => goTo(year + 1)} className={yearButton}>›</button>
          </div>
        )}
      </div>
      {renderBody()}
    </main>
  );
}
