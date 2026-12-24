export type PhotoFrame = { x: number; y: number; fit: "cover" | "contain" };

export function photoPath(path: string) {
  return "/api/photos/" + path.split("/").map(encodeURIComponent).join("/");
}

export function previewPhoto(src: string, size: "story" | "card") {
  return src.startsWith("/api/photos/") ? src + "?size=" + size : src;
}

// The fragment stores framing beside the existing URL without changing the storage object.
export function readFrame(value: string) {
  const match = /#frame=(\d{1,3}),(\d{1,3}),(cover|contain)$/.exec(value);
  const frame: PhotoFrame = match ? {
    x: Math.min(100, Number(match[1])),
    y: Math.min(100, Number(match[2])),
    fit: match[3] === "contain" ? "contain" : "cover",
  } : { x: 50, y: 50, fit: "cover" };
  const raw = match ? value.slice(0, match.index) : value;
  // Keep the original database values intact for existing crop updates.
  const legacy = process.env.NEXT_PUBLIC_SUPABASE_URL + "/storage/v1/object/public/site-photos/";
  const src = raw.startsWith(legacy) ? "/api/photos/" + raw.slice(legacy.length) : raw;
  return { src, frame };
}

export function frameUrl(value: string, frame: PhotoFrame) {
  return readFrame(value).src + "#frame=" + [Math.round(frame.x), Math.round(frame.y), frame.fit].join(",");
}

export function position(frame: PhotoFrame) {
  return frame.x + "% " + frame.y + "%";
}
