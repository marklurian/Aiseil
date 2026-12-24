import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const lifetime = 30 * 24 * 60 * 60;
export function sessionToken(expires = Date.now() + lifetime * 1000) {
  const secret = process.env.SCRAPBOOK_SESSION_SECRET;
  if (!secret || !process.env.SCRAPBOOK_PASSWORD) return "";
  const signature = createHmac("sha256", secret).update(`scrapbook:${expires}:${process.env.SCRAPBOOK_PASSWORD}`).digest("hex");
  return `${expires}.${signature}`;
}

export async function unlocked() {
  const value = (await cookies()).get("scrapbook_access")?.value ?? "";
  const expires = Number(value.split(".")[0]);
  return Number.isSafeInteger(expires) && expires > Date.now() && matches(value, sessionToken(expires));
}
export function matches(value: string, expected: string) {
  const a = Buffer.from(value); const b = Buffer.from(expected);
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}
