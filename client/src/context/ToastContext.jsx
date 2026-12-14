// ============================================================
// Toast Context + Component
// ============================================================
//   const { showToast } = useToast();
//   showToast("Saved", "success");
//   showToast("Chapter 12 read", "success", { key: id, actions: [{ label: "Undo", onClick }] });
//
// Types: success, error, info, warning.
// A toast with the same `key` as a visible one replaces it.
// ============================================================

import { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

const DOT = {
  success: "bg-success",
  error: "bg-error",
  info: "bg-text-muted",
  warning: "bg-warning",
};

let toastIdCounter = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = "info", { key, actions = [], duration } = {}) => {
    const id = ++toastIdCounter;
    setToasts((prev) => [
      ...prev.filter((t) => key === undefined || t.key !== key),
      { id, key, message, type, actions },
    ]);
    // Leave more time when there is something to press
    setTimeout(() => dismissToast(id), duration ?? (actions.length ? 8000 : 3500));
  }, [dismissToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div
        role="status"
        aria-live="polite"
        className="fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-6 z-[60] w-[calc(100%-2rem)] max-w-md flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto animate-slide-up flex items-center gap-x-3 rounded-xl bg-bg-elevated border border-border-hover pl-4 pr-1.5 py-1.5 text-sm shadow-xl shadow-black/40"
          >
            <span className={`size-2 rounded-full shrink-0 ${DOT[toast.type] || DOT.info}`} />
            <div className="flex-1 min-w-0">
              <p className={`break-words ${toast.actions.length ? "pt-2" : "py-2"}`}>{toast.message}</p>
              {toast.actions.length > 0 && (
                <div className="-ml-3 flex flex-wrap">
                  {toast.actions.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => {
                        dismissToast(toast.id);
                        action.onClick();
                      }}
                      className="min-h-11 px-3 rounded-lg font-semibold text-accent hover:bg-white/5"
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss"
              className="shrink-0 size-10 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export default ToastContext;
