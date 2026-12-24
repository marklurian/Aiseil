"use client";
import { useEffect, useState } from "react";

export async function loadScrapbook(): Promise<Record<string, string>> {
  const response = await fetch("/api/scrapbook", { cache: "no-store" });
  if (response.status === 401) window.location.replace("/");
  if (!response.ok) throw new Error("Could not load the scrapbook");
  return response.json();
}

export function useSitePhotos() {
  return useSitePhotosState().photos;
}

export function useSitePhotosState() {
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await loadScrapbook();
        if (active) {
          setPhotos(data);
          setStatus("ready");
        }
      } catch {
        if (active) setStatus("error");
      }
    }
    void load();
    return () => { active = false; };
  }, [attempt]);
  return {
    photos,
    status,
    retry: () => { setStatus("loading"); setAttempt((current) => current + 1); },
  };
}
