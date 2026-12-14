// ============================================================
// MangaCache Model
// ============================================================
// Caches MangaDex API responses in MongoDB for 24 hours.
// This prevents hitting MangaDex rate limits and speeds up
// repeated requests for the same manga.
//
// The TTL index on 'cachedAt' auto-deletes documents after 24h.
// ============================================================

const mongoose = require("mongoose");

const mangaCacheSchema = new mongoose.Schema({
  // The cache key: either "search:<query>" or "manga:<id>"
  cacheKey: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  // The cached response data (stored as a flexible object)
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  // When this was cached — MongoDB TTL index will auto-delete after 24h
  cachedAt: {
    type: Date,
    default: Date.now,
    expires: 86400, // 24 hours in seconds
  },
});

module.exports = mongoose.model("MangaCache", mangaCacheSchema);
