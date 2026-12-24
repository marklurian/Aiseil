import { frameUrl, photoPath, type PhotoFrame } from "@/lib/photoFrame";
import { supabase } from "@/lib/supabase";
import type { Memory } from "@/lib/useMemories";

export const photoTypes = ["image/jpeg", "image/png", "image/webp"];
export const photoSizeLimit = 10 * 1024 * 1024;

// Signing in and being allowed to edit are separate. The membership policy
// only exposes the current user's row. Supabase still enforces every write.
export async function editorAccess() {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) return "locked";
  const { data, error } = await supabase.from("site_admins")
    .select("user_id").eq("user_id", session.user.id).maybeSingle();
  if (error) throw error;
  return data ? "ready" : "denied";
}

export function editorAccessError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const { code, statusCode, status } = error as Record<string, unknown>;
  return code === "42501" || code === "PGRST301" || code === "PGRST303"
    || ["401", "403"].includes(String(statusCode ?? status));
}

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
      cacheControl: "0",
    });
    if (error) throw error;
    src = photoPath(path);
  }

  const changes = {
    [memory.slot]: frameUrl(src, photo.frame),
    [`memory-data-${memory.slot}`]: JSON.stringify(memory),
  };
  const updated_at = new Date().toISOString();
  const { error } = await supabase.from("site_photos").upsert(
    Object.entries(changes).map(([slot, url]) => ({ slot, url, updated_at })),
  );
  if (error) throw error;
  return changes;
}

export async function hideMoment(memory: Memory) {
  const slot = `memory-data-${memory.slot}`;
  const value = JSON.stringify({ ...memory, hidden: true });
  const { error } = await supabase.from("site_photos").upsert({
    slot, url: value, updated_at: new Date().toISOString(),
  });
  if (error) throw error;
  return { [slot]: value };
}
