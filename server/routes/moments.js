// ============================================================
// Moment Routes (Protected)
// ============================================================

const express = require("express");
const router = express.Router();
const momentController = require("../controllers/momentController");
const auth = require("../middleware/auth");

router.use(auth);

// GET    /api/moments      → All saved moments, newest first
router.get("/", momentController.getMoments);

// POST   /api/moments      → Save a moment for a title on the user's list
router.post("/", momentController.addMoment);

// PUT    /api/moments/:id  → Edit chapter, page, note or tags
router.put("/:id", momentController.updateMoment);

// DELETE /api/moments/:id  → Delete a moment
router.delete("/:id", momentController.deleteMoment);

module.exports = router;
