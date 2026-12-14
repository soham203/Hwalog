// ============================================================
// Backup Controller — everything the user saved, in one file
// ============================================================
// Restoring only adds what's missing. It never changes or removes anything
// already in the account, so restoring twice, or an old file, is harmless.
//
// Uploaded covers travel separately: the app downloads them into the file and
// uploads them again after a restore, through the normal cover routes.
// ============================================================

const ListItem = require("../models/ListItem");
const Moment = require("../models/Moment");
const ReadingEvent = require("../models/ReadingEvent");

const VERSION = 1;
const MAX_ENTRIES = 20000;

const LIBRARY_FIELDS = [
  "mangaId", "title", "coverUrl", "type", "genres", "isNSFW", "status", "chaptersRead",
  "totalChapters", "userRating", "notes", "readLink", "addedAt", "createdAt", "updatedAt",
];
const MOMENT_FIELDS = [
  "mangaId", "title", "coverUrl", "isNSFW", "chapter", "page", "note", "tags", "createdAt", "updatedAt",
];
const HISTORY_FIELDS = ["mangaId", "title", "coverUrl", "isNSFW", "from", "to", "readAt"];

const pick = (source, fields) =>
  Object.fromEntries(fields.filter((f) => source?.[f] !== undefined).map((f) => [f, source[f]]));

const libraryKey = (i) => i.mangaId;
const momentKey = (m) => JSON.stringify([m.mangaId, m.chapter, m.page ?? null, m.note]);
const historyKey = (e) => JSON.stringify([e.mangaId, e.from, e.to, new Date(e.readAt).getTime()]);

exports.getBackup = async (req, res) => {
  try {
    const mine = { userId: req.user.id };
    const [library, moments, history] = await Promise.all([
      ListItem.find(mine).sort({ updatedAt: -1 }).lean(),
      Moment.find(mine).sort({ createdAt: -1 }).lean(),
      ReadingEvent.find(mine).sort({ readAt: -1 }).lean(),
    ]);
    res.json({
      app: "HwaLog",
      version: VERSION,
      exportedAt: new Date(),
      library: library.map((i) => pick(i, [...LIBRARY_FIELDS, "customCover"])),
      moments: moments.map((m) => pick(m, MOMENT_FIELDS)),
      history: history.map((e) => pick(e, HISTORY_FIELDS)),
    });
  } catch (error) {
    console.error("Backup error:", error);
    res.status(500).json({ message: "Failed to prepare your backup." });
  }
};

// Adds the entries the account doesn't have yet, and counts the unusable ones
const addMissing = async (Model, entries, fields, keyOf, userId) => {
  const seen = new Set((await Model.find({ userId }).lean()).map(keyOf));
  const added = [];
  let invalid = 0;
  for (const entry of entries) {
    const doc = new Model({ ...pick(entry, fields), userId });
    if (doc.validateSync()) {
      invalid += 1;
      continue;
    }
    const key = keyOf(doc);
    if (seen.has(key)) continue;
    seen.add(key);
    added.push(doc);
  }
  // Keep the original dates rather than marking everything as updated now
  if (added.length) await Model.insertMany(added, { timestamps: false });
  return { added, invalid };
};

exports.restoreBackup = async (req, res) => {
  try {
    const { app, version, library, moments, history } = req.body;
    const lists = [library, moments, history];
    if (app !== "HwaLog" || !lists.every(Array.isArray)) {
      return res.status(400).json({ message: "That file isn't a HwaLog backup." });
    }
    if (version !== VERSION) {
      return res.status(400).json({ message: "That backup was made by a different version of HwaLog." });
    }
    if (lists.some((list) => list.length > MAX_ENTRIES)) {
      return res.status(413).json({ message: "That backup is too large to restore." });
    }

    const userId = req.user.id;
    const titles = await addMissing(ListItem, library, LIBRARY_FIELDS, libraryKey, userId);
    const saved = await addMissing(Moment, moments, MOMENT_FIELDS, momentKey, userId);
    const read = await addMissing(ReadingEvent, history, HISTORY_FIELDS, historyKey, userId);

    res.json({
      titles: titles.added.map(({ _id, mangaId }) => ({ _id, mangaId })),
      moments: saved.added.length,
      history: read.added.length,
      invalid: titles.invalid + saved.invalid + read.invalid,
    });
  } catch (error) {
    console.error("Restore error:", error);
    res.status(500).json({ message: "The restore didn't finish. It's safe to try again." });
  }
};
