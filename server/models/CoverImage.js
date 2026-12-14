// ============================================================
// CoverImage Model
// ============================================================
// A cover the user uploaded for one title. Kept in MongoDB rather than on
// disk so it survives redeploys, and in its own collection so loading the
// list never loads image data.
//
// `key` is a long random value used in the image URL. <img> tags can't send
// our login token, so the unguessable key is what protects the image. Every
// upload gets a new key, which also lets browsers cache images forever.
// ============================================================

const mongoose = require("mongoose");

const coverImageSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: "ListItem", required: true, index: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CoverImage", coverImageSchema);
