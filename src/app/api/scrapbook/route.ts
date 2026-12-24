import { unlocked } from "@/lib/access";
import { deny, privateHeaders, privateReader } from "@/lib/privateReader";

export async function GET() {
  if (!(await unlocked())) return deny();
  const { data, error } = await privateReader().from("site_photos").select("slot,url");
  if (error || !data.length) return deny(503);
  return Response.json(Object.fromEntries(data.map(row => [row.slot, row.url])), { headers: privateHeaders });
}
