import { NextResponse } from "next/server";
import { matches, sessionToken } from "@/lib/access";

export async function POST(request: Request) {
  const form = await request.formData();
  const password = String(form.get("password") || "");
  if (!matches(password, process.env.SCRAPBOOK_PASSWORD || "") || !sessionToken()) {
    return NextResponse.redirect(new URL("/?incorrect=1", request.url), 303);
  }
  const response = NextResponse.redirect(new URL("/", request.url), 303);
  response.cookies.set("scrapbook_access", sessionToken(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return response;
}
