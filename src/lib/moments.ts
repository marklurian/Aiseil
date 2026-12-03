import { frameUrl, type PhotoFrame } from "@/lib/photoFrame";
import { supabase } from "@/lib/supabase";
import type { Memory } from "@/lib/useMemories";

export const photoTypes = ["image/jpeg", "image/png", "image/webp"];
export const photoSizeLimit = 10 * 1024 * 1024;

export async function saveMoment(
  memory: Memory,
  photo: { file?: File; src: string; frame: PhotoFrame },
) {
  let src = photo.src;
  if (photo.file) {
    const bucket = supabase.storage.from("site-photos");
    const path = `${memory.slot}/${crypto.randomUUID()}`;
    const { error } = await bucket.upload(path, photo.file, {
      contentType: photo.file.type,
      cacheControl: "3600",
    });
    if (error) throw new Error(error.message);
    src = bucket.getPublicUrl(path).data.publicUrl;
  }

  const changes = {
    [memory.slot]: frameUrl(src, photo.frame),
    [`memory-data-${memory.slot}`]: JSON.stringify(memory),
  };
  const updated_at = new Date().toISOString();
  const { error } = await supabase.from("site_photos").upsert(
    Object.entries(changes).map(([slot, url]) => ({ slot, url, updated_at })),
  );
  if (error) throw new Error(error.message);
  return changes;
}

export async function hideMoment(memory: Memory) {
  const slot = `memory-data-${memory.slot}`;
  const value = JSON.stringify({ ...memory, hidden: true });
  const { error } = await supabase.from("site_photos").upsert({
    slot, url: value, updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  return { [slot]: value };
}
