// "Your data" on the profile page: backup, spreadsheet and restore.

import { useRef, useState } from "react";
import { useToast } from "../context/ToastContext";
import { downloadBackup, downloadSpreadsheet, readBackup, restoreBackup } from "../lib/backup";

const count = (n, one, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
const contents = (titles, moments, history) =>
  `${count(titles, "title")}, ${count(moments, "moment")} and ${count(history, "history entry", "history entries")}`;

const buttonClass =
  "shrink-0 min-h-11 px-4 rounded-lg bg-bg-elevated hover:bg-border text-sm font-semibold disabled:opacity-60";

const Row = ({ title, hint, children }) => (
  <div className="flex items-center justify-between gap-4 px-4 py-3.5">
    <div className="min-w-0">
      <p className="font-semibold">{title}</p>
      <p className="text-sm text-text-muted">{hint}</p>
    </div>
    {children}
  </div>
);

const DataSection = ({ items, onRestored }) => {
  const { showToast } = useToast();
  const fileInput = useRef(null);
  const [busy, setBusy] = useState(null); // null | "backup" | "restore"
  const [backup, setBackup] = useState(null); // chosen file, waiting for a yes
  const [message, setMessage] = useState(null); // { text, isError }

  const handleBackup = async () => {
    setBusy("backup");
    setMessage(null);
    try {
      const missing = await downloadBackup();
      if (missing) {
        setMessage({
          text: `Backup downloaded, but ${count(missing, "cover")} couldn't be included. Try again for a complete one.`,
          isError: true,
        });
      } else showToast("Backup downloaded", "success");
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "The backup didn't download. Try again.", isError: true });
    } finally {
      setBusy(null);
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // so choosing the same file again still counts
    if (!file) return;
    setMessage(null);
    setBackup(null);
    try {
      setBackup(await readBackup(file));
    } catch (err) {
      setMessage({ text: err.message, isError: true });
    }
  };

  const handleRestore = async () => {
    setBusy("restore");
    setMessage(null);
    try {
      const { titles, moments, history, invalid, missingCovers } = await restoreBackup(backup);
      const added = titles + moments + history > 0;
      const problems = [
        invalid && `${count(invalid, "entry", "entries")} couldn't be read.`,
        missingCovers && `${count(missingCovers, "cover")} couldn't be added.`,
      ].filter(Boolean);
      const summary = added
        ? `Added ${contents(titles, moments, history)}.`
        : !invalid && "Everything in that backup is already in your account.";
      setMessage({
        text: [summary, ...problems].filter(Boolean).join(" "),
        isError: problems.length > 0,
      });
      setBackup(null);
      if (added) onRestored();
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || "The restore didn't finish. It's safe to try again.",
        isError: true,
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <section aria-labelledby="data-heading">
      <h2 id="data-heading" className="font-heading text-xl font-semibold mb-3">Your data</h2>
      <div className="rounded-xl bg-bg-card border border-border divide-y divide-border">
        <Row title="Backup" hint="Library, moments, history and your own covers in one file">
          <button
            disabled={Boolean(busy)}
            onClick={handleBackup}
            aria-label="Download backup"
            className={buttonClass}
          >
            {busy === "backup" ? "Preparing…" : "Download"}
          </button>
        </Row>
        <Row title="Spreadsheet" hint="Your library, for Excel or Google Sheets">
          <button
            disabled={items.length === 0}
            onClick={() => {
              downloadSpreadsheet(items);
              showToast("Spreadsheet downloaded", "success");
            }}
            aria-label="Download spreadsheet"
            className={buttonClass}
          >
            Download
          </button>
        </Row>
        <Row title="Restore" hint="Add back anything missing, from a backup file">
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            onChange={handleFile}
            className="hidden"
            aria-label="Backup file"
          />
          <button disabled={Boolean(busy)} onClick={() => fileInput.current.click()} className={buttonClass}>
            Choose file
          </button>
        </Row>
        {backup && (
          <div role="alert" className="px-4 py-4">
            <p className="text-sm">
              This backup has {contents(backup.library.length, backup.moments.length, backup.history.length)}.
              Whatever your account is missing gets added. Nothing you have now is changed or removed.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                disabled={Boolean(busy)}
                onClick={handleRestore}
                className="min-h-11 px-4 rounded-lg bg-accent hover:bg-accent-hover text-on-accent text-sm font-semibold disabled:opacity-60"
              >
                {busy === "restore" ? "Restoring…" : "Restore"}
              </button>
              <button disabled={Boolean(busy)} onClick={() => setBackup(null)} className={buttonClass}>Cancel</button>
            </div>
          </div>
        )}
      </div>
      {message && (
        <p role="alert" className={`mt-3 text-sm ${message.isError ? "text-error" : "text-text-secondary"}`}>
          {message.text}
        </p>
      )}
    </section>
  );
};

export default DataSection;
