// ============================================================
// Search Modal Component
// ============================================================
// Opens when user clicks the "+" floating button.
// Searches MangaDex API and shows results as a grid.
// Clicking a result opens the "Add to List" form.
// ============================================================

import { useState, useEffect } from "react";
import { coverThumb } from "../lib/library";
import api from "../api/axios";

const STATUS_OPTIONS = ["Reading", "Completed", "On Hold", "Dropped", "Plan to Read"];

const SearchModal = ({ isOpen, initialQuery = "", onClose, onAdd }) => {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(Boolean(initialQuery));
  const [searched, setSearched] = useState("");
  const [error, setError] = useState("");

  // Add form state
  const [selectedManga, setSelectedManga] = useState(null);
  const [addForm, setAddForm] = useState({
    status: "Plan to Read",
    chaptersRead: 0,
    userRating: "",
    notes: "",
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState("");

  // Opened from the library search: run that search straight away
  useEffect(() => {
    if (!initialQuery) return;
    let cancelled = false;
    api
      .get("/manga/search", { params: { title: initialQuery } })
      .then(({ data }) => {
        if (cancelled) return;
        setResults(data.results || []);
        setSearched(initialQuery);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Search failed");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialQuery]);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setSelectedManga(null);

    try {
      const { data } = await api.get("/manga/search", {
        params: { title: query },
      });
      setResults(data.results || []);
      setSearched(query);
    } catch (err) {
      setError(err.response?.data?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectManga = (manga) => {
    setSelectedManga(manga);
    setAddForm({
      status: "Plan to Read",
      chaptersRead: 0,
      userRating: "",
      notes: "",
    });
    setAddError("");
  };

  const handleAddToList = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddError("");

    try {
      const itemData = {
        mangaId: selectedManga.mangaId,
        title: selectedManga.title,
        coverUrl: selectedManga.coverUrl,
        type: selectedManga.type,
        genres: selectedManga.genres,
        isNSFW: selectedManga.isNSFW,
        status: addForm.status,
        chaptersRead: parseInt(addForm.chaptersRead) || 0,
        userRating: addForm.userRating ? parseInt(addForm.userRating) : null,
        notes: addForm.notes,
      };

      await onAdd(itemData);
      setSelectedManga(null);
      setQuery("");
      setResults([]);
      onClose();
    } catch (err) {
      setAddError(err.response?.data?.message || "Failed to add");
    } finally {
      setAddLoading(false);
    }
  };

  const handleClose = () => {
    setQuery("");
    setResults([]);
    setSelectedManga(null);
    setError("");
    setAddError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-3xl max-h-[85vh] bg-bg-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-slide-up flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between shrink-0">
          <h2
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {selectedManga ? "Add to library" : "Find a title"}
          </h2>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-lg bg-bg-elevated hover:bg-border flex items-center justify-center text-text-muted hover:text-white transition-all"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-6">
          {selectedManga ? (
            /* ── Add to List Form ─────────────────────── */
            <div className="space-y-6">
              {/* Selected manga preview */}
              <div className="flex gap-4">
                <img
                  src={coverThumb(selectedManga.coverUrl, 256)}
                  alt={selectedManga.title}
                  className="w-20 h-28 rounded-lg object-cover"
                  onError={(e) => {
                    e.target.src = `https://placehold.co/80x112/0f0f1e/6b6b80?text=Cover`;
                  }}
                />
                <div>
                  <h3 className="text-white font-semibold text-lg">
                    {selectedManga.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 text-xs rounded bg-bg-elevated text-text-secondary">
                      {selectedManga.type}
                    </span>
                    {selectedManga.isNSFW && (
                      <span className="px-2 py-0.5 text-xs rounded bg-nsfw/20 text-nsfw font-semibold">
                        18+
                      </span>
                    )}
                    <span className="text-xs text-text-muted capitalize">
                      {selectedManga.contentRating}
                    </span>
                  </div>
                  {selectedManga.genres?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {selectedManga.genres.slice(0, 5).map((g) => (
                        <span
                          key={g}
                          className="px-1.5 py-0.5 text-[10px] rounded bg-bg-primary text-text-muted"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {addError && (
                <div className="p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm">
                  {addError}
                </div>
              )}

              <form onSubmit={handleAddToList} className="space-y-4">
                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">
                    Status
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {STATUS_OPTIONS.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() =>
                          setAddForm((f) => ({ ...f, status }))
                        }
                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all duration-200 ${
                          addForm.status === status
                            ? "border-accent bg-accent/10 text-accent"
                            : "border-border bg-bg-input text-text-secondary hover:border-border-hover"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chapters & Rating */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Chapters Read
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={addForm.chaptersRead}
                      onChange={(e) =>
                        setAddForm((f) => ({
                          ...f,
                          chaptersRead: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-bg-input border border-border text-white focus:outline-none focus:border-accent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Rating (1-10)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={addForm.userRating}
                      onChange={(e) =>
                        setAddForm((f) => ({
                          ...f,
                          userRating: e.target.value,
                        }))
                      }
                      placeholder="Optional"
                      className="w-full px-4 py-2.5 rounded-xl bg-bg-input border border-border text-white placeholder-text-muted focus:outline-none focus:border-accent transition-all"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">
                    Notes
                  </label>
                  <textarea
                    value={addForm.notes}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, notes: e.target.value }))
                    }
                    placeholder="Optional notes..."
                    rows={3}
                    maxLength={500}
                    className="w-full px-4 py-2.5 rounded-xl bg-bg-input border border-border text-white placeholder-text-muted focus:outline-none focus:border-accent transition-all resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedManga(null)}
                    className="flex-1 py-2.5 rounded-xl border border-border text-text-secondary hover:border-border-hover hover:text-white transition-all"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={addLoading}
                    className="flex-1 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-on-accent font-semibold transition-all disabled:opacity-50"
                  >
                    {addLoading ? "Adding..." : "Add to library"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* ── Search View ──────────────────────────── */
            <>
              <form onSubmit={handleSearch} className="flex gap-3 mb-6">
                <input
                  id="search-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for manga, manhwa, or manhua..."
                  autoFocus
                  className="flex-1 px-4 py-3 rounded-xl bg-bg-input border border-border text-white placeholder-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                />
                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-on-accent font-semibold transition-all disabled:opacity-50"
                >
                  {loading ? "..." : "Search"}
                </button>
              </form>

              {error && (
                <div className="p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm mb-4">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <svg className="animate-spin h-8 w-8 text-accent" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                </div>
              ) : results.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {results.map((manga) => (
                    <button
                      key={manga.mangaId}
                      onClick={() => handleSelectManga(manga)}
                      className="text-left group relative bg-bg-elevated border border-border rounded-xl overflow-hidden hover:border-accent/50 transition-all duration-200 hover:-translate-y-0.5"
                    >
                      <div className="aspect-[3/4] overflow-hidden">
                        <img
                          src={coverThumb(manga.coverUrl, 256)}
                          alt={manga.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                          onError={(e) => {
                            e.target.src = `https://placehold.co/200x267/0f0f1e/6b6b80?text=${encodeURIComponent(manga.title?.substring(0, 8) || "?")}`;
                          }}
                        />
                        {manga.isNSFW && (
                          <div className="absolute top-2 right-2 px-1.5 py-0.5 text-[9px] font-bold rounded bg-nsfw/90 text-white">
                            18+
                          </div>
                        )}
                        <div className="absolute top-2 left-2 px-1.5 py-0.5 text-[9px] font-medium rounded bg-white/10 backdrop-blur-sm text-white/80">
                          {manga.type}
                        </div>
                      </div>
                      <div className="p-2">
                        <p className="text-xs font-medium text-white truncate">
                          {manga.title}
                        </p>
                        <p className="text-[10px] text-text-muted capitalize mt-0.5">
                          {manga.contentRating}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : searched && !error ? (
                <div className="text-center py-12 text-text-muted">
                  <p>No results found for “{searched}”</p>
                </div>
              ) : (
                <div className="text-center py-12 text-text-muted">
                  <p>Search MangaDex for a title to add</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
