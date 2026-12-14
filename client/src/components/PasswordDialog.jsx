// Change password, for someone who is logged in and knows the current one.

import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { MIN_PASSWORD, passwordProblem } from "../lib/password";
import Dialog from "./Dialog";

const PasswordDialog = ({ onClose }) => {
  const { user, changePassword } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ current: "", next: "", repeat: "" });
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = passwordProblem(form.next, form.repeat);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError("");
    try {
      await changePassword(form.current, form.next);
      showToast("Password changed", "success");
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Your password wasn't changed. Try again.");
      setSaving(false);
    }
  };

  const field = (name, label, autoComplete, hint) => (
    <div>
      <label htmlFor={`password-${name}`} className="block text-sm font-semibold mb-2">{label}</label>
      <input
        id={`password-${name}`}
        data-autofocus={name === "current" ? "" : undefined}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        required
        value={form[name]}
        onChange={(e) => {
          setForm({ ...form, [name]: e.target.value });
          setError("");
        }}
        className="block w-full h-12 px-3 rounded-lg bg-bg-primary border border-border hover:border-border-hover focus:border-accent focus:outline-none"
      />
      {hint && <p className="mt-2 text-sm text-text-muted">{hint}</p>}
    </div>
  );

  return (
    <Dialog title="Change password" side="panel" onClose={() => !saving && onClose()}>
      <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-6">
          {/* Tells password managers which account this is for */}
          <input type="text" autoComplete="username" value={user.email} readOnly hidden />
          {field("current", "Current password", "current-password")}
          {field("next", "New password", "new-password", `At least ${MIN_PASSWORD} characters.`)}
          {field("repeat", "New password again", "new-password")}
          <label className="flex items-center gap-3 min-h-11 cursor-pointer">
            <input
              type="checkbox"
              checked={show}
              onChange={(e) => setShow(e.target.checked)}
              className="size-5 accent-accent"
            />
            Show passwords
          </label>
        </div>
        <div className="shrink-0 border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {error && <p role="alert" className="mb-3 text-sm text-error">{error}</p>}
          <p className="mb-3 text-sm text-text-muted">Your other devices will be logged out.</p>
          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold disabled:opacity-60"
          >
            {saving ? "Saving…" : "Change password"}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default PasswordDialog;
