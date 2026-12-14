// ============================================================
// Reading History Routes (Protected)
// ============================================================

const express = require("express");
const router = express.Router();
const historyController = require("../controllers/historyController");
const auth = require("../middleware/auth");

router.use(auth);

// GET    /api/history?from=&to= → entries in a period, newest first
router.get("/", historyController.getHistory);

// DELETE /api/history           → remove entries ({ ids: [...] })
router.delete("/", historyController.deleteHistory);

module.exports = router;
