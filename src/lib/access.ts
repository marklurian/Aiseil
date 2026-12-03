import { createHmac, timingSafeEqual } from "node:crypto";

export function sessionToken() {
  const secret = process.env.SCRAPBOOK_SESSION_SECRET;
  if (!secret || !process.env.SCRAPBOOK_PASSWORD) return "";
  return createHmac("sha256", secret).update(`scrapbook:${process.env.SCRAPBOOK_PASSWORD}`).digest("hex");
}
export function matches(value: string, expected: string) {
  const a = Buffer.from(value); const b = Buffer.from(expected);
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}
