// ============================================================
// ListItem Model
// ============================================================
// This is the heart of the app — each document represents one
// manga/manhwa that a user is tracking on their list.
//
// Key design decisions:
// - mangaId stores the MangaDex ID so we can link back to their API
// - coverUrl is cached here so we don't need to re-fetch it every time
// - totalChapters can be null because many series are ongoing
// - userRating is optional (1-10 scale, like MAL)
// - A compound index on (userId + mangaId) prevents duplicates
// ============================================================

const mongoose = require("mongoose");

const listItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    mangaId: {
      type: String,
      required: [true, "MangaDex manga ID is required"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
    },
    coverUrl: {
      type: String,
      default: "",
    },
    // Key of the user's own cover (see CoverImage). Empty = use coverUrl.
    customCover: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      enum: ["Manga", "Manhwa", "Manhua", "Other"],
      default: "Manga",
    },
    genres: {
      type: [String],
      default: [],
    },
    isNSFW: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["Reading", "Completed", "On Hold", "Dropped", "Plan to Read"],
      default: "Plan to Read",
    },
    chaptersRead: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalChapters: {
      type: Number,
      default: null, // null = ongoing / unknown
    },
    userRating: {
      type: Number,
      default: null,
      min: 1,
      max: 10,
    },
    notes: {
      type: String,
      default: "",
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    // Where the user reads this series: a web page or a Kotatsu share link.
    // Only these schemes are allowed because the app turns it into a button.
    readLink: {
      type: String,
      default: "",
      trim: true,
      maxlength: [1000, "That link is too long"],
      match: [/^((https?|kotatsu):\/\/\S+)?$/i, "Links must start with https:// or kotatsu://"],
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // updatedAt is auto-managed
  }
);

// Compound index: one user can only have one entry per manga
listItemSchema.index({ userId: 1, mangaId: 1 }, { unique: true });

module.exports = mongoose.model("ListItem", listItemSchema);
