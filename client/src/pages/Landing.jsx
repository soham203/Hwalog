// What visitors see at "/" before logging in. It's built from working pieces of
// the app with made-up series, so people can try it instead of reading about it.

import { useState } from "react";
import { Link } from "react-router-dom";
import Cover from "../components/Cover";
import MonthBars from "../components/MonthBars";
import ProgressBar from "../components/ProgressBar";
import { SearchIcon } from "../components/icons";
import { MONTHS, chapterCount } from "../lib/history";
import { filterMoments } from "../lib/moments";
import swordCover from "../assets/landing/sword.svg";
import teaCover from "../assets/landing/tea.svg";
import towerCover from "../assets/landing/tower.svg";

const SERIES = [
  { id: "tower", title: "Floor Ninety-Nine", cover: towerCover, read: 112, total: 200 },
  { id: "sword", title: "Rain on a Paper Sword", cover: swordCover, read: 47, total: 64 },
  { id: "tea", title: "Tea for the Demon Upstairs", cover: teaCover, read: 8, total: 90 },
];

const MOMENTS = [
  { series: 0, chapter: 45, note: "He finally admits he was on the rooftop that night.", tags: ["Plot twist"] },
  { series: 0, chapter: 88, note: "The whole floor was asleep. He fights the boss in total silence.", tags: ["Fight", "Art"] },
  { series: 1, chapter: 31, note: "Duel in the rain, not one line of dialogue.", tags: ["Fight"] },
  { series: 1, chapter: 46, note: "She gives the sword back and leaves in the rain.", tags: ["Emotional"] },
  { series: 2, chapter: 3, note: "The demon tries to return the kettle and gets invited in.", tags: ["Funny"] },
  { series: 2, chapter: 7, note: "First time he laughs. Look at the last panel.", tags: ["Romance", "Art"] },
].map((m) => ({ ...m, title: SERIES[m.series].title }));

const SEARCHES = ["rain", "rooftop", "kettle", "fight"];

const YEAR = [34, 61, 18, 47, 92, 75, 128, 140, 52, 66, 83, 109];

const EXTRAS = [
  ["Opens where you read", "Give each series a link, and its Open button takes you straight there."],
  ["Covers you choose", "Every title comes with a cover. Upload your own if you like another one better."],
  ["18+ titles, your way", "Show them, blur the covers, or leave them out of your library."],
  ["Yours to keep", "Download your library, moments and history as one file whenever you want."],
];

const heading = "font-heading font-semibold text-balance text-4xl md:text-5xl leading-[1.08]";
const wrap = "max-w-[1248px] mx-auto px-4 md:px-6";
const cta =
  "inline-flex items-center min-h-12 px-6 rounded-lg bg-accent hover:bg-accent-hover text-on-accent text-lg font-semibold transition-colors";

