// ============================================================
// Moment Model
// ============================================================
// A chapter worth going back to, and why. Title and cover are copied from
// the list item so a moment still makes sense if the series is removed.
// ============================================================

const mongoose = require("mongoose");

const MOMENT_TAGS = ["Fight", "Funny", "Emotional", "Romance", "Plot twist", "Art"];

const momentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    mangaId: { type: String, required: true },
    title: { type: String, required: true },
    coverUrl: { type: String, default: "" },
    isNSFW: { type: Boolean, default: false },
    // Not an integer: side chapters are numbered like 45.5
    chapter: {
      type: Number,
      required: [true, "Chapter is required"],
      min: [0, "Chapter can't be negative"],
      max: [99999, "That chapter number is too high"],
    },
    page: {
      type: Number,
      default: null,
      min: [1, "Page must be 1 or more"],
      max: [9999, "That page number is too high"],
    },
    note: {
      type: String,
      required: [true, "Write a few words about why you saved it"],
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    tags: {
      type: [{ type: String, enum: MOMENT_TAGS }],
      default: [],
    },
  },
  { timestamps: true }
);

momentSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Moment", momentSchema);
