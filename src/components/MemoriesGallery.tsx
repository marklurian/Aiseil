"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Heart,
  X,
  Calendar,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { readFrame, position, previewPhoto } from "@/lib/photoFrame";
import { useMemories, type Memory } from "@/lib/useMemories";
import type { useSitePhotosState } from "@/lib/sitePhotos";
import { useGiftMode } from "./GiftMode";
import MomentDialog from "@/components/MomentDialog";

type Props = ReturnType<typeof useSitePhotosState> & {
  onChange: (changes: Record<string, string>) => void;
};
export default function MemoriesGallery({ photos, status, retry, onChange }: Props) {
  const { editing: canEdit } = useGiftMode();
  const all = useMemories(photos);
  const [filter,setFilter] = useState("all");
  const [order,setOrder] = useState("album");
  const [back,setBack] = useState(false);
  const touch = useRef<{x:number;y:number}|null>(null);
  const [liked, setLiked] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem("aiseil-favorites") || "{}") ?? {}; }
    catch { return {}; }
  });
  const memories = all.filter(m=>filter==="all" || liked[m.id]);
  const year = (m:Memory)=>Number((m.date || m.createdAt || "").match(/\b(?:19|20)\d{2}\b/)?.[0] || 0);
  if(order==="year") memories.sort((a,b)=>year(b)-year(a));
  if(order==="location") memories.sort((a,b)=>(a.location || "\uffff").localeCompare(b.location || "\uffff"));

  const [editing, setEditing] = useState<Memory | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<Memory | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const index = memories.findIndex(item => item.slot === selected?.slot);
  function turnPage(direction: number) {
    setBack(false);
    setSelected(memories[(index + direction + memories.length) % memories.length]);
    viewer.current?.scrollTo(0, 0);
  }
  useEffect(() => {
    if (selected && !viewer.current?.open) viewer.current?.showModal();
  }, [selected]);
  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = { ...liked, [id]: !liked[id] };
    setLiked(next);
    try { localStorage.setItem("aiseil-favorites", JSON.stringify(next)); } catch {}
  };

  return (
    <section
      id="memories"
      className="mx-auto w-full max-w-5xl scroll-mt-28 pt-10 pb-16 px-2"
      aria-label="Our Memories Gallery"
    >
      {/* ── Section Header ── */}
      <div className="flex flex-col items-center text-center mb-10">
        <p className="chapter-label">Chapter one</p>
        <h2 className="chapter-title">Our memories</h2>
        <div className="moment-gallery-actions">
          {canEdit && <button type="button" className="keepsake-button album-cover" disabled={status !== "ready"} onClick={() => setEditing("new")}>
            Add moments
          </button>}
          <Link href="/photobooth" className="keepsake-button booth-ticket">Take a photo together</Link>
        </div>
        {status==="ready" && <div className="album-sort">
          <button aria-pressed={filter==="all"} onClick={()=>setFilter("all")}>All moments</button>
          <button aria-pressed={filter==="liked"} onClick={()=>setFilter("liked")}>♥ Favorites</button>
          <select aria-label="Sort memories" value={order} onChange={e=>setOrder(e.target.value)}>
            <option value="album">Album order</option><option value="year">Newest year</option><option value="location">Location A–Z</option>
          </select>
        </div>}
        {status==="ready" && !memories.length && <p className="chapter-note">{filter==="liked"?"Tap a heart to save favorites on this device.":"Our first photo goes here."}</p>}
        {notice && <p className="moment-notice" role="status">{notice}</p>}
      </div>

      {/* ── Scattered Masonry Grid ── */}
      {status === "loading" && <p role="status" className="moment-loading">Loading your moments…</p>}
      {status === "error" && <div role="alert" className="moment-loading">
        <p>Couldn’t load your moments. Please check your connection.</p>
        <button type="button" onClick={retry}>Try again</button>
      </div>}
      {status === "ready" && <div className="album-grid">
        {memories.map((item, index) => {
          const { src, frame } = readFrame(photos[item.slot] || item.src);
          const isLiked = liked[item.id];
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: Math.min(index * 0.08, 0.32), duration: 0.5 }}
              className={"album-item"+(item.source==="photobooth"?" album-print":"")}
            >
              <div
                className={`relative group rounded-2xl bg-white dark:bg-neutral-900 transition-transform duration-300 ${item.rotation} hover:rotate-0 focus-within:rotate-0`}
                style={{
                  padding: "12px 12px 10px",
                  border: "1px solid rgba(244, 114, 182, 0.32)",
                  boxShadow:
                    "0 14px 36px rgba(244, 114, 182, 0.16), 0 4px 14px rgba(0, 0, 0, 0.06)",
                }}
              >
                {/* Washi Tape Strip on Top */}
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 rounded-xs pointer-events-none z-10"
                  style={{
                    background: item.tapeColor,
                    borderLeft: "2px dashed rgba(0,0,0,0.12)",
                    borderRight: "2px dashed rgba(0,0,0,0.12)",
                    boxShadow: "0 2px 5px rgba(0,0,0,0.06)",
                    transform: "rotate(-1deg)",
                  }}
                />

                {/* Photo Container */}
                <div className="relative w-full rounded-xl overflow-hidden aspect-[4/3] bg-pink-50/50">
                  <button className="moment-photo-open" type="button"
                    aria-label={`View ${item.caption}`} onClick={() => { setBack(false); setSelected(item); }}>
                    <img src={previewPhoto(src, "card")} alt="" style={{ objectPosition: position(frame), objectFit: frame.fit }}
                      className="w-full h-full" loading="lazy" />
                  </button>
                  <div className="moment-photo-actions">
                    <span className="moment-view-label" aria-hidden="true">View memory</span>
                    {canEdit && <button type="button" className="moment-edit-tab"
                      aria-label={`Edit ${item.caption}`} onClick={() => setEditing(item)}>
                      Edit
                    </button>}
                  </div>

                  {/* Little Heart Like Badge */}
                  <button
                    type="button"
                    onClick={(e) => toggleLike(item.id, e)}
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/80 dark:bg-neutral-800/80 backdrop-blur-md flex items-center justify-center shadow-xs transition-transform active:scale-80 hover:scale-110"
                    aria-label={isLiked ? "Unlike memory" : "Like memory"}
                    aria-pressed={!!isLiked}
                  >
                    <Heart
                      size={13}
                      className={
                        isLiked
                          ? "liked-heart text-rose-500 fill-rose-500"
                          : "text-neutral-400 dark:text-neutral-500"
                      }
                    />
                  </button>
                </div>

                {/* Polaroid Chin: Handwritten Caption & Date */}
                <div className="mt-3 px-1 flex flex-col">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3
                      className="text-base font-bold tracking-tight text-neutral-800 dark:text-neutral-100"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      {item.caption}
                    </h3>
                    <span className="text-xs font-medium text-rose-800 dark:text-rose-200 text-right">
                      {item.date}
                    </span>
                  </div>

                  {item.location && (
                    <div className="flex items-center gap-1 text-xs text-neutral-600 dark:text-neutral-300 mt-0.5">
                      <MapPin size={10} />
                      <span>{item.location}</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>}

      {/* ── Fullscreen Polaroid Modal ── */}
        {selected && (
          <dialog ref={viewer} className="memory-viewer" aria-label="Memory viewer"
            onTouchStart={event=>{ const p=event.touches[0]; touch.current=event.touches.length===1?{x:p.clientX,y:p.clientY}:null; }}
            onTouchEnd={event=>{
              const start=touch.current;
              touch.current=null;
              if(!start || memories.length<2) return;
              const dx=event.changedTouches[0].clientX-start.x;
              const dy=event.changedTouches[0].clientY-start.y;
              if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6) turnPage(dx<0?1:-1);
            }}
            onCancel={() => setSelected(null)}
            onKeyDown={event => {
              if (event.key === "ArrowLeft") turnPage(-1);
              if (event.key === "ArrowRight") turnPage(1);
            }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, rotate: -2 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 280 }}
              className="relative w-full bg-white dark:bg-neutral-900 rounded-xl p-4 sm:p-6 flex flex-col"
              onClick={(e) => e.stopPropagation()}
              style={{
                border: "1px solid rgba(244, 114, 182, 0.3)",
                boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
              }}
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute top-5 right-5 sm:top-8 sm:right-8 z-10 w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 flex items-center justify-center text-neutral-700 dark:text-neutral-200 transition-colors"
                aria-label="Close memory modal"
              >
                <X size={16} />
              </button>

              {/* Photo */}
              <div className="flip-print" data-back={back}>
                <div className="print-front">
                <img
                  key={selected.slot}
                  src={previewPhoto(readFrame(photos[selected.slot] || selected.src).src, "story")}
                  alt={selected.caption}
                  className="w-full max-h-[55vh] object-contain"
                />
                </div>
                {selected.note && <div aria-hidden={!back} className="print-back"><p>{selected.note}</p><span>♡</span></div>}
              </div>

              {/* Memory Story */}
              <div className="mt-4 flex flex-col gap-1.5 px-1" aria-live="polite">
                <div className="flex items-center justify-between">
                  <h3
                    className="text-xl font-bold text-neutral-900 dark:text-neutral-100"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {selected.caption}
                  </h3>
                  {selected.date && <div className="flex items-center gap-1.5 text-xs text-pink-500 font-semibold">
                    <Calendar size={12} />
                    <span>{selected.date}</span>
                  </div>}
                </div>

                {selected.location && (
                  <p className="text-xs text-neutral-400 flex items-center gap-1">
                    <MapPin size={11} /> {selected.location}
                  </p>
                )}

                {selected.note && <button className="ink-link self-start" onClick={()=>setBack(!back)} aria-pressed={back}>
                  {back?"See photo":"Turn over to read my note"} ↻
                </button>}
              </div>
              {memories.length > 1 && <div className="memory-turn">
                <button type="button" onClick={() => turnPage(-1)}>← Previous</button>
                <span>{index + 1} / {memories.length}</span>
                <button type="button" onClick={() => turnPage(1)}>Next →</button>
              </div>}
            </motion.div>
          </dialog>
        )}
      {editing && (
        <MomentDialog
          memory={editing === "new" ? undefined : editing}
          photo={editing === "new" ? undefined : photos[editing.slot] || editing.src}
          close={() => setEditing(null)}
          onSaved={(rows, message) => {
            setFilter("all");
            onChange(rows);
            setNotice(message);
          }}
        />
      )}
    </section>
  );
}
