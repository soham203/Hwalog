// Ask for a password reset link by email.

import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { AuthButton, AuthError, AuthField, AuthPage } from "../components/AuthPage";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      setSent(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthPage title="Forgot password" subtitle="Get a link to choose a new one">
      {sent ? (
        <p role="status">{sent}</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <AuthError>{error}</AuthError>
          <AuthField
            id="forgot-email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <AuthButton disabled={busy}>{busy ? "Sending…" : "Send reset link"}</AuthButton>
        </form>
      )}
      <p className="text-center text-sm mt-6">
        <Link to="/login" className="text-accent hover:text-accent-hover font-medium">Back to login</Link>
      </p>
    </AuthPage>
  );
}
