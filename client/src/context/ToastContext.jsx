// ============================================================
// Toast Context + Component
// ============================================================
// Provides a global toast notification system.
// Any component can show a toast by calling:
//   const { showToast } = useToast();
//   showToast("Item added!", "success");
//
// Toast types: success, error, info, warning
// Toasts auto-dismiss after 3 seconds.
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

const TOAST_STYLES = {
  success: { bg: "#06D6A015", border: "#06D6A044", color: "#06D6A0", icon: "✓" },
  error: { bg: "#EF476F15", border: "#EF476F44", color: "#EF476F", icon: "✕" },
  info: { bg: "#118AB215", border: "#118AB244", color: "#118AB2", icon: "ℹ" },
  warning: { bg: "#FFD16615", border: "#FFD16644", color: "#FFD166", icon: "⚠" },
};

let toastIdCounter = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info", duration = 3000) => {
    const id = ++toastIdCounter;
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Toast Container */}
      <div style={{
        position: "fixed", bottom: 24, left: "50%",
        transform: "translateX(-50%)",
        display: "flex", flexDirection: "column-reverse", gap: 8,
        zIndex: 9999, pointerEvents: "none",
        maxWidth: 420, width: "90%",
      }}>
        {toasts.map((toast, index) => {
          const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
          return (
            <div
              key={toast.id}
              style={{
                background: style.bg,
                border: `1px solid ${style.border}`,
                borderRadius: 12,
                padding: "12px 16px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                pointerEvents: "auto",
                animation: "toastSlideUp 0.3s ease-out forwards",
                cursor: "pointer",
                boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
              }}
              onClick={() => dismissToast(toast.id)}
            >
              <div style={{
                width: 24, height: 24, borderRadius: "50%",
                background: `${style.color}25`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, color: style.color, flexShrink: 0,
              }}>{style.icon}</div>
              <span style={{
                fontSize: 13, color: "#ddd", fontWeight: 500, flex: 1,
                fontFamily: "'Segoe UI', system-ui, sans-serif",
              }}>{toast.message}</span>
              <span style={{ fontSize: 10, color: "#555", flexShrink: 0 }}>✕</span>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes toastSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </ToastContext.Provider>
  );
};

export default ToastContext;
