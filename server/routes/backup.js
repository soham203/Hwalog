// ============================================================
// Backup Routes (Protected)
// ============================================================
// Mounted before the app-wide JSON parser, whose 100 KB limit is too small
// for a whole library.
// ============================================================

const express = require("express");
const router = express.Router();
const backupController = require("../controllers/backupController");
const auth = require("../middleware/auth");

router.use(auth);

// GET  /api/backup → everything the user saved
router.get("/", backupController.getBackup);

// POST /api/backup → add whatever is missing from a backup
router.post("/", express.json({ limit: "10mb" }), backupController.restoreBackup);

router.use((err, req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "That backup is too large to restore." });
  }
  next(err);
});

module.exports = router;
