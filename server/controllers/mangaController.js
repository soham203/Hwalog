// ============================================================
// Manga Controller — MangaDex API Proxy with MongoDB Caching
// ============================================================
// Proxies requests to MangaDex and caches responses for 24 hours.
// Cache check flow:
//   1. Build a cache key from the request
//   2. Look for it in MongoDB
//   3. If found and not expired → return cached data instantly
//   4. If not found → call MangaDex, save to cache, return data
// ============================================================

const axios = require("axios");
const MangaCache = require("../models/MangaCache");

const MANGADEX_BASE = "https://api.mangadex.org";

// Helper: determine type from original language
const getTypeFromLang = (lang) => {
  switch (lang) {
    case "ko":
      return "Manhwa";
    case "ja":
      return "Manga";
    case "zh":
      return "Manhua";
    default:
      return "Other";
  }
};

// Helper: extract cover filename from MangaDex includes
const getCoverUrl = (manga) => {
  const coverRel = manga.relationships?.find((r) => r.type === "cover_art");
  if (coverRel && coverRel.attributes?.fileName) {
    return `https://uploads.mangadex.org/covers/${manga.id}/${coverRel.attributes.fileName}`;
  }
  return "";
};

// Helper: the title MangaDex files the series under, often romanised
// (e.g. "Na Honjaman Level-Up")
const getMainTitle = (manga) => {
  const titles = manga.attributes?.title || {};
  return titles.en || Object.values(titles)[0] || "Unknown Title";
};

// Helper: English title. When the main title isn't English, the first English
// alternative is the name readers know (e.g. "Solo Leveling").
const getTitle = (manga) =>
  manga.attributes?.title?.en ||
  (manga.attributes?.altTitles || []).find((t) => t.en)?.en ||
  getMainTitle(manga);

// Helper: total chapters, only for finished series where the number is final
const getTotalChapters = (manga) => {
  const last = Number(manga.attributes?.lastChapter);
  return manga.attributes?.status === "completed" && Number.isInteger(last) && last > 0
    ? last
    : null;
};

// Helper: check if content is NSFW
const isNSFW = (contentRating) => {
  return ["erotica", "pornographic"].includes(contentRating);
};

// ── SEARCH MANGA (with caching) ─────────────────────────────
exports.searchManga = async (req, res) => {
  try {
    const { title, limit = 20, offset = 0 } = req.query;

    if (!title) {
      return res.status(400).json({ message: "Search title is required." });
    }

    // Build cache key from search params
    const cacheKey = `search:v2:${title.toLowerCase().trim()}:${limit}:${offset}`;

    // Check cache first
    const cached = await MangaCache.findOne({ cacheKey });
    if (cached) {
      return res.json(cached.data);
    }

    // Cache miss → call MangaDex
    const response = await axios.get(`${MANGADEX_BASE}/manga`, {
      params: {
        title,
        limit: Math.min(parseInt(limit), 50),
        offset: parseInt(offset),
        "contentRating[]": ["safe", "suggestive", "erotica", "pornographic"],
        "includes[]": ["cover_art"],
        order: { relevance: "desc" },
      },
    });

    // Transform MangaDex response into our simpler format
    const results = response.data.data.map((manga) => ({
      mangaId: manga.id,
      title: getTitle(manga),
      totalChapters: getTotalChapters(manga),
      year: manga.attributes?.year,
      coverUrl: getCoverUrl(manga),
      type: getTypeFromLang(manga.attributes?.originalLanguage),
      contentRating: manga.attributes?.contentRating,
      isNSFW: isNSFW(manga.attributes?.contentRating),
      status: manga.attributes?.status,
      genres: (manga.attributes?.tags || [])
        .filter((t) => t.attributes?.group === "genre")
        .map((t) => t.attributes?.name?.en)
        .filter(Boolean),
      description:
        manga.attributes?.description?.en?.substring(0, 200) || "",
    }));

    const responseData = {
      results,
      total: response.data.total,
      limit: response.data.limit,
      offset: response.data.offset,
    };

    // Save to cache (fire-and-forget, don't wait)
    MangaCache.create({ cacheKey, data: responseData }).catch(() => {});

    res.json(responseData);
  } catch (error) {
    console.error("MangaDex search error:", error.message);
    if (error.response?.status === 429) {
      return res
        .status(429)
        .json({ message: "MangaDex rate limit reached. Try again in a moment." });
    }
    res.status(500).json({ message: "Failed to search MangaDex." });
  }
};

