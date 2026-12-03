"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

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
        const { data, error } = await supabase.from("site_photos").select("slot,url");
        if (error) throw error;
        if (active) {
          setPhotos(Object.fromEntries((data ?? []).map((row) => [row.slot, row.url])));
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
