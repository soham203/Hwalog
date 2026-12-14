// ============================================================
// AvatarImage Model
// ============================================================
// A user's profile picture. Works like CoverImage: stored in its own
// collection, and served from a URL with a long random `key` because <img>
// tags can't send our login token.
// ============================================================

const mongoose = require("mongoose");

const avatarImageSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AvatarImage", avatarImageSchema);
