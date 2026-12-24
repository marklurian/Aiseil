"use client";

import { createContext, useContext, useState, useRef, type FormEvent, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { editorAccess } from "@/lib/moments";
import { supabase } from "@/lib/supabase";

const Mode = createContext({ editing: false, setEditing: (_value: boolean) => {} });
export const useGiftMode = () => useContext(Mode);

// Start each visit in Gift Mode, even if a previous visitor was an editor.
export function GiftMode({ children }: { children: ReactNode }) {
  const [editing, setEditing] = useState(false);
  return <Mode.Provider value={{ editing, setEditing }}>
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
  </Mode.Provider>;
}

export function ModeSwitch() {
  const { editing, setEditing } = useGiftMode();
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function enable(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (event) {
        const fields = new FormData(event.currentTarget);
        const login = await supabase.auth.signInWithPassword({
          email: String(fields.get("email")).trim(), password: String(fields.get("password")),
        });
        if (login.error) { setError("Check the email and password for your editor account."); return; }
      }
      const access = await editorAccess();
      if (access === "ready") {
        dialog.current?.close();
        setEditing(true);
        return;
      }
      if (access === "denied") setError("This account doesn’t have editing access.");
      if (!dialog.current?.open) dialog.current?.showModal();
    } catch {
      setError("Couldn’t verify editing access. Please try again.");
      if (!dialog.current?.open) dialog.current?.showModal();
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button className="mode-switch" disabled={busy} type="button"
      onClick={() => editing ? setEditing(false) : void enable()}>
      {busy ? "Checking access…" : editing ? "Return to Gift Mode" : "Edit scrapbook"}
    </button>
    <dialog ref={dialog} className="moment-dialog mode-login" aria-label="Editor sign in" onCancel={event => { if (busy) event.preventDefault(); }}>
      <form className="moment-signin" onSubmit={enable}>
        <header><h2>Edit scrapbook</h2><button type="button" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button></header>
        <p>Sign in with your editor account to add moments, letters and notes.</p>
        <fieldset disabled={busy}>
          <label>Email<input name="email" type="email" autoComplete="username" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          {error && <p role="alert">{error}</p>}
          <button className="moment-primary">{busy ? "Checking…" : "Start editing"}</button>
        </fieldset>
      </form>
    </dialog>
  </>;
}
