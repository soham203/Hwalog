// Turning reading history entries into months, days and totals. Everything
// uses the device's own time zone, so "today" means the reader's today.

export const yearRange = (year) => ({
  from: new Date(year, 0, 1).toISOString(),
  to: new Date(year + 1, 0, 1).toISOString(),
});

export const MONTHS = Array.from({ length: 12 }, (_, month) => {
  const date = new Date(2024, month, 1);
  return {
    long: date.toLocaleDateString("en", { month: "long" }),
    short: date.toLocaleDateString("en", { month: "narrow" }),
  };
});

export const chapterCount = (n) => `${n.toLocaleString()} ${n === 1 ? "chapter" : "chapters"}`;

const sum = (events) => events.reduce((total, e) => total + e.to - e.from, 0);

// Entries of the same series become one row with the range they cover
const bySeries = (events) => {
  const rows = new Map();
  for (const event of events) {
    if (!rows.has(event.mangaId)) rows.set(event.mangaId, []);
    rows.get(event.mangaId).push(event);
  }
  return [...rows.values()].map((group) => ({
    mangaId: group[0].mangaId,
    title: group[0].title,
    coverUrl: group[0].coverUrl,
    isNSFW: group[0].isNSFW,
    ids: group.map((e) => e._id),
    count: sum(group),
    from: Math.min(...group.map((e) => e.from)) + 1,
    to: Math.max(...group.map((e) => e.to)),
  }));
};

export const monthTotals = (events) =>
  MONTHS.map((_, month) => sum(events.filter((e) => new Date(e.readAt).getMonth() === month)));

export const mostRead = (events, limit) =>
  bySeries(events).sort((a, b) => b.count - a.count).slice(0, limit);

export const seriesCount = (events) => new Set(events.map((e) => e.mangaId)).size;

// Newest day first, matching the order the API returns
export const daysOfMonth = (events, month) => {
  const days = new Map();
  for (const event of events) {
    const date = new Date(event.readAt);
    if (date.getMonth() !== month) continue;
    if (!days.has(date.getDate())) days.set(date.getDate(), { date, events: [] });
    days.get(date.getDate()).events.push(event);
  }
  return [...days.values()].map(({ date, events: list }) => ({
    date,
    count: sum(list),
    rows: bySeries(list),
  }));
};

export const dayLabel = (date) => {
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const daysAgo = Math.round((start(new Date()) - start(date)) / 86400000);
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  return date.toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" });
};
