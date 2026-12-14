// Edit panel: status, chapter, rating and notes for one title.
// Mounted only while open, so its form always starts from the saved item.

import { useState } from "react";
import CoverPicker from "./CoverPicker";
import Dialog from "./Dialog";
import { extractLink, isKotatsuLink, isReadLink } from "../lib/readLink";
import { STATUSES, STATUS_LABELS } from "../lib/library";

const toCount = (value) => Math.max(0, parseInt(value, 10) || 0);

const Field = ({ label, children }) => (
  <fieldset className="min-w-0">
    <legend className="text-sm font-semibold mb-2">{label}</legend>
    {children}
  </fieldset>
);

const inputClass =
  "h-12 rounded-lg bg-bg-primary border border-border text-center text-lg tabular-nums hover:border-border-hover focus:border-accent focus:outline-none";
const stepClass =
  "size-12 shrink-0 rounded-lg bg-bg-elevated hover:bg-border text-xl font-semibold disabled:opacity-40";
const ghostClass =
  "min-h-11 px-4 rounded-lg border border-border hover:border-border-hover font-semibold";

const EditModal = ({ item, onClose, onUpdate, onUpdateCover, onDelete }) => {
  const initial = {
    status: item.status,
    chaptersRead: String(item.chaptersRead ?? 0),
    totalChapters: item.totalChapters ? String(item.totalChapters) : "",
    userRating: item.userRating ?? null,
    notes: item.notes || "",
    readLink: item.readLink || "",
  };
  const [form, setForm] = useState(initial);
  const [cover, setCover] = useState(undefined); // see CoverPicker
  const [confirm, setConfirm] = useState(null); // null | "remove" | "discard"
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (changes) => {
    setForm((f) => ({ ...f, ...changes }));
    setError("");
    setConfirm(null);
  };

  const formDirty = Object.keys(initial).some((key) => form[key] !== initial[key]);
  const dirty = formDirty || cover !== undefined;
  const read = toCount(form.chaptersRead);
  const total = toCount(form.totalChapters) || null;

  const handleStatus = (status) =>
    // Finishing a series means every chapter is read
    set(status === "Completed" && total ? { status, chaptersRead: String(total) } : { status });

  const requestClose = () => {
    if (saving) return;
    if (dirty && confirm !== "discard") setConfirm("discard");
    else onClose();
  };

  const run = async (action, fallback) => {
    setSaving(true);
    setError("");
    try {
      await action();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || fallback);
      setSaving(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (total && read > total) {
      setError(`You've entered ${read} chapters read, but the total is ${total}.`);
      return;
    }
    const readLink = extractLink(form.readLink);
    if (readLink && !isReadLink(readLink)) {
      setError("That link doesn't look right. It should start with https://");
      return;
    }
    run(async () => {
      if (cover !== undefined) await onUpdateCover(item._id, cover?.blob ?? null);
      // Skipped for a cover-only change, so it doesn't count as reading activity
      if (formDirty) {
        await onUpdate(item._id, {
          status: form.status,
          chaptersRead: read,
          totalChapters: total,
          userRating: form.userRating,
          notes: form.notes,
          readLink,
        });
      }
    }, "Your changes weren't saved. Try again.");
  };

  return (
    <Dialog title="Edit" side="panel" onClose={requestClose}>
      <form onSubmit={handleSave} className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-7">
          <CoverPicker
            item={item}
            value={cover}
            onChange={(value) => {
              setCover(value);
              setError("");
              setConfirm(null);
            }}
          />

          <Field label="Status">
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={form.status === status}
                  onClick={() => handleStatus(status)}
                  className={`min-h-11 px-4 rounded-lg text-sm font-semibold transition-colors ${
                    form.status === status
                      ? "bg-text-primary text-bg-primary"
                      : "bg-bg-elevated text-text-secondary hover:text-text-primary hover:bg-border"
                  }`}
                >
                  {STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Chapters read">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="One chapter less"
                disabled={read === 0}
                onClick={() => set({ chaptersRead: String(read - 1) })}
                className={stepClass}
              >
                −
              </button>
              <input
                inputMode="numeric"
                aria-label="Chapters read"
                value={form.chaptersRead}
                onChange={(e) => set({ chaptersRead: e.target.value.replace(/\D/g, "") })}
                onFocus={(e) => e.target.select()}
                className={`${inputClass} w-20 min-w-0`}
              />
              <button
                type="button"
                aria-label="One chapter more"
                disabled={Boolean(total) && read >= total}
                onClick={() => set({ chaptersRead: String(read + 1) })}
                className={stepClass}
              >
                +
              </button>
              <span className="text-text-muted px-1">of</span>
              <input
                inputMode="numeric"
                aria-label="Total chapters, leave empty if unknown"
                placeholder="?"
                value={form.totalChapters}
                onChange={(e) => set({ totalChapters: e.target.value.replace(/\D/g, "") })}
                onFocus={(e) => e.target.select()}
                className={`${inputClass} w-20 min-w-0`}
              />
            </div>
          </Field>

          <Field label={form.userRating ? `Your rating: ${form.userRating} of 10` : "Your rating"}>
            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`Rate ${value} of 10`}
                  aria-pressed={form.userRating === value}
                  onClick={() => set({ userRating: form.userRating === value ? null : value })}
                  className={`h-11 rounded-md text-sm font-semibold tabular-nums transition-colors ${
                    form.userRating && value <= form.userRating
                      ? "bg-text-primary text-bg-primary"
                      : "bg-bg-elevated text-text-secondary hover:bg-border"
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
            {form.userRating && (
              <button
                type="button"
                onClick={() => set({ userRating: null })}
                className="mt-1 min-h-9 text-sm text-text-muted hover:text-text-primary underline underline-offset-2"
              >
                Clear rating
              </button>
            )}
          </Field>

          <Field label="Where you read it">
            <input
              type="text"
              inputMode="url"
              autoCapitalize="none"
              aria-label="Link to where you read it"
              aria-describedby="read-link-hint"
              placeholder="Paste a link"
              value={form.readLink}
              onChange={(e) => set({ readLink: e.target.value })}
              className="block w-full h-12 px-3 rounded-lg bg-bg-primary border border-border placeholder-text-muted hover:border-border-hover focus:border-accent focus:outline-none"
            />
            <p id="read-link-hint" className="mt-2 text-sm text-text-muted">
              {isKotatsuLink(extractLink(form.readLink))
                ? "Kotatsu links open on your Android phone, not on a computer."
                : "A web page, or the link from Share in Kotatsu."}
            </p>
          </Field>

          <Field label="Notes">
            <textarea
              aria-label="Notes"
              value={form.notes}
              onChange={(e) => set({ notes: e.target.value })}
              rows={3}
              maxLength={500}
              className="block w-full px-3 py-2.5 rounded-lg bg-bg-primary border border-border resize-none hover:border-border-hover focus:border-accent focus:outline-none"
            />
          </Field>
        </div>

        <div className="shrink-0 border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {error && <p role="alert" className="mb-3 text-sm text-error">{error}</p>}
          {confirm ? (
            <div role="alert" className="flex flex-wrap items-center gap-3">
              <p className="flex-1 min-w-40 text-sm font-medium">
                {confirm === "remove"
                  ? "Remove this title and its progress? Saved moments are kept."
                  : "Discard your changes?"}
              </p>
              <button type="button" onClick={() => setConfirm(null)} className={ghostClass}>
                {confirm === "remove" ? "Cancel" : "Keep editing"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  confirm === "remove"
                    ? run(() => onDelete(item._id), "That title wasn't removed. Try again.")
                    : onClose()
                }
                className="min-h-11 px-4 rounded-lg bg-error text-bg-primary font-semibold disabled:opacity-60"
              >
                {confirm === "remove" ? "Remove" : "Discard"}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setConfirm("remove")}
                className="min-h-11 px-3 rounded-lg font-semibold text-error hover:bg-bg-elevated"
              >
                Remove
              </button>
              <button
                type="submit"
                disabled={saving || !dirty}
                className="flex-1 min-h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold disabled:bg-bg-elevated disabled:text-text-muted"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          )}
        </div>
      </form>
    </Dialog>
  );
};

export default EditModal;
