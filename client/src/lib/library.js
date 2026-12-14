// Shared rules for how a tracked title is described and advanced.

export const STATUSES = ["Reading", "Plan to Read", "On Hold", "Completed", "Dropped"];

export const STATUS_LABELS = {
  Reading: "Reading",
  "Plan to Read": "Plan to read",
  "On Hold": "On hold",
  Completed: "Completed",
  Dropped: "Dropped",
};

export const SORTS = {
  recent: { label: "Recently updated", compare: null }, // the API already returns this order
  title: { label: "Title", compare: (a, b) => a.title.localeCompare(b.title) },
  rating: { label: "Your rating", compare: (a, b) => (b.userRating || 0) - (a.userRating || 0) },
  chapters: { label: "Chapters read", compare: (a, b) => b.chaptersRead - a.chaptersRead },
};

// MangaDex covers can't be embedded directly, so they load through our API,
// which also asks for a resized version (256 or 512 wide).
const API_BASE_URL = import.meta.env.VITE_API_URL || "";
const MANGADEX_COVER = /^https:\/\/uploads\.mangadex\.org\/covers\/([^/]+)\/([^/?]+)$/;

export const coverThumb = (url, size = 512) => {
  const match = url?.match(MANGADEX_COVER);
  return match ? `${API_BASE_URL}/api/manga/cover/${match[1]}/${match[2]}?size=${size}` : url;
};

export const isCaughtUp = (item) =>
  Boolean(item.totalChapters) && item.chaptersRead >= item.totalChapters;

// Completed and dropped titles have no "next chapter" to log.
export const canAdvance = (item) => item.status !== "Completed" && item.status !== "Dropped";

export const progressText = (item) => {
  if (!item.chaptersRead && item.status === "Plan to Read") return "Not started";
  return item.totalChapters
    ? `Ch. ${item.chaptersRead} of ${item.totalChapters}`
    : `Ch. ${item.chaptersRead}`;
};
