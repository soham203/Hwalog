// ============================================================
// Manga Routes — MangaDex Proxy
// ============================================================
// These routes proxy requests to the MangaDex API.
// Searching requires being logged in, so strangers can't use up our MangaDex
// allowance. Covers are public because <img> tags can't send a login token.
// We route through our server to avoid CORS and to enable caching.
// ============================================================

const express = require("express");
const router = express.Router();
const mangaController = require("../controllers/mangaController");
const auth = require("../middleware/auth");

// GET /api/manga/search?title=...  → Search MangaDex for manga
router.get("/search", auth, mangaController.searchManga);

// GET /api/manga/cover/:mangaId/:fileName?size=256|512 → Cover image
router.get("/cover/:mangaId/:fileName", mangaController.getCover);

// GET /api/manga/:id               → Get single manga details from MangaDex
router.get("/:id", auth, mangaController.getManga);

module.exports = router;
