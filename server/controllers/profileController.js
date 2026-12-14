// ============================================================
// Profile Controller — the user's own name and picture
// ============================================================

const crypto = require("crypto");
const AvatarImage = require("../models/AvatarImage");
const User = require("../models/User");
const detectImageType = require("../lib/imageType");

const handleError = (res, error, action) => {
  console.error(`Profile ${action} error:`, error);
  res.status(500).json({ message: `Failed to ${action}.` });
};

exports.updateProfile = async (req, res) => {
  try {
    const { username } = req.body;
    if (typeof username !== "string") {
      return res.status(400).json({ message: "Username is required" });
    }
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { username: username.trim() },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ message: "Account not found." });
    res.json(user.toPublic());
  } catch (error) {
    // The unique index decides, so two people can't claim a name at once
    if (error.code === 11000) {
      return res.status(409).json({ message: "That username is taken. Try another one." });
    }
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    handleError(res, error, "update username");
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    const contentType = detectImageType(req.body);
    if (!contentType) {
      return res.status(400).json({ message: "Use a JPG, PNG or WebP image." });
    }
    if (!(await User.exists({ _id: req.user.id }))) {
      return res.status(404).json({ message: "Account not found." });
    }

    const key = crypto.randomBytes(24).toString("hex");
    await AvatarImage.create({ key, userId: req.user.id, contentType, data: req.body });
    const user = await User.findByIdAndUpdate(req.user.id, { avatar: key }, { new: true });
    await AvatarImage.deleteMany({ userId: req.user.id, key: { $ne: key } });
    res.json(user.toPublic());
  } catch (error) {
    handleError(res, error, "save picture");
  }
};

exports.removeAvatar = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, { avatar: "" }, { new: true });
    if (!user) return res.status(404).json({ message: "Account not found." });
    await AvatarImage.deleteMany({ userId: user._id });
    res.json(user.toPublic());
  } catch (error) {
    handleError(res, error, "remove picture");
  }
};

// Public: see the note about `key` in the model
exports.getAvatar = async (req, res) => {
  try {
    const image = await AvatarImage.findOne({ key: String(req.params.key) });
    if (!image) return res.status(404).json({ message: "Picture not found." });
    res.set("Content-Type", image.contentType);
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Cache-Control", "private, max-age=31536000, immutable");
    res.send(image.data);
  } catch (error) {
    handleError(res, error, "load picture");
  }
};
