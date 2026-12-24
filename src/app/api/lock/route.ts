import { NextResponse } from "next/server";

export function POST(request: Request) {
  const response = NextResponse.redirect(new URL("/?locked=1", request.url), 303);
  response.cookies.delete("scrapbook_access");
  response.headers.set("Cache-Control", "no-store");
  return response;
}