const Hero = () => {
  const [read, setRead] = useState(SERIES.map((s) => s.read));
  const [active, setActive] = useState(0);

  const advance = (index) => {
    setRead(read.map((n, i) => (i === index ? n + 1 : n)));
    setActive(index);
  };

  return (
    <section className={`${wrap} pt-8 pb-20 md:pt-16 md:pb-28 grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-16 items-center`}>
      <div>
        <h1
          aria-live="polite"
          className="font-heading font-semibold tracking-tight text-[clamp(3rem,7.2vw,5.75rem)] leading-[0.98]"
        >
          You’re on
          <br />
          chapter{" "}
          <span key={`${active}-${read[active]}`} className="inline-block animate-slide-up">
            {read[active]}.
          </span>
        </h1>
        <p className="mt-6 max-w-md text-lg md:text-xl leading-relaxed text-text-secondary">
          HwaLog remembers where you stopped in every manhwa, manga and manhua, and helps you find the
          chapters worth rereading.
        </p>
        <Link to="/register" className={`${cta} mt-8`}>Create your account</Link>
      </div>

      <div>
        <ul className="grid grid-cols-3 gap-3 sm:gap-5">
          {SERIES.map((series, i) => {
            const done = read[i] >= series.total;
            return (
              <li key={series.id} className="flex flex-col min-w-0">
                <Cover src={series.cover} title={series.title} />
                <h2 className="mt-3 min-h-[2lh] text-sm sm:text-[15px] font-semibold leading-snug line-clamp-2">
                  {series.title}
                </h2>
                <p className="mt-1 mb-2 text-[13px] sm:text-sm text-text-secondary tabular-nums">
                  Ch. {read[i]} of {series.total}
                </p>
                <ProgressBar value={read[i]} total={series.total} />
                <button
                  onClick={() => advance(i)}
                  disabled={done}
                  className="mt-3 min-h-12 px-1.5 rounded-lg bg-bg-elevated text-accent text-sm font-semibold leading-tight tabular-nums transition-colors enabled:hover:bg-accent enabled:hover:text-on-accent disabled:text-text-muted"
                >
                  {done ? "All read" : `Mark ch. ${read[i] + 1} read`}
                  <span className="sr-only">, {series.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-text-muted">Try it. One press after each chapter is all it takes.</p>
      </div>
    </section>
  );
};

const MomentsDemo = () => {
  const [query, setQuery] = useState(SEARCHES[0]);
  const found = filterMoments(MOMENTS, query, null);

  return (
    <section className="bg-bg-card border-y border-border">
      <div className={`${wrap} py-20 md:py-28`}>
        <div className="max-w-3xl mx-auto">
          <h2 className={heading}>Find that one chapter again</h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-text-secondary">
            When a chapter gets you, save it with a line about what happened. Months later, search for the
            bit you remember.
          </p>

          <div className="relative mt-10">
            <SearchIcon className="size-5 absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input
              type="text"
              enterKeyHint="search"
              aria-label="Search the example moments"
              placeholder="Search the example moments"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-14 pl-12 pr-4 rounded-lg bg-bg-primary border border-border text-lg placeholder-text-muted hover:border-border-hover focus:border-accent focus:outline-none"
            />
          </div>
          <div role="group" aria-label="Example searches" className="mt-3 flex flex-wrap gap-2">
            {SEARCHES.map((word) => (
              <button
                key={word}
                aria-pressed={query === word}
                onClick={() => setQuery(word)}
                className={`min-h-11 px-4 rounded-lg text-sm font-semibold transition-colors ${
                  query === word
                    ? "bg-text-primary text-bg-primary"
                    : "bg-bg-elevated text-text-secondary hover:text-text-primary hover:bg-border"
                }`}
              >
                {word}
              </button>
            ))}
          </div>

          {/* Tall enough for two results, so the page doesn't jump between searches */}
          <div aria-live="polite" className="mt-6 min-h-72 sm:min-h-60">
            {found.length === 0 ? (
              <p className="py-6 text-text-secondary">No example matches that. Try one of the words above.</p>
            ) : (
              <ul className="divide-y divide-border">
                {found.map((moment) => (
                  <li key={moment.note} className="flex gap-4 py-4">
                    <div className="w-14 shrink-0">
                      <Cover src={SERIES[moment.series].cover} title="" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-text-muted">
                        {moment.title}, <span className="tabular-nums">ch. {moment.chapter}</span>
                      </p>
                      <p className="mt-1 text-lg leading-snug">{moment.note}</p>
                      <p className="mt-1.5 text-sm text-text-muted">{moment.tags.join(" · ")}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const HistoryDemo = () => {
  const [month, setMonth] = useState(7);
  return (
    <section className={`${wrap} py-20 md:py-28 grid lg:grid-cols-[1fr_1.4fr] gap-10 lg:gap-20 items-end`}>
      <div>
        <h2 className={heading}>See where your year went</h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-text-secondary">
          Every chapter you mark lands on the day you read it. Look back by month, by day, or at the
          series that took over your summer.
        </p>
      </div>
      <div>
        <p aria-live="polite" className="text-text-secondary">
          <span className="block font-heading text-3xl font-semibold text-text-primary">{chapterCount(YEAR[month])}</span>
          in {MONTHS[month].long}, in this example
        </p>
        <MonthBars totals={YEAR} value={month} onChange={setMonth} />
      </div>
    </section>
  );
};

export default function Landing() {
  return (
    <>
      <main>
        <Hero />
        <MomentsDemo />
        <HistoryDemo />

        <section aria-label="More about HwaLog" className={`${wrap} pb-20 md:pb-28`}>
          <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8 border-t border-border pt-10">
            {EXTRAS.map(([term, detail]) => (
              <div key={term}>
                <dt className="font-heading text-xl font-semibold">{term}</dt>
                <dd className="mt-2 leading-relaxed text-text-secondary">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="bg-accent text-on-accent">
          <div className={`${wrap} py-16 md:py-20 flex flex-col md:flex-row md:items-center justify-between gap-8`}>
            <h2 className={heading}>What chapter are you on?</h2>
            <Link
              to="/register"
              className="self-start md:self-auto shrink-0 inline-flex items-center min-h-12 px-6 rounded-lg bg-on-accent hover:bg-black text-text-primary text-lg font-semibold transition-colors focus-visible:outline-on-accent"
            >
              Start your log
            </Link>
          </div>
        </section>
      </main>

      <footer className={`${wrap} py-8 text-sm text-text-muted`}>
        HwaLog keeps track of what you read. It doesn’t host any chapters. Series details and default
        covers come from MangaDex.
      </footer>
    </>
  );
}
