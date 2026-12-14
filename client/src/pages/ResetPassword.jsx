// Choose a new password, using the one-time link from the reset email.

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { AuthButton, AuthError, AuthField, AuthPage } from "../components/AuthPage";
import { MIN_PASSWORD, passwordProblem } from "../lib/password";

export default function ResetPassword() {
  const token = useLocation().hash.slice(1);
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = passwordProblem(password, repeat);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/auth/reset-password", { token, password });
      // The reset ended every session, including one in this browser
      if (isAuthenticated) await logout();
      showToast(data.message, "success");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Your password wasn't changed. Try again.");
      setBusy(false);
    }
  };

  return (
    <AuthPage title="New password" subtitle="Choose a new password for HwaLog">
      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthError>{error}</AuthError>
        <AuthField
          id="reset-password"
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder={`Min ${MIN_PASSWORD} characters`}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <AuthField
          id="reset-repeat"
          label="New password again"
          type="password"
          autoComplete="new-password"
          value={repeat}
          onChange={(e) => setRepeat(e.target.value)}
        />
        <AuthButton disabled={busy}>{busy ? "Saving…" : "Change password"}</AuthButton>
      </form>
      {!isAuthenticated && (
        <p className="text-center text-sm mt-6">
          <Link to="/forgot-password" className="text-accent hover:text-accent-hover font-medium">Get a new link</Link>
        </p>
      )}
    </AuthPage>
  );
}
