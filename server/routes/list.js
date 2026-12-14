// ============================================================
// List Routes (Protected)
// ============================================================
// All routes here require a valid JWT — the auth middleware
// runs first and sets req.user.id before any handler executes.
// ============================================================

const express = require("express");
const router = express.Router();
const listController = require("../controllers/listController");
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

module.exports = router;
