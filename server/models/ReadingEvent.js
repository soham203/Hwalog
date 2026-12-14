// ============================================================
// ReadingEvent Model
// ============================================================
// One stretch of reading: chapters `from` + 1 up to `to` of a series.
// Title and cover are copied from the list item, like moments, so history
// still makes sense if the series is removed.
// ============================================================

const mongoose = require("mongoose");

const readingEventSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  mangaId: { type: String, required: true },
  title: { type: String, required: true },
  coverUrl: { type: String, default: "" },
  isNSFW: { type: Boolean, default: false },
  from: { type: Number, required: true, min: 0 },
  to: {
    type: Number,
    required: true,
    validate: {
      validator(value) {
        return value > this.from;
      },
      message: "`to` must be after `from`",
    },
  },
  readAt: { type: Date, required: true, default: Date.now },
});

readingEventSchema.index({ userId: 1, readAt: -1 });

module.exports = mongoose.model("ReadingEvent", readingEventSchema);