// ── GET SINGLE MANGA (with caching) ────────────────────────────
exports.getManga = async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `manga:v2:${id}`;

    // Check cache first
    const cached = await MangaCache.findOne({ cacheKey });
    if (cached) {
      return res.json(cached.data);
    }

    // Cache miss → call MangaDex
    const response = await axios.get(`${MANGADEX_BASE}/manga/${id}`, {
      params: {
        "includes[]": ["cover_art", "author", "artist"],
      },
    });

    const manga = response.data.data;

    const result = {
      mangaId: manga.id,
      title: getTitle(manga),
      originalTitle: getMainTitle(manga),
      totalChapters: getTotalChapters(manga),
      coverUrl: getCoverUrl(manga),
      type: getTypeFromLang(manga.attributes?.originalLanguage),
      contentRating: manga.attributes?.contentRating,
      isNSFW: isNSFW(manga.attributes?.contentRating),
      status: manga.attributes?.status,
      description: manga.attributes?.description?.en || "",
      genres: (manga.attributes?.tags || [])
        .filter((t) => t.attributes?.group === "genre")
        .map((t) => t.attributes?.name?.en)
        .filter(Boolean),
      tags: (manga.attributes?.tags || [])
        .map((t) => t.attributes?.name?.en)
        .filter(Boolean),
      year: manga.attributes?.year,
      authors: manga.relationships
        ?.filter((r) => r.type === "author")
        .map((r) => r.attributes?.name)
        .filter(Boolean),
      artists: manga.relationships
        ?.filter((r) => r.type === "artist")
        .map((r) => r.attributes?.name)
        .filter(Boolean),
      links: manga.attributes?.links || {},
    };

    // Save to cache (fire-and-forget)
    MangaCache.create({ cacheKey, data: result }).catch(() => {});

    res.json(result);
  } catch (error) {
    console.error("MangaDex get manga error:", error.message);
    if (error.response?.status === 404) {
      return res.status(404).json({ message: "Manga not found on MangaDex." });
    }
    res.status(500).json({ message: "Failed to fetch manga from MangaDex." });
  }
};

// ── COVER IMAGE PROXY ───────────────────────────────────────
// MangaDex doesn't let other sites embed its covers directly, so the browser
// asks us and we pass the image through. Only MangaDex cover paths are allowed.
const COVER_ID = /^[0-9a-f-]{36}$/i;
const COVER_FILE = /^[0-9a-z-]+\.(jpe?g|png|gif|webp)$/i;

exports.getCover = async (req, res) => {
  const { mangaId, fileName } = req.params;
  const size = req.query.size === "256" ? "256" : "512";

  if (!COVER_ID.test(mangaId) || !COVER_FILE.test(fileName)) {
    return res.status(400).json({ message: "Invalid cover path." });
  }

  try {
    const image = await axios.get(
      `https://uploads.mangadex.org/covers/${mangaId}/${fileName}.${size}.jpg`,
      { responseType: "arraybuffer", timeout: 15000, maxRedirects: 0 }
    );
    const type = String(image.headers["content-type"] || "");
    if (!type.startsWith("image/")) {
      return res.status(502).json({ message: "Cover unavailable." });
    }
    // Cover files never change under the same name, so browsers can keep them
    res.set("Content-Type", type);
    res.set("Cache-Control", "public, max-age=2592000, immutable");
    res.send(image.data);
  } catch (error) {
    const notFound = error.response?.status === 404;
    if (!notFound) console.error("Cover fetch error:", error.message);
    res.status(notFound ? 404 : 502).json({ message: "Cover unavailable." });
  }
};
