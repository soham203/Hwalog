// Cover preview with buttons to use your own image or go back to the default.
// value: undefined = no change, { blob, url } = new image, null = use default

import { useEffect, useRef, useState } from "react";
import Cover from "./Cover";
import { coverOf, prepareCover } from "../lib/covers";

const buttonClass = "min-h-11 px-4 rounded-lg bg-bg-elevated hover:bg-border text-sm font-semibold disabled:opacity-60";

const CoverPicker = ({ item, value, onChange }) => {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const url = value?.url;
  useEffect(() => {
    if (url) return () => URL.revokeObjectURL(url);
  }, [url]);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // so choosing the same file again still counts
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const blob = await prepareCover(file);
      onChange({ blob, url: URL.createObjectURL(blob) });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const src = value === undefined ? coverOf(item) : (value?.url ?? item.coverUrl);
  const isCustom = value === undefined ? Boolean(item.customCover) : value !== null;

  return (
    <div className="flex gap-4">
      <div className="w-24 shrink-0">
        <Cover src={src} title={item.title} isNSFW={item.isNSFW} badge={false} />
      </div>
      <div className="min-w-0 flex flex-col">
        <p className="font-semibold leading-snug line-clamp-2">{item.title}</p>
        <p className="mt-0.5 text-sm text-text-muted">
          {[item.type, item.isNSFW && "18+"].filter(Boolean).join(" · ")}
        </p>
        <div className="mt-auto pt-3 flex flex-wrap gap-2">
          <input ref={input} type="file" accept="image/*" onChange={handleFile} className="hidden" aria-label="Cover image file" />
          <button type="button" disabled={busy} onClick={() => input.current.click()} className={buttonClass}>
            {busy ? "Preparing…" : "Upload cover"}
          </button>
          {isCustom && (
            <button type="button" onClick={() => onChange(item.customCover ? null : undefined)} className={buttonClass}>
              Use default
            </button>
          )}
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-error">{error}</p>}
      </div>
    </div>
  );
};

export default CoverPicker;
