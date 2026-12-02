"use client";

import Link from "next/link";
import { useState } from "react";
import { sendPasswordReset, signIn } from "@/lib/data";

export function LoginForm() {
  const [mode, setMode] = useState<"signin" | "forgot" | "sent">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "forgot") {
        await sendPasswordReset(email);
        setMode("sent");
      } else {
        await signIn(email, password);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (mode === "sent") {
    return (
      <div className="panel" style={{ maxWidth: 460, margin: "60px auto" }} role="status">
        <h1 style={{ fontSize: 30 }}>Check your email</h1>
        <p style={{ margin: 0 }}>
          If {email.trim()} is on the family list, an email with a link is on its way. Open it on this device and choose a new password.
        </p>
        <p className="muted" style={{ margin: 0 }}>It can take a few minutes. Have a look in the spam folder too.</p>
        <button type="button" className="btn alt" onClick={() => setMode("signin")}>Back to sign in</button>
      </div>
    );
  }

  const forgot = mode === "forgot";
  return (
    <form onSubmit={submit} className="panel" style={{ maxWidth: 460, margin: "60px auto" }}>
      <h1 style={{ fontSize: 30 }}>{forgot ? "Forgot your password?" : "Admin sign in"}</h1>
      <p className="muted" style={{ margin: 0 }}>
        {forgot ? "Type your email and we'll send a link to choose a new password." : "For the family members who add and change recipes. You don't need to sign in to read them."}
      </p>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
      </div>
      {!forgot && (
        <div className="field">
          <label htmlFor="password">Password</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="btn alt" onClick={() => setShowPassword((v) => !v)} aria-pressed={showPassword}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
      )}
      {error && <div className="error" role="alert">{error}</div>}
      <button className="btn" disabled={busy || !email.trim() || (!forgot && !password)}>
        {busy ? (forgot ? "Sending…" : "Signing in…") : forgot ? "Send me a link" : "Sign in"}
      </button>
      <button type="button" className="link-btn" onClick={() => { setMode(forgot ? "signin" : "forgot"); setError(null); }}>
        {forgot ? "Back to sign in" : "Forgot your password?"}
      </button>
      <Link href="/recipes/" className="link-btn">Back to the recipes</Link>
    </form>
  );
}
