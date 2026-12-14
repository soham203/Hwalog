// ============================================================
// Manga Routes — MangaDex Proxy
// ============================================================
// These routes proxy requests to the MangaDex API.
// They're public (no auth needed) — anyone can search for manga.
// We route through our server to avoid CORS and to enable caching.
// ============================================================

const express = require("express");
const router = express.Router();
const mangaController = require("../controllers/mangaController");

// GET /api/manga/search?title=...  → Search MangaDex for manga
router.get("/search", mangaController.searchManga);

// GET /api/manga/cover/:mangaId/:fileName?size=256|512 → Cover image
router.get("/cover/:mangaId/:fileName", mangaController.getCover);

// GET /api/manga/:id               → Get single manga details from MangaDex
router.get("/:id", mangaController.getManga);

module.exports = router;
