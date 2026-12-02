"use client";

import { useState } from "react";

/** A new password, typed once with a Show button (easier than typing it twice). */
export function NewPasswordForm({ onSave, label = "Save new password" }: { onSave: (password: string) => Promise<void>; label?: string }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const tooShort = password.length > 0 && password.length < 8;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSave(password);
      setPassword("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
      <div className="field">
        <label htmlFor="new-password">New password</label>
        <div style={{ display: "flex", gap: 8 }}>
          <input id="new-password" type={show ? "text" : "password"} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="pw-hint" />
          <button type="button" className="btn alt" onClick={() => setShow((v) => !v)} aria-pressed={show}>{show ? "Hide" : "Show"}</button>
        </div>
        <span id="pw-hint" className="small">At least 8 letters or numbers. A short sentence is easy to remember.</span>
      </div>
      {tooShort && <span className="small" role="status">A little longer, please.</span>}
      {error && <div className="error" role="alert">{error}</div>}
      <button className="btn" disabled={busy || password.length < 8}>{busy ? "Saving…" : label}</button>
    </form>
  );
}
