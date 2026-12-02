"use client";

import Link from "next/link";
import { useState } from "react";
import { updatePassword, useEditor } from "@/lib/data";
import { NewPasswordForm } from "./NewPasswordForm";

/**
 * Where the "Forgot your password?" email link lands. Supabase signs the person in from the link,
 * then they choose a new password here.
 */
export function ResetPassword() {
  const { session, loading } = useEditor();
  const [done, setDone] = useState(false);

  if (loading) return <p className="muted" role="status" style={{ padding: 40, textAlign: "center" }}>One moment…</p>;
  if (done) {
    return (
      <div className="panel" style={{ maxWidth: 460, margin: "60px auto" }} role="status">
        <h1 style={{ fontSize: 30 }}>All set</h1>
        <p style={{ margin: 0 }}>Your new password is saved and you&apos;re signed in.</p>
        <Link href="/recipes/" className="btn">Go to the recipes</Link>
      </div>
    );
  }
  if (!session) {
    return (
      <div className="panel" style={{ maxWidth: 460, margin: "60px auto" }}>
        <h1 style={{ fontSize: 30 }}>That link has expired</h1>
        <p style={{ margin: 0 }}>Password links only work once and for a short while. Ask for a new one from the sign-in page.</p>
        <Link href="/account/" className="btn">Back to sign in</Link>
      </div>
    );
  }
  return (
    <div className="panel" style={{ maxWidth: 460, margin: "60px auto" }}>
      <h1 style={{ fontSize: 30 }}>Choose a new password</h1>
      <p className="muted" style={{ margin: 0 }}>For {session.user.email}</p>
      <NewPasswordForm onSave={async (pw) => { await updatePassword(pw); setDone(true); }} />
    </div>
  );
}
