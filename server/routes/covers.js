// GET /api/covers/:key → an uploaded cover image (public, unguessable key)

const express = require("express");
const router = express.Router();
const coverController = require("../controllers/coverController");

router.get("/:key", coverController.getCover);

module.exports = router;
