// Keeps the reading history in step with changes to a title's chapter count.

const ReadingEvent = require("../models/ReadingEvent");

const SESSION = 30 * 60 * 1000;
const CORRECTION = 24 * 60 * 60 * 1000;

const ago = (ms) => new Date(Date.now() - ms);

// Call after `item` is saved; `from` is its chapter count before the change.
// Never throws: a history problem shouldn't make saving progress fail.
exports.logProgress = async (item, from) => {
  const { userId, mangaId, title, coverUrl, isNSFW, chaptersRead: to } = item;
  const series = { userId, mangaId };
  try {
    if (to > from) {
      // Chapters marked one after another extend the same entry
      const extended = await ReadingEvent.findOneAndUpdate(
        { ...series, to: from, readAt: { $gte: ago(SESSION) } },
        { to, readAt: new Date() }
      );
      if (!extended) {
        await ReadingEvent.create({ ...series, title, coverUrl, isNSFW, from, to });
      }
    } else if (to < from) {
      // Undo, or fixing a typo: take back what was just logged. Older history
      // stays, since lowering the count later may mean starting a reread.
      const recent = { ...series, readAt: { $gte: ago(CORRECTION) } };
      await ReadingEvent.deleteMany({ ...recent, from: { $gte: to } });
      await ReadingEvent.updateMany({ ...recent, to: { $gt: to } }, { to });
    }
  } catch (error) {
    console.error("Reading history error:", error);
  }
};
