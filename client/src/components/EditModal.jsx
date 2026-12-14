// ============================================================
// Edit Modal Component
// ============================================================
// Opens when user clicks "Edit" on a manga card.
// Allows updating status, chapters read, rating, and notes.
// Also has a DELETE button to remove from list.
// ============================================================

import { useState, useEffect } from "react";
import { coverThumb } from "../lib/library";

const STATUS_OPTIONS = ["Reading", "Completed", "On Hold", "Dropped", "Plan to Read"];
const STATUS_COLORS = {
  Reading: "var(--color-reading)",
  Completed: "var(--color-completed)",
  "On Hold": "var(--color-on-hold)",
  Dropped: "var(--color-dropped)",
  "Plan to Read": "var(--color-plan-to-read)",
};

const EditModal = ({ isOpen, item, onClose, onUpdate, onDelete }) => {
  const [form, setForm] = useState({
    status: "Plan to Read",
    chaptersRead: 0,
    totalChapters: "",
    userRating: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [error, setError] = useState("");

  // Populate form when item changes
  useEffect(() => {
    if (item) {
      setForm({
        status: item.status || "Plan to Read",
        chaptersRead: item.chaptersRead || 0,
        totalChapters: item.totalChapters ?? "",
        userRating: item.userRating ?? "",
        notes: item.notes || "",
      });
      setDeleteConfirm(false);
      setError("");
    }
  }, [item]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await onUpdate(item._id, {
        status: form.status,
        chaptersRead: parseInt(form.chaptersRead) || 0,
        totalChapters: form.totalChapters ? parseInt(form.totalChapters) : null,
        userRating: form.userRating ? parseInt(form.userRating) : null,
        notes: form.notes,
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }
    setLoading(true);
    try {
      await onDelete(item._id);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-bg-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Edit title
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-bg-elevated hover:bg-border flex items-center justify-center text-text-muted hover:text-white transition-all"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Manga preview */}
          <div className="flex gap-4 mb-6">
            <img
              src={coverThumb(item.coverUrl, 256)}
              alt={item.title}
              className="w-16 h-22 rounded-lg object-cover"
              onError={(e) => {
                e.target.src = `https://placehold.co/64x88/0f0f1e/6b6b80?text=Cover`;
              }}
            />
            <div>
              <h3 className="text-white font-semibold">{item.title}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2 py-0.5 text-xs rounded bg-bg-elevated text-text-secondary">
                  {item.type}
                </span>
                {item.isNSFW && (
                  <span className="px-2 py-0.5 text-xs rounded bg-nsfw/20 text-nsfw font-semibold">
                    18+
                  </span>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Status
              </label>
              <div className="grid grid-cols-3 gap-2">
                {STATUS_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, status }))}
                    className="px-3 py-2 rounded-lg text-xs font-medium border transition-all duration-200"
                    style={{
                      borderColor:
                        form.status === status
                          ? STATUS_COLORS[status]
                          : "var(--color-border)",
                      backgroundColor:
                        form.status === status
                          ? `color-mix(in srgb, ${STATUS_COLORS[status]} 12%, transparent)`
                          : "var(--color-bg-input)",
                      color:
                        form.status === status
                          ? STATUS_COLORS[status]
                          : "var(--color-text-secondary)",
                    }}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Chapters & Total & Rating */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Ch. Read
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.chaptersRead}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, chaptersRead: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-bg-input border border-border text-white focus:outline-none focus:border-accent transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Total Ch.
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.totalChapters}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, totalChapters: e.target.value }))
                  }
                  placeholder="?"
                  className="w-full px-3 py-2.5 rounded-xl bg-bg-input border border-border text-white placeholder-text-muted focus:outline-none focus:border-accent transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Rating
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={form.userRating}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, userRating: e.target.value }))
                  }
                  placeholder="1-10"
                  className="w-full px-3 py-2.5 rounded-xl bg-bg-input border border-border text-white placeholder-text-muted focus:outline-none focus:border-accent transition-all text-sm"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Notes
              </label>
              <textarea
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                placeholder="Your thoughts..."
                rows={3}
                maxLength={500}
                className="w-full px-4 py-2.5 rounded-xl bg-bg-input border border-border text-white placeholder-text-muted focus:outline-none focus:border-accent transition-all resize-none text-sm"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleDelete}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 ${
                  deleteConfirm
                    ? "bg-error border-error text-white"
                    : "border-error/30 text-error hover:bg-error/10"
                }`}
              >
                {deleteConfirm ? "Confirm Delete" : "Delete"}
              </button>
              <div className="flex-1" />
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-border text-text-secondary hover:border-border-hover hover:text-white transition-all text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-on-accent font-semibold transition-all disabled:opacity-50 text-sm"
              >
                {loading ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditModal;
