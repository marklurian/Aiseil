import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { lifetime, matches, sessionToken } from "@/lib/access";
import { privateReader } from "@/lib/privateReader";

export async function POST(request: Request) {
  const fail = (reason: string) => NextResponse.redirect(new URL("/?" + reason + "=1", request.url), 303);
  const secret = process.env.SCRAPBOOK_SESSION_SECRET;
  const token = sessionToken();
  if (!secret || !token) return fail("unavailable");
  const address = request.headers.get("x-vercel-forwarded-for") ?? "local";
  const client = createHmac("sha256", secret).update("unlock-ip:" + address).digest("hex");
  const { data, error } = await privateReader().rpc("scrapbook_try", { client });
  if (error) return fail("unavailable");
  if (data !== true) return fail("slow");
  const form = await request.formData();
  if (!matches(String(form.get("password") || ""), process.env.SCRAPBOOK_PASSWORD || "")) return fail("incorrect");
  const response = NextResponse.redirect(new URL("/", request.url), 303);
  response.cookies.set("scrapbook_access", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: lifetime });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
