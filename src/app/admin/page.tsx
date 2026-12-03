"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { readFrame, position } from "@/lib/photoFrame";
import MemoryEditor from "@/components/MemoryEditor";
import { useMemories } from "@/lib/useMemories";
import PhotoFramer from "@/components/PhotoFramer";
import { useSitePhotos } from "@/lib/sitePhotos";
import type { Session } from "@supabase/supabase-js";

const slots = [
  ...Array.from({ length: 7 }, (_, i) => ({ id: `story-${i + 1}`, label: `Story photo ${i + 1}`, fallback: `/memory${i + 1}.jpg` })),
  ...["sunset_beach", "cafe_date", "stargazing", "cherry_blossom", "autumn_walk", "road_trip"].map((name, i) => ({ id: `gallery-${i + 1}`, label: `Gallery photo ${i + 1}`, fallback: `/memories/${name}.jpg` })),
];
export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [message, setMessage] = useState(""); const [busy, setBusy] = useState("");
  const [editing, setEditing] = useState<typeof slots[number] | null>(null);
  const photos = useSitePhotos(); const [updates, setUpdates] = useState<Record<string,string>>({});
  const allPhotos = { ...photos, ...updates };
  const memories = useMemories(allPhotos);
  const photoSlots = [...slots, ...memories.filter(memory => !slots.some(slot => slot.id === memory.slot)).map(memory => ({ id: memory.slot, label: memory.caption || "Gallery photo", fallback: memory.src }))];
  useEffect(() => {
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const {data: {subscription}} = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => subscription.unsubscribe();
  }, []);
  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setMessage("");
    const {error} = await supabase.auth.signInWithPassword({email,password});
    if (error) setMessage(error.message);
  }
  async function upload(slot: string, file?: File) {
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) { setMessage('Choose a JPEG, PNG, or WebP image under 10 MB.'); return; }
    setBusy(slot); setMessage("");
    const path = `${slot}/${crypto.randomUUID()}`;
    const {error: uploadError} = await supabase.storage.from('site-photos').upload(path, file, {contentType:file.type, cacheControl:'3600'});
    if (uploadError) { setMessage(uploadError.message); setBusy(''); return; }
    const url = supabase.storage.from('site-photos').getPublicUrl(path).data.publicUrl;
    const {error} = await supabase.from('site_photos').upsert({slot,url,updated_at:new Date().toISOString()});
    if (error) setMessage(error.message); else { setUpdates(prev => ({...prev,[slot]:url})); setMessage('Photo updated.'); }
    setBusy('');
  }
  async function saveFrame(url: string) {
    if (!editing) return;
    const slot = editing.id;
    const previous = updates[slot] || photos[slot];
    const row = {slot, url, updated_at: new Date().toISOString()};
    const result = previous
      ? await supabase.from("site_photos").update(row).eq("slot", slot).eq("url", previous).select("slot").single()
      : await supabase.from("site_photos").insert(row);
    if (result.error) throw new Error("Could not save. Refresh to load the latest photo and check your admin access.");
    setUpdates(current => ({...current, [slot]: url}));
    setMessage("Framing saved.");
  }
  return <main className="admin-page"><header><Link href="/">← Back to scrapbook</Link><h1>Photo studio</h1><p>Give your favorite moments a place in your story.</p></header>
    {!session ? <form className="admin-login" onSubmit={signIn}><h2>Admin sign in</h2><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></label><button type="submit">Sign in</button></form> : <><div className="admin-toolbar"><p>Choose a photo to replace each image. JPEG, PNG or WebP, up to 10 MB.</p><button onClick={()=>supabase.auth.signOut()}>Sign out</button></div><MemoryEditor photos={allPhotos} onChanged={(slot, value)=>setUpdates(current => ({...current, [slot]: value}))} /><div className="admin-grid">{photoSlots.map(slot=>{
      const {src, frame} = readFrame(updates[slot.id] || photos[slot.id] || slot.fallback);
      return <article key={slot.id}><img src={src} style={{objectFit:frame.fit,objectPosition:position(frame)}} alt={slot.label} /><h2>{slot.label}</h2><label className="admin-upload">{busy === slot.id ? 'Uploading…' : 'Replace photo'}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={!!busy} onChange={e=>{upload(slot.id,e.target.files?.[0]); e.target.value='';}} /></label> <button disabled={!!busy} onClick={()=>setEditing(slot)}>Adjust framing</button></article>})}</div></>}
    {editing && session && <PhotoFramer label={editing.label} story={editing.id.startsWith("story-")} value={updates[editing.id] || photos[editing.id] || editing.fallback} close={()=>setEditing(null)} save={saveFrame} />}
    {message && <p role="status" className="admin-message">{message}</p>}
  </main>;
}
