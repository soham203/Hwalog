// ============================================================
// Cover Controller — the user's own cover images
// ============================================================

const crypto = require("crypto");
const CoverImage = require("../models/CoverImage");
const ListItem = require("../models/ListItem");

// Trust the file's first bytes, not the type the request claims
const detectType = (data) => {
  if (data.length < 12) return null;
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (data.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "image/png";
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") {
    return "image/webp";
  }
  return null;
};

// Changing a cover isn't reading activity, so leave updatedAt (and with it
// the "recently updated" order) alone
const setCustomCover = (req, customCover) =>
  ListItem.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { customCover },
    { new: true, timestamps: false }
  );

const handleError = (res, error, action) => {
  if (error.name === "CastError") return res.status(404).json({ message: "Item not found." });
  console.error(`Cover ${action} error:`, error);
  res.status(500).json({ message: `Failed to ${action} cover.` });
};

exports.uploadCover = async (req, res) => {
  try {
    const contentType = Buffer.isBuffer(req.body) && detectType(req.body);
    if (!contentType) {
      return res.status(400).json({ message: "Use a JPG, PNG or WebP image." });
    }
    if (!(await ListItem.exists({ _id: req.params.id, userId: req.user.id }))) {
      return res.status(404).json({ message: "Item not found." });
    }

    const key = crypto.randomBytes(24).toString("hex");
    await CoverImage.create({ key, itemId: req.params.id, contentType, data: req.body });
    const item = await setCustomCover(req, key);
    await CoverImage.deleteMany({ itemId: req.params.id, key: { $ne: key } });
    res.json(item);
  } catch (error) {
    handleError(res, error, "save");
  }
};

exports.removeCover = async (req, res) => {
  try {
    const item = await setCustomCover(req, "");
    if (!item) return res.status(404).json({ message: "Item not found." });
    await CoverImage.deleteMany({ itemId: item._id });
    res.json(item);
  } catch (error) {
    handleError(res, error, "remove");
  }
};

// Public: see the note about `key` in the model
exports.getCover = async (req, res) => {
  try {
    const image = await CoverImage.findOne({ key: String(req.params.key) });
    if (!image) return res.status(404).json({ message: "Cover not found." });
    res.set("Content-Type", image.contentType);
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Cache-Control", "private, max-age=31536000, immutable");
    res.send(image.data);
  } catch (error) {
    handleError(res, error, "load");
  }
};
