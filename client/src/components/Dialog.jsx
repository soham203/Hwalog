// Shared dialog shell built on the native <dialog>, which handles focus,
// Escape and keeping the page behind it inactive.
//   side="panel"  → right-hand panel on desktop, bottom sheet on phones
//   side="center" → centred on desktop, full screen on phones

import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons";

const SIDES = {
  panel:
    "inset-x-0 bottom-0 top-auto w-full max-h-[92dvh] rounded-t-2xl md:left-auto md:right-0 md:top-0 md:w-[26rem] md:h-dvh md:max-h-dvh md:rounded-none md:border-l",
  center:
    "inset-0 w-full h-dvh max-h-dvh md:inset-x-0 md:mx-auto md:top-[8dvh] md:bottom-auto md:w-[42rem] md:h-auto md:max-h-[84dvh] md:rounded-2xl md:border",
};

const Dialog = ({ title, side = "center", onClose, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    // showModal() focuses the first button; prefer a field that asks for it
    dialog.querySelector("[data-autofocus]")?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={`fixed m-0 max-w-none p-0 bg-bg-card text-text-primary border-border backdrop:bg-black/60 open:flex flex-col overflow-hidden animate-slide-up ${SIDES[side]}`}
    >
      <div className="shrink-0 flex items-center justify-between pl-5 pr-2 h-14 border-b border-border">
        <h2 className="font-heading text-xl font-semibold">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="size-11 grid place-items-center rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated"
        >
          <CloseIcon />
        </button>
      </div>
      {children}
    </dialog>
  );
};

export default Dialog;
