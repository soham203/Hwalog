// ============================================================
// History Controller — what was read, and when
// ============================================================
// Entries are written by lib/readingLog.js as progress changes.
// ============================================================

const ReadingEvent = require("../models/ReadingEvent");

// The app sends the period as exact times because only it knows the user's
// time zone, and so where a day or year starts.
exports.getHistory = async (req, res) => {
  try {
    const from = new Date(String(req.query.from));
    const to = new Date(String(req.query.to));
    if (isNaN(from) || isNaN(to)) {
      return res.status(400).json({ message: "That period isn't valid." });
    }
    const [events, first] = await Promise.all([
      ReadingEvent.find({ userId: req.user.id, readAt: { $gte: from, $lt: to } })
        .sort({ readAt: -1 })
        .select("-userId -__v"),
      ReadingEvent.findOne({ userId: req.user.id }).sort({ readAt: 1 }).select("readAt"),
    ]);
    res.json({ events, firstReadAt: first?.readAt ?? null });
  } catch (error) {
    console.error("Get history error:", error);
    res.status(500).json({ message: "Failed to load your history." });
  }
};

exports.deleteHistory = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || !ids.every((id) => /^[0-9a-f]{24}$/.test(id))) {
      return res.status(400).json({ message: "That request isn't valid." });
    }
    await ReadingEvent.deleteMany({ _id: { $in: ids }, userId: req.user.id });
    res.json({ message: "Removed from history." });
  } catch (error) {
    console.error("Delete history error:", error);
    res.status(500).json({ message: "Failed to remove that from your history." });
  }
};
