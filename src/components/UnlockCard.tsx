"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Question } from "@/lib/access";
import style from "./UnlockCard.module.css";

const prompts = {
  password: {
    eyebrow: "A little place for us", title: "For my babi,", accent: "always",
    message: "Enter mo password. Alam mo yan.", button: "Open our scrapbook",
    retry: "Try again, babi. Check the capital letters.",
  },
  drink: {
    eyebrow: "A little quiz · 1 of 2", title: "Mika's Favorite", accent: "Drink:",
    message: "Akala mo tapos na, babi? Hehe.", button: "Final answer ko na",
    retry: "Hala, anong inorder mo? Cold drink siya, babi. Try ulit!",
  },
  color: {
    eyebrow: "A little quiz · 2 of 2", title: "Mika's Favorite", accent: "Color:",
    message: "Last na ’to, promise. Muwah~~", button: "Open our scrapbook",
    retry: "Ay, mali! Isipin mo ’yung mga sakura natin.",
  },
};

function SealArt({ step }: { step: Question }) {
  if (step === "password") return <>M &amp; A</>;
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {step === "drink" ? <>
        <path d="M11 15h26l-4 26H15zM9 15h30M13 11h22M25 11l3-7h8M13 21q5-3 11 0t11 0"/>
        <path fill="currentColor" stroke="none" d="M24 36c-13-8-4-14 0-9 4-5 13 1 0 9Z"/>
      </> : <>
        <path d="M39 27C47 26 43 6 25 6a18 18 0 1 0 0 36c9 0 5-6 4-9-1-4 3-6 10-6Z"/>
        <g fill="currentColor" stroke="none">
          <circle cx="14" cy="23" r="3"/><circle cx="20" cy="14" r="3"/>
          <circle cx="31" cy="14" r="3"/><circle cx="37" cy="21" r="2.5"/>
          <path d="M20 37c-12-7-4-12 0-8 4-4 12 1 0 8Z"/>
        </g>
      </>}
    </svg>
  );
}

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

export default function UnlockCard({ step }: { step: Question }) {
  const prompt = prompts[step];
  const quiz = step !== "password";
  const query = useSearchParams();
  const [show, setShow] = useState(false);
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    if (query.has("locked")) {
      try { localStorage.setItem("aiseil-lock", String(Date.now())); } catch {}
    }
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
      else setOpening(false);
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, [query]);
  const error = query.has("incorrect") ? prompt.retry
    : query.has("expired") ? "Let’s start over, babi. Enter the password again."
    : query.has("slow") ? "Too many tries. Please wait a few minutes."
    : query.has("unavailable") ? "We couldn’t open the scrapbook. Please try again shortly." : "";

  return (
    <main className={style.screen}>
      <div className={style.stars} aria-hidden="true">
        {Array.from({ length: 45 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37.3 + 2) % 100}%`, top: `${(i * 61.8 + 4) % 100}%`, animationDelay: `-${i * .72}s` }} />
        ))}
      </div>
      <div className={`${style.letter} ${quiz ? style.quiz : ""}`}>
        <div className={style.seal} aria-hidden="true"><Sprig /><span><SealArt step={step} /></span><Sprig /></div>
        <p className={style.eyebrow}>{prompt.eyebrow}</p>
        <h1 id="question">{prompt.title} <em>{prompt.accent}</em></h1>
        <p>{prompt.message}</p>
        <form action="/api/unlock" method="post" onSubmit={() => setOpening(true)}>
          <input type="hidden" name="step" value={step} />
          <label htmlFor="password">{quiz ? "Your answer" : "Password"}</label>
          <div className={style.input}>
            <input id="password" name="password" type={show ? "text" : "password"} required maxLength={128}
              aria-describedby={error ? "feedback" : quiz ? "question" : "hint"}
              aria-invalid={query.has("incorrect")} autoComplete={quiz ? "off" : "current-password"}
              autoCapitalize="none" spellCheck={false} />
            <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
          </div>
          {!quiz && <p id="hint" className={style.hint}>Hint: You want to live here</p>}
          {error && <p id="feedback" role="alert">{error}</p>}
          <button className={style.open} type="submit" disabled={opening}>
            {opening ? "Sandali lang…" : prompt.button} <span aria-hidden="true">→</span>
          </button>
        </form>
      </div>
    </main>
  );
}
