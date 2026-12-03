"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import PhotoFramer from "@/components/PhotoFramer";
import { frameUrl, position, readFrame } from "@/lib/photoFrame";
import { hideMoment, photoSizeLimit, photoTypes, saveMoment } from "@/lib/moments";
import { supabase } from "@/lib/supabase";
import type { Memory } from "@/lib/useMemories";

type Props = {
  close: () => void;
  onSaved: (changes: Record<string, string>, message: string) => void;
  memory?: Memory;
  photo?: string;
  print?: { id: string; file: File; preview: string };
};

export default function MomentDialog({ close, onSaved, memory, photo, print }: Props) {
  const title = print ? "Publish your print" : memory ? "Edit moment" : "Add moments";
  const [draft, setDraft] = useState<Memory>(() => {
    if (memory) return memory;
    const id = print?.id ?? crypto.randomUUID();
    return {
      id,
      slot: `gallery-${id}`,
      src: "",
      caption: print ? "Photobooth together" : "",
      date: print ? new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(new Date()) : "",
      location: "",
      note: "",
      rotation: "-rotate-1",
      tapeColor: "rgba(251, 207, 232, 0.75)",
      ...(print ? { source: "photobooth" as const, createdAt: new Date().toISOString() } : {}),
    };
  });
  const [file, setFile] = useState<File | undefined>(print?.file);
  const [preview, setPreview] = useState(print?.preview ?? readFrame(photo ?? "").src);
  const [frame, setFrame] = useState(() => print
    ? { x: 50, y: 50, fit: "contain" as const }
    : readFrame(photo ?? "").frame);
  const [framing, setFraming] = useState(false);
  const [status, setStatus] = useState<"checking" | "locked" | "ready">("checking");
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [message, setMessage] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const uploadPreview = useRef<string | null>(null);

  useEffect(() => {
    dialog.current?.showModal();
    let active = true;
    async function checkAccess() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (active) setStatus(session ? "ready" : "locked");
      } catch {
        if (active) setStatus("locked");
      }
    }
    void checkAccess();
    return () => { active = false; };
  }, []);

  useEffect(() => () => {
    if (uploadPreview.current) URL.revokeObjectURL(uploadPreview.current);
  }, []);

  function selectPhoto(next: File | undefined) {
    if (!next) return;
    if (!photoTypes.includes(next.type) || next.size > photoSizeLimit) {
      setMessage("Choose a JPEG, PNG, or WebP up to 10 MB.");
      return;
    }
    if (uploadPreview.current) URL.revokeObjectURL(uploadPreview.current);
    uploadPreview.current = URL.createObjectURL(next);
    setPreview(uploadPreview.current);
    setFile(next);
    setFrame({ x: 50, y: 50, fit: "cover" });
    setMessage("");
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });
      if (error) throw error;
      setStatus("ready");
    } catch {
      setMessage("Couldn’t sign in. Check your email and password and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!preview || !draft.caption.trim()) {
      setMessage("Add a photo and title for this moment.");
      return;
    }
    if (file && (!photoTypes.includes(file.type) || file.size > photoSizeLimit)) {
      setMessage("This photo is too large or uses an unsupported format. Use a JPEG, PNG, or WebP up to 10 MB.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const changes = await saveMoment({
        ...draft,
        caption: draft.caption.trim(),
        date: draft.date.trim(),
        location: draft.location?.trim(),
        note: draft.note?.trim(),
      }, { file, src: preview, frame });
      onSaved(changes, print ? "Print published to the Polaroid Collection." : "Moment saved.");
      close();
    } catch {
      setMessage("Couldn’t save this moment. Check your connection and that your account can edit the scrapbook.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!memory || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const changes = await hideMoment(memory);
      onSaved(changes, "Moment removed from the collection.");
      close();
    } catch {
      setMessage("Couldn’t remove this moment. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="moment-dialog" aria-labelledby="moment-title"
      onCancel={(event) => { event.preventDefault(); if (!busy) close(); }}>
      <header>
        <h2 id="moment-title">{title}</h2>
        <button type="button" className="moment-close" onClick={close} disabled={busy} aria-label="Close editor">×</button>
      </header>

      {status === "checking" && <p role="status">Checking editing access…</p>}
      {status === "locked" && (
        <form className="moment-signin" onSubmit={signIn}>
          <p>Sign in with your scrapbook editing account to continue.</p>
          <fieldset disabled={busy}>
            <label>Email<input name="email" type="email" autoComplete="username" required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
            <button className="moment-primary" type="submit">{busy ? "Signing in…" : "Sign in to continue"}</button>
          </fieldset>
        </form>
      )}

      {status === "ready" && (
        <form onSubmit={save}>
          <fieldset className="moment-fields" disabled={busy}>
            <div className="moment-polaroid">
              {preview ? (
                <img src={preview} alt="Preview of this moment" style={{ objectFit: frame.fit, objectPosition: position(frame) }} />
              ) : <div className="moment-empty">Your photo goes here</div>}
              <div className="moment-photo-tools">
                {!print && (
                  <label className="moment-upload">
                    {preview ? "Change photo" : "Choose a photo"}
                    <input type="file" accept={photoTypes.join(",")} onChange={(event) => {
                      selectPhoto(event.currentTarget.files?.[0]);
                      event.currentTarget.value = "";
                    }} />
                  </label>
                )}
                {preview && <button type="button" onClick={() => setFraming(true)}>Adjust crop</button>}
              </div>
            </div>
            <div className="moment-details">
              <label>Title<input required maxLength={100} value={draft.caption} onChange={(e) => setDraft({ ...draft, caption: e.target.value })} /></label>
              <label>Date <span>(optional)</span><input maxLength={50} placeholder="e.g. December 2026" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></label>
              <label>Location <span>(optional)</span><input maxLength={100} value={draft.location ?? ""} onChange={(e) => setDraft({ ...draft, location: e.target.value })} /></label>
              <label>Note <span>(optional)</span><textarea rows={3} maxLength={1000} value={draft.note ?? ""} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></label>
            </div>
          </fieldset>
          <div className="moment-actions">
            {memory && <button className="moment-remove" type="button" disabled={busy} onClick={() => setConfirmRemove(!confirmRemove)}>{confirmRemove ? "Keep moment" : "Remove moment"}</button>}
            {confirmRemove
              ? <button type="button" className="moment-primary" disabled={busy} onClick={remove}>Confirm removal</button>
              : <button type="submit" className="moment-primary" disabled={busy}>{busy ? "Saving…" : print ? "Publish to memories" : "Save moment"}</button>}
          </div>
        </form>
      )}
      {message && <p className="moment-error" role="alert">{message}</p>}
      {framing && <PhotoFramer label="memory photo" value={frameUrl(preview, frame)} story={false}
        close={() => setFraming(false)} save={async (value) => setFrame(readFrame(value).frame)} />}
    </dialog>
  );
}
