import sharp from "sharp";
import { unlocked } from "@/lib/access";
import { deny, privateHeaders, privateReader } from "@/lib/privateReader";

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!(await unlocked())) return deny();
  const { path } = await params;
  // Use only paths created by the two upload forms. Never proxy an arbitrary URL.
  if (path.length !== 2 || !/^(story|gallery)-[a-zA-Z0-9-]+$/.test(path[0]) ||
      !/^[a-zA-Z0-9_-]+(?:\.(?:jpg|jpeg|png|webp))?$/i.test(path[1])) return deny(404);

  const { data, error } = await privateReader().storage.from("site-photos").download(path.join("/"));
  if (error || !data || !["image/jpeg", "image/png", "image/webp"].includes(data.type)) return deny(404);
  const size = new URL(request.url).searchParams.get("size");
  if (size === "card" || size === "story") {
    const edge = size === "card" ? 900 : 1920;
    try {
      const image = await sharp(await data.arrayBuffer(), { limitInputPixels: 60000000 })
        .rotate().resize(edge, edge, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 84 }).toBuffer();
      return new Response(new Uint8Array(image), {
        headers: { ...privateHeaders, "Content-Type": "image/webp" },
      });
    } catch {
      // Keep the original viewable if this device's photo can't be resized.
    }
  }
  return new Response(data.stream(), { headers: { ...privateHeaders, "Content-Type": data.type } });
}
