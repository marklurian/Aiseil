"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import style from "./UnlockCard.module.css";

function Sprig() {
  return <svg viewBox="0 0 106 44" fill="none" stroke="currentColor" strokeLinecap="round">
    <path d="M103 34Q56 37 4 12M76 32Q55 21 51 3M57 29Q40 37 20 35" />
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} transform={`translate(${16 + i * 6} ${17 + i * 2.2}) rotate(20)`} d="M0 0l-11-9M0 0l-12 6" />
    ))}
    <path d="M64 22 49 16m12 2L60 5m9 22L55 22m-16 12-14 7m25-9-11 8" />
    <g fill="#a5404c" stroke="none"><circle cx="81" cy="26" r="4"/><circle cx="90" cy="23" r="3"/><circle cx="74" cy="38" r="3"/></g>
  </svg>;
}

export default function UnlockCard() {
  const query = useSearchParams();
  const [show, setShow] = useState(false);
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    if (query.has("locked")) {
      try { localStorage.setItem("aiseil-lock", String(Date.now())); } catch {}
    }
    const restore = () => setOpening(false);
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, [query]);
  const error = query.has("incorrect") ? "Try again, babi. Check the capital letters."
    : query.has("slow") ? "Too many tries. Please wait a few minutes."
    : query.has("unavailable") ? "We couldn’t open the scrapbook. Please try again shortly." : "";

  return (
    <main className={style.screen}>
      <div className={style.stars} aria-hidden="true">
        {Array.from({ length: 45 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37.3 + 2) % 100}%`, top: `${(i * 61.8 + 4) % 100}%`, animationDelay: `-${i * .72}s` }} />
        ))}
      </div>
      <div className={style.letter}>
        <div className={style.seal} aria-hidden="true"><Sprig /><span>M &amp; A</span><Sprig /></div>
        <p className={style.eyebrow}>A little place for us</p>
        <h1>For my babi, <em>always</em></h1>
        <p>Enter mo password. Alam mo yan.</p>
        <form action="/api/unlock" method="post" onSubmit={() => setOpening(true)}>
          <label htmlFor="password">Password</label>
          <div className={style.input}>
            <input id="password" name="password" type={show ? "text" : "password"} required
              aria-describedby="hint" aria-invalid={!!error} autoComplete="current-password" />
            <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
          </div>
          <p id="hint" className={style.hint}>Hint: You want to live here</p>
          {error && <p role="alert">{error}</p>}
          <button className={style.open} type="submit" disabled={opening}>
            {opening ? "Opening…" : "Open our scrapbook"} <span aria-hidden="true">→</span>
          </button>
        </form>
      </div>
    </main>
  );
}
