// ============================================================
// List Routes (Protected)
// ============================================================
// All routes here require a valid JWT — the auth middleware
// runs first and sets req.user.id before any handler executes.
// ============================================================

const express = require("express");
const router = express.Router();
const listController = require("../controllers/listController");
const coverController = require("../controllers/coverController");
const auth = require("../middleware/auth");

// All list routes require authentication
router.use(auth);

// GET    /api/list          → Get all items for the logged-in user
router.get("/", listController.getList);

// POST   /api/list          → Add a new manga/manhwa to the list
router.post("/", listController.addItem);

// PUT    /api/list/:id      → Update a list item (status, rating, etc.)
router.put("/:id", listController.updateItem);

// DELETE /api/list/:id      → Remove a manga from the list
router.delete("/:id", listController.deleteItem);

// PATCH  /api/list/:id/chapter → Increment chapter count by 1
router.patch("/:id/chapter", listController.incrementChapter);

// PUT    /api/list/:id/cover → Upload your own cover (the body is the image)
router.put(
  "/:id/cover",
  express.raw({ type: "image/*", limit: "1mb" }),
  coverController.uploadCover
);

// DELETE /api/list/:id/cover → Go back to the MangaDex cover
router.delete("/:id/cover", coverController.removeCover);

// Uploads over the limit fail before reaching the controller
router.use((err, req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "That image is too large." });
  }
  next(err);
});

module.exports = router;
