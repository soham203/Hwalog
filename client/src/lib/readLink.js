// "Where you read it" links: a normal web page, or a series shared from
// Kotatsu (an Android reader), which only opens on an Android device.

const isAndroid = /Android/i.test(navigator.userAgent);

const parse = (link) => {
  try {
    return new URL(link);
  } catch {
    return null;
  }
};

// Shared text often looks like "Title https://…", so keep just the link
export const extractLink = (text) =>
  text.match(/(?:https?|kotatsu):\/\/\S+/i)?.[0] ?? text.trim();

export const isReadLink = (link) => /^(https?|kotatsu):\/\/\S+$/i.test(link) && Boolean(parse(link));

export const isKotatsuLink = (link) => {
  const url = parse(link);
  return url?.protocol === "kotatsu:" || url?.hostname === "kotatsu.app";
};

// What to put in href, or null when this device can't open it
export const readHref = (link) => {
  if (!link || !isReadLink(link)) return null;
  if (!isKotatsuLink(link)) return link;
  if (!isAndroid) return null;
  // The app's own scheme opens it directly instead of going through the browser
  return link.replace(/^https?:\/\/kotatsu\.app\//i, "kotatsu://kotatsu.app/");
};
