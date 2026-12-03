"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { frameUrl, position, readFrame } from "@/lib/photoFrame";

type Props = {
  label: string;
  value: string;
  story: boolean;
  close: () => void;
  save: (value: string) => Promise<void>;
};

export default function PhotoFramer({ label, value, story, close, save }: Props) {
  const { src, frame: original } = readFrame(value);
  const [frame, setFrame] = useState(original);
  const [phone, setPhone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ id: number; left: number; top: number; x: number; y: number } | null>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);

  function start(event: PointerEvent<HTMLImageElement>) {
    if (!event.isPrimary || event.button !== 0 || saving || frame.fit !== "cover") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, left: event.clientX, top: event.clientY, x: frame.x, y: frame.y };
  }

  function move(event: PointerEvent<HTMLImageElement>) {
    const origin = drag.current;
    if (!origin || origin.id !== event.pointerId) return;
    const img = event.currentTarget;
    if (!img.naturalWidth) return;
    const { width, height } = img.getBoundingClientRect();
    const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
    function offset(start: number, distance: number, overflow: number) {
      return overflow < 1 ? start : Math.min(100, Math.max(0, start - distance * 100 / overflow));
    }
    setFrame({ fit: "cover",
      x: offset(origin.x, event.clientX - origin.left, img.naturalWidth * scale - width),
      y: offset(origin.y, event.clientY - origin.top, img.naturalHeight * scale - height),
    });
  }

  async function commit() {
    setSaving(true);
    try { await save(frameUrl(src, frame)); close(); }
    catch (failure) { setError(failure instanceof Error ? failure.message : "Could not save framing. Try again."); setSaving(false); }
  }

  return <dialog ref={dialog} className="frame-dialog" aria-labelledby="frame-title" onCancel={e => { e.preventDefault(); if (!saving) close(); }}>
    <h2 id="frame-title">Frame {label.toLowerCase()}</h2>
    <p>Drag the photo until both faces are visible, or choose “Show whole photo”.</p>
    <fieldset disabled={saving}>
      {story && <label>Preview <select value={phone ? "phone" : "wide"} onChange={e => setPhone(e.target.value === "phone")}><option value="wide">Wide screen</option><option value="phone">Phone screen</option></select></label>}
      <div className="frame-preview" style={{ aspectRatio: story ? phone ? "9 / 16" : "16 / 9" : "4 / 3", maxWidth: story && phone ? "min(100%, 26vh)" : undefined }}>
        <img src={src} alt={label} draggable={false} style={{ objectFit: frame.fit, objectPosition: position(frame) }}
          onPointerDown={start} onPointerMove={move} onLostPointerCapture={() => { drag.current = null; }} />
      </div>
      <label><input type="checkbox" checked={frame.fit === "contain"} onChange={e => setFrame({ ...frame, fit: e.target.checked ? "contain" : "cover" })} /> Show whole photo</label>
      {frame.fit === "cover" && <div className="frame-sliders">{(["x", "y"] as const).map(axis => <label key={axis}>{axis === "x" ? "Horizontal" : "Vertical"}<input type="range" min="0" max="100" value={frame[axis]} onChange={e => setFrame({ ...frame, [axis]: Number(e.target.value) })} /></label>)}</div>}
      <div className="frame-actions"><button onClick={close}>Cancel</button><button onClick={commit}>{saving ? "Saving…" : "Save framing"}</button></div>
    </fieldset>
    {error && <p role="alert">{error}</p>}
  </dialog>;
}
