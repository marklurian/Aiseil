"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useMemories, type Memory } from "@/lib/useMemories";

export default function MemoryEditor({ photos, onChanged }: { photos: Record<string,string>; onChanged: (slot: string, value: string) => void }) {
  const memories = useMemories(photos);
  const [draft, setDraft] = useState<Memory | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  function add() {
    const id = crypto.randomUUID();
    setDraft({ id, slot: `gallery-${id}`, src: "", caption: "", date: "", location: "", note: "", rotation: "-rotate-1", tapeColor: "rgba(251, 207, 232, 0.75)" });
    setFile(null); setMessage("");
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft || busy) return;
    if (!draft.src && !photos[draft.slot] && !file) { setMessage("Choose a photo for this memory."); return; }
    if (file && (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)) { setMessage("Choose a JPEG, PNG or WebP under 10 MB."); return; }
    setBusy(true); setMessage("");
    try {
      if (file) {
        const path = `${draft.slot}/${crypto.randomUUID()}`;
        const upload = await supabase.storage.from("site-photos").upload(path, file, { contentType: file.type });
        if (upload.error) throw upload.error;
        const url = supabase.storage.from("site-photos").getPublicUrl(path).data.publicUrl;
        const result = await supabase.from("site_photos").upsert({ slot: draft.slot, url, updated_at: new Date().toISOString() });
        if (result.error) throw result.error;
        onChanged(draft.slot, url);
      }
      const value = JSON.stringify(draft);
      const result = await supabase.from("site_photos").upsert({ slot: `memory-data-${draft.slot}`, url: value, updated_at: new Date().toISOString() });
      if (result.error) throw result.error;
      onChanged(`memory-data-${draft.slot}`, value);
      setDraft(null); setFile(null); setMessage("Memory saved.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save memory."); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!draft || busy || !window.confirm("Remove this memory from the gallery?")) return;
    setBusy(true); setMessage("");
    const value = JSON.stringify({ ...draft, hidden: true });
    const result = await supabase.from("site_photos").upsert({ slot: `memory-data-${draft.slot}`, url: value, updated_at: new Date().toISOString() });
    if (result.error) setMessage(result.error.message);
    else { onChanged(`memory-data-${draft.slot}`, value); setDraft(null); setMessage("Memory removed from the gallery."); }
    setBusy(false);
  }
  return <section className="memory-editor"><h2>Gallery memories</h2><p>Edit the details shown on each card or add a new memory.</p><button type="button" onClick={add}>Add memory</button>
    <div className="memory-list">{memories.map(memory => <button type="button" key={memory.slot} onClick={() => { setDraft(memory); setFile(null); setMessage(""); }}>Edit {memory.caption || "memory"}</button>)}</div>
    {draft && <form className="admin-login" onSubmit={save}>
      <h3>{draft.caption || "New memory"}</h3>
      <label>Title<input required value={draft.caption} onChange={e=>setDraft({...draft, caption:e.target.value})} /></label>
      <label>Date<input value={draft.date} onChange={e=>setDraft({...draft, date:e.target.value})} placeholder="e.g. December 2026" /></label>
      <label>Location<input value={draft.location || ""} onChange={e=>setDraft({...draft, location:e.target.value})} /></label>
      <label>Note<textarea rows={4} value={draft.note || ""} onChange={e=>setDraft({...draft, note:e.target.value})} /></label>
      <label>{draft.src || photos[draft.slot] ? "Replace photo (optional)" : "Choose photo"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setFile(e.target.files?.[0] || null)} /></label>
      <button disabled={busy} type="submit">{busy ? "Saving…" : "Save memory"}</button><button disabled={busy} type="button" onClick={()=>setDraft(null)}>Cancel</button>{memories.some(item => item.slot === draft.slot) && <button disabled={busy} type="button" onClick={remove}>Remove memory</button>}
    </form>}
    {message && <p role="status">{message}</p>}
  </section>;
}
