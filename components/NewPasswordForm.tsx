"use client";

import { useState } from "react";

/** A new password, typed twice to catch typos, with a Show button for both boxes. */
export function NewPasswordForm({ onSave, label = "Save new password" }: { onSave: (password: string) => Promise<void>; label?: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const tooShort = password.length > 0 && password.length < 8;
  const mismatch = confirm.length > 0 && confirm !== password;
  const ready = password.length >= 8 && confirm === password;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSave(password);
      setPassword("");
      setConfirm("");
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
      <div className="field">
        <label htmlFor="confirm-password">Type it again</label>
        <input id="confirm-password" type={show ? "text" : "password"} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={mismatch} />
      </div>
      {tooShort && <span className="small" role="status">A little longer, please.</span>}
      {mismatch && <span className="small" role="status" style={{ color: "var(--danger)", fontWeight: 600 }}>The two passwords don&apos;t match yet.</span>}
      {error && <div className="error" role="alert">{error}</div>}
      <button className="btn" disabled={busy || !ready}>{busy ? "Saving…" : label}</button>
    </form>
  );
}
