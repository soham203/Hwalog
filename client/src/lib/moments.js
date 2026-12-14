// Keep in step with MOMENT_TAGS in server/models/Moment.js
export const MOMENT_TAGS = ["Fight", "Funny", "Emotional", "Romance", "Plot twist", "Art"];

export const momentPlace = ({ chapter, page }) =>
  page ? `Ch. ${chapter}, page ${page}` : `Ch. ${chapter}`;

export const momentCount = (n) => `${n} ${n === 1 ? "moment" : "moments"}`;

export const byChapter = (a, b) => a.chapter - b.chapter || (a.page || 0) - (b.page || 0);

// Every word has to appear somewhere in the title, note, tags or chapter
export const filterMoments = (moments, query, tag) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return moments.filter((m) => {
    const text = `${m.title} ${m.note} ${m.tags.join(" ")} ${m.chapter}`.toLowerCase();
    return (!tag || m.tags.includes(tag)) && words.every((word) => text.includes(word));
  });
};

// One group per series. The API returns newest first, so the series you saved
// to most recently leads; inside a group moments follow the story.
export const groupBySeries = (moments) => {
  const groups = new Map();
  for (const moment of moments) {
    const group = groups.get(moment.mangaId);
    if (group) group.moments.push(moment);
    else {
      const { mangaId, title, coverUrl, isNSFW } = moment;
      groups.set(mangaId, { mangaId, title, coverUrl, isNSFW, moments: [moment] });
    }
  }
  return [...groups.values()].map((g) => ({ ...g, moments: [...g.moments].sort(byChapter) }));
};
