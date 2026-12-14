// ============================================================
// List Controller
// ============================================================
// Handles CRUD operations for a user's manga tracking list.
// All routes here require authentication (req.user.id is set).
//
//   getList         → fetch all items for the logged-in user
//   addItem         → add a new manga to the list
//   updateItem      → update status, rating, notes, etc.
//   deleteItem      → remove a manga from the list
//   incrementChapter→ quick +1 chapter, used by the "+Ch" button
// ============================================================

const CoverImage = require("../models/CoverImage");
const ListItem = require("../models/ListItem");
const { logProgress } = require("../lib/readingLog");

const EDITABLE = [
  "status",
  "chaptersRead",
  "totalChapters",
  "userRating",
  "notes",
  "readLink",
];

// ── GET ALL LIST ITEMS ──────────────────────────────────────
exports.getList = async (req, res) => {
  try {
    const items = await ListItem.find({ userId: req.user.id }).sort({
      updatedAt: -1, // Most recently updated first
    });
    res.json(items);
  } catch (error) {
    console.error("Get list error:", error);
    res.status(500).json({ message: "Failed to fetch list." });
  }
};

// ── ADD NEW ITEM ────────────────────────────────────────────
exports.addItem = async (req, res) => {
  try {
    const {
      mangaId,
      title,
      coverUrl,
      type,
      genres,
      isNSFW,
      status,
      chaptersRead,
      totalChapters,
      userRating,
      notes,
    } = req.body;

    // Check if this manga is already on the user's list
    const existing = await ListItem.findOne({
      userId: req.user.id,
      mangaId,
    });
    if (existing) {
      return res.status(409).json({ message: "This title is already on your list." });
    }

    const item = await ListItem.create({
      userId: req.user.id,
      mangaId,
      title,
      coverUrl,
      type,
      genres,
      isNSFW,
      status,
      chaptersRead: chaptersRead || 0,
      totalChapters,
      userRating,
      notes,
    });

    res.status(201).json(item);
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    console.error("Add item error:", error);
    res.status(500).json({ message: "Failed to add item." });
  }
};

// ── UPDATE ITEM ─────────────────────────────────────────────
exports.updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    // Only these fields can be changed, so a request can't alter the owner
    const updates = {};
    for (const field of EDITABLE) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const before =
      updates.chaptersRead !== undefined &&
      (await ListItem.findOne({ _id: id, userId: req.user.id }).select("chaptersRead"));

    // findOneAndUpdate ensures the item belongs to this user
    const item = await ListItem.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      updates,
      { new: true, runValidators: true } // Return updated doc + run schema validation
    );

    if (!item) {
      return res.status(404).json({ message: "Item not found." });
    }

    if (before) await logProgress(item, before.chaptersRead);
    res.json(item);
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    console.error("Update item error:", error);
    res.status(500).json({ message: "Failed to update item." });
  }
};

// ── DELETE ITEM ─────────────────────────────────────────────
exports.deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await ListItem.findOneAndDelete({
      _id: id,
      userId: req.user.id,
    });

    if (!item) {
      return res.status(404).json({ message: "Item not found." });
    }

    await CoverImage.deleteMany({ itemId: item._id });
    res.json({ message: "Item removed from list." });
  } catch (error) {
    console.error("Delete item error:", error);
    res.status(500).json({ message: "Failed to delete item." });
  }
};

// ── INCREMENT CHAPTER ───────────────────────────────────────
// Quick action: adds +1 to chaptersRead and auto-saves
exports.incrementChapter = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await ListItem.findOne({ _id: id, userId: req.user.id });

    if (!item) {
      return res.status(404).json({ message: "Item not found." });
    }

    // Don't exceed total chapters if known
    if (item.totalChapters && item.chaptersRead >= item.totalChapters) {
      return res.status(400).json({ message: "Already at max chapters." });
    }

    item.chaptersRead += 1;

    // Auto-complete if reached total chapters
    if (item.totalChapters && item.chaptersRead >= item.totalChapters) {
      item.status = "Completed";
    }

    await item.save();
    await logProgress(item, item.chaptersRead - 1);
    res.json(item);
  } catch (error) {
    console.error("Increment chapter error:", error);
    res.status(500).json({ message: "Failed to increment chapter." });
  }
};
