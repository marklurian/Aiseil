"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  X,
  Calendar,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { readFrame, position } from "@/lib/photoFrame";
import { useMemories, type Memory } from "@/lib/useMemories";
import { useSitePhotosState } from "@/lib/sitePhotos";
import MomentDialog from "@/components/MomentDialog";

export default function MemoriesGallery() {
  const { photos: savedPhotos, status, retry } = useSitePhotosState();
  const [changes, setChanges] = useState<Record<string, string>>({});
  const photos = { ...savedPhotos, ...changes };
  const memories = useMemories(photos);
  const [editing, setEditing] = useState<Memory | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<Memory | null>(null);
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="memories"
      className="mx-auto w-full max-w-5xl scroll-mt-24 pt-10 pb-20 px-2"
      aria-label="Our Memories Gallery"
    >
      {/* ── Section Header ── */}
      <div className="flex flex-col items-center text-center mb-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-widest mb-3"
          style={{
            background: "var(--bg-tag)",
            border: "1px solid var(--border-glass)",
            color: "var(--text-label)",
          }}
        >

          Polaroid Collection

        </motion.div>

        <h2
          className="text-3xl sm:text-4xl font-bold tracking-tight"
          style={{
            fontFamily: "'Playfair Display', serif",
            color: "var(--text-heading)",
          }}
        >
          Moments Frozen in Time
        </h2>
        <p
          className="mt-2 text-xs sm:text-sm font-light max-w-md"
          style={{ color: "var(--text-muted)" }}
        >
          Scattered polaroids from our favorite dates, sunny mornings, and late-night adventures together.
        </p>

        <div className="moment-gallery-actions">
          <button type="button" className="keepsake-button album-cover" disabled={status !== "ready"} onClick={() => setEditing("new")}>
            Add moments
          </button>
          <Link href="/photobooth" className="keepsake-button booth-ticket">Take a photo together</Link>
        </div>
        {notice && <p className="moment-notice" role="status">{notice}</p>}
      </div>

      {/* ── Scattered Masonry Grid ── */}
      {status === "loading" && <p role="status" className="moment-loading">Loading your moments…</p>}
      {status === "error" && <div role="alert" className="moment-loading">
        <p>Couldn’t load your moments. Please check your connection.</p>
        <button type="button" onClick={retry}>Try again</button>
      </div>}
      {status === "ready" && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-9 pt-3">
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
              className="break-inside-avoid"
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
                    transform: "translateX(-50%) rotate(-1deg)",
                  }}
                />

                {/* Photo Container */}
                <div className="relative w-full rounded-xl overflow-hidden aspect-[4/3] bg-pink-50/50">
                  <button className="moment-photo-open" type="button"
                    aria-label={`View ${item.caption}`} onClick={() => setSelected(item)}>
                    <img src={src} alt="" style={{ objectPosition: position(frame), objectFit: frame.fit }}
                      className="w-full h-full" loading="lazy" />
                  </button>
                  <div className="moment-photo-actions">
                    <span className="moment-view-label" aria-hidden="true">View memory</span>
                    <button type="button" className="moment-edit-tab"
                      aria-label={`Edit ${item.caption}`} onClick={() => setEditing(item)}>
                      Edit
                    </button>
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
                    <span className="text-[10px] font-medium text-pink-500/80 dark:text-pink-400/80 flex-shrink-0">
                      {item.date}
                    </span>
                  </div>

                  {item.location && (
                    <div className="flex items-center gap-1 text-[10.5px] text-neutral-400 dark:text-neutral-500 mt-0.5">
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
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, rotate: -2 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 280 }}
              className="relative max-w-xl w-full bg-white dark:bg-neutral-900 rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col overflow-hidden"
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
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 flex items-center justify-center text-neutral-700 dark:text-neutral-200 transition-colors"
                aria-label="Close memory modal"
              >
                <X size={16} />
              </button>

              {/* Photo */}
              <div className="w-full rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 shadow-inner">
                <img
                  src={readFrame(photos[selected.slot] || selected.src).src}
                  alt={selected.caption}
                  className="w-full max-h-[58vh] object-contain"
                />
              </div>

              {/* Memory Story */}
              <div className="mt-4 flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between">
                  <h3
                    className="text-xl font-bold text-neutral-900 dark:text-neutral-100"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {selected.caption}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-pink-500 font-semibold">
                    <Calendar size={12} />
                    <span>{selected.date}</span>
                  </div>
                </div>

                {selected.location && (
                  <p className="text-xs text-neutral-400 flex items-center gap-1">
                    <MapPin size={11} /> {selected.location}
                  </p>
                )}

                {selected.note && (
                  <p className="mt-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 italic leading-relaxed border-l-2 border-pink-400 pl-3 py-0.5">
                    &ldquo;{selected.note}&rdquo;
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {editing && (
        <MomentDialog
          memory={editing === "new" ? undefined : editing}
          photo={editing === "new" ? undefined : photos[editing.slot] || editing.src}
          close={() => setEditing(null)}
          onSaved={(rows, message) => {
            setChanges((current) => ({ ...current, ...rows }));
            setNotice(message);
          }}
        />
      )}
    </section>
  );
}
