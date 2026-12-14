// ============================================================
// Profile Routes
// ============================================================

const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profileController");
const auth = require("../middleware/auth");

// GET    /api/profile/avatar/:key → a profile picture (public, unguessable key)
router.get("/avatar/:key", profileController.getAvatar);

// Everything below requires authentication
router.use(auth);

// PATCH  /api/profile        → Change the username
router.patch("/", profileController.updateProfile);

// PUT    /api/profile/avatar → Upload a profile picture (the body is the image)
router.put(
  "/avatar",
  express.raw({ type: "image/*", limit: "1mb" }),
  profileController.uploadAvatar
);

// DELETE /api/profile/avatar → Go back to the initial
router.delete("/avatar", profileController.removeAvatar);

// Uploads over the limit fail before reaching the controller
router.use((err, req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "That image is too large." });
  }
  next(err);
});

module.exports = router;
