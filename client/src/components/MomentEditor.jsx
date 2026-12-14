// Save or edit a moment. The note is the point, so it gets the focus.

import { useState } from "react";
import Dialog from "./Dialog";
import { MOMENT_TAGS } from "../lib/moments";

const inputClass =
  "block w-full h-12 px-3 rounded-lg bg-bg-primary border border-border text-base hover:border-border-hover focus:border-accent focus:outline-none";
const labelClass = "block text-sm font-semibold mb-2";
const ghostClass =
  "min-h-11 px-4 rounded-lg border border-border hover:border-border-hover font-semibold";

const MomentEditor = ({ item, items, moment, chapter, onSave, onDelete, onClose }) => {
  const initial = {
    mangaId: moment?.mangaId ?? item?.mangaId ?? "",
    chapter: String(moment?.chapter ?? chapter ?? ""),
    page: moment?.page ? String(moment.page) : "",
    note: moment?.note ?? "",
    tags: moment?.tags ?? [],
  };
  const [form, setForm] = useState(initial);
  const [confirm, setConfirm] = useState(null); // null | "delete" | "discard"
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (changes) => {
    setForm((f) => ({ ...f, ...changes }));
    setError("");
    setConfirm(null);
  };

  const dirty =
    ["mangaId", "chapter", "page", "note"].some((key) => form[key] !== initial[key]) ||
    form.tags.join() !== initial.tags.join();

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
    if (!form.mangaId) return setError("Choose a title.");
    if (!/^\d+(\.\d+)?$/.test(form.chapter)) return setError("Enter a chapter number, like 45 or 45.5.");
    if (!form.note.trim()) return setError("Write a few words so you can find it later.");
    run(
      () =>
        onSave({
          mangaId: form.mangaId,
          chapter: Number(form.chapter),
          page: form.page ? Number(form.page) : null,
          note: form.note.trim(),
          tags: form.tags,
        }),
      "That moment wasn't saved. Try again."
    );
  };

  const toggleTag = (tag) =>
    set({ tags: form.tags.includes(tag) ? form.tags.filter((t) => t !== tag) : [...form.tags, tag] });

  return (
    <Dialog title={moment ? "Edit moment" : "Save a moment"} side="panel" onClose={requestClose}>
      <form onSubmit={handleSave} noValidate className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-6">
          {items ? (
            <label className="block">
              <span className={labelClass}>Title</span>
              <select value={form.mangaId} onChange={(e) => set({ mangaId: e.target.value })} className={inputClass}>
                <option value="" disabled>Choose from your library</option>
                {[...items]
                  .sort((a, b) => a.title.localeCompare(b.title))
                  .map((i) => (
                    <option key={i.mangaId} value={i.mangaId}>{i.title}</option>
                  ))}
              </select>
            </label>
          ) : (
            <p className="text-lg font-semibold leading-snug">{moment?.title ?? item?.title}</p>
          )}

          <div className="grid grid-cols-2 gap-4">
            <label>
              <span className={labelClass}>Chapter</span>
              <input
                inputMode="decimal"
                value={form.chapter}
                onChange={(e) => set({ chapter: e.target.value.replace(/[^\d.]/g, "") })}
                className={`${inputClass} tabular-nums`}
              />
            </label>
            <label>
              <span className={labelClass}>
                Page <span className="font-normal text-text-muted">(optional)</span>
              </span>
              <input
                inputMode="numeric"
                value={form.page}
                onChange={(e) => set({ page: e.target.value.replace(/\D/g, "") })}
                className={`${inputClass} tabular-nums`}
              />
            </label>
          </div>

          <label className="block">
            <span className={labelClass}>Why are you saving it?</span>
            <textarea
              data-autofocus={items ? undefined : true}
              value={form.note}
              onChange={(e) => set({ note: e.target.value })}
              rows={4}
              maxLength={500}
              placeholder="The scene, in words you'd search for later"
              className={`${inputClass} h-auto py-2.5 resize-none placeholder-text-muted`}
            />
          </label>

          <fieldset>
            <legend className={labelClass}>
              Tags <span className="font-normal text-text-muted">(optional)</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {MOMENT_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={form.tags.includes(tag)}
                  onClick={() => toggleTag(tag)}
                  className={`min-h-11 px-4 rounded-lg text-sm font-semibold transition-colors ${
                    form.tags.includes(tag)
                      ? "bg-text-primary text-bg-primary"
                      : "bg-bg-elevated text-text-secondary hover:text-text-primary hover:bg-border"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="shrink-0 border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {error && <p role="alert" className="mb-3 text-sm text-error">{error}</p>}
          {confirm ? (
            <div role="alert" className="flex flex-wrap items-center gap-3">
              <p className="flex-1 min-w-40 text-sm font-medium">
                {confirm === "delete" ? "Delete this moment?" : "Discard what you wrote?"}
              </p>
              <button type="button" onClick={() => setConfirm(null)} className={ghostClass}>
                {confirm === "delete" ? "Cancel" : "Keep editing"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  confirm === "delete" ? run(onDelete, "That wasn't deleted. Try again.") : onClose()
                }
                className="min-h-11 px-4 rounded-lg bg-error text-bg-primary font-semibold disabled:opacity-60"
              >
                {confirm === "delete" ? "Delete" : "Discard"}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {moment && (
                <button
                  type="button"
                  onClick={() => setConfirm("delete")}
                  className="min-h-11 px-3 rounded-lg font-semibold text-error hover:bg-bg-elevated"
                >
                  Delete
                </button>
              )}
              <button
                type="submit"
                disabled={saving || (Boolean(moment) && !dirty)}
                className="flex-1 min-h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold disabled:bg-bg-elevated disabled:text-text-muted"
              >
                {saving ? "Saving…" : moment ? "Save changes" : "Save moment"}
              </button>
            </div>
          )}
        </div>
      </form>
    </Dialog>
  );
};

export default MomentEditor;
