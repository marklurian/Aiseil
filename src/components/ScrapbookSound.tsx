"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { usePathname } from "next/navigation";
import { useHydrated } from "@/lib/useHydrated";
import styles from "./ScrapbookSound.module.css";

const preference = "aiseil-muted";
type Cue = "chime" | "shutter";
const SoundContext = createContext<{
  muted: boolean;
  toggle: () => void;
  playCue: (cue: Cue) => void;
  soften: (value: boolean) => void;
} | null>(null);

export function useScrapbookSound() {
  const sound = useContext(SoundContext);
  if (!sound) throw new Error("Missing ScrapbookSound provider");
  return sound;
}

export default function ScrapbookSound({ children }: { children: React.ReactNode }) {
  const music = useRef<HTMLAudioElement>(null);
  const chime = useRef<HTMLAudioElement>(null);
  const shutter = useRef<HTMLAudioElement>(null);
  const [muted, setMuted] = useState(() => {
    try { return localStorage.getItem(preference) === "yes"; } catch { return false; }
  });
  const silent = useRef(muted);
  const started = useRef(false);
  const inStudio = usePathname() === "/admin";
  const soften = useCallback((value: boolean) => {
    if (music.current) music.current.volume = value ? 0.22 : 1;
  }, []);

  const pause = useCallback(() => {
    music.current?.pause();
    chime.current?.pause();
    shutter.current?.pause();
  }, []);

  const startMusic = useCallback(() => {
    const track = music.current;
    if (inStudio || silent.current || document.hidden || !track?.paused) return;
    started.current = true;
    // A browser can require a fresh gesture after switching tabs.
    void track.play().catch(() => {});
  }, [inStudio]);

  const applyMute = useCallback((value: boolean) => {
    // Also read this ref during an in-progress four-shot countdown.
    silent.current = value;
    setMuted(value);
    if (value) pause();
  }, [pause]);

  useEffect(() => {
    if (inStudio) {
      pause();
      return;
    }
    function interact(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest("[data-sound-toggle]")) return;
      startMusic();
    }
    function visibility() {
      if (document.hidden) pause();
      else if (started.current) startMusic();
    }
    function sync(event: StorageEvent) {
      if (event.key === preference) applyMute(event.newValue === "yes");
      if (event.key === "aiseil-lock") window.location.replace("/");
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    document.addEventListener("click", interact, true);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", restore);
    return () => {
      document.removeEventListener("click", interact, true);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", restore);
    };
  }, [applyMute, inStudio, pause, startMusic]);

  function toggle() {
    const next = !silent.current;
    applyMute(next);
    try { localStorage.setItem(preference, next ? "yes" : "no"); } catch {}
    if (!next) startMusic();
  }

  const playCue = useCallback((cue: Cue) => {
    const clip = cue === "chime" ? chime.current : shutter.current;
    if (!clip || silent.current || document.hidden) return;
    clip.currentTime = 0;
    void clip.play().catch(() => {});
  }, []);

  return (
    <SoundContext.Provider value={{ muted, toggle, playCue, soften }}>
      <audio ref={music} src="/audio/winter.mp3" loop preload="metadata" />
      <audio ref={chime} src="/audio/chime.mp3" preload="auto" />
      <audio ref={shutter} src="/audio/shutter.mp3" preload="auto" />
      {children}
    </SoundContext.Provider>
  );
}

export function SoundButton({ intro = false }: { intro?: boolean }) {
  const { muted, toggle } = useScrapbookSound();
  const hydrated = useHydrated();
  if (!hydrated) return null;
  const label = muted ? "Unmute sound" : "Mute sound";
  return (
    <button
      type="button"
      data-sound-toggle
      className={intro ? styles.intro : styles.nav}
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {muted ? <VolumeX size={17} aria-hidden /> : <Volume2 size={17} aria-hidden />}
      {intro && <span>Sound {muted ? "off" : "on"}</span>}
    </button>
  );
}
