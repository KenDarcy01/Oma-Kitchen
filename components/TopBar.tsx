"use client";

import Link from "next/link";
import { useEditor, usingSupabase } from "@/lib/data";

export function TopBar() {
  const { session, isEditor } = useEditor();
  return (
    <header className="topbar">
      <div className="wrap">
        <Link href="/recipes/" className="brand">Oma&apos;s Cookbook</Link>
        <nav className="nav" aria-label="Main">
          {usingSupabase && (!session || isEditor) && <Link href="/add/" className="btn small" aria-label="Add a recipe"><span>+ Add<span className="wide-only"> a recipe</span></span></Link>}
          {session && <Link href="/account/" className="btn alt small">Account</Link>}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <Link href="/recipes/">All recipes</Link>
        <Link href="/account/">Account</Link>
        <Link href="/privacy/">Privacy</Link>
      </div>
    </footer>
  );
}
