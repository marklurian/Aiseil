import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { checkAnswer, progressCookie, scrapbookStep } from "@/lib/access";
import { privateReader } from "@/lib/privateReader";

export async function POST(request: Request) {
  function redirect(path: string) {
    const response = NextResponse.redirect(new URL(path, request.url), 303);
    response.headers.set("Cache-Control", "no-store");
    return response;
  }
  const secret = process.env.SCRAPBOOK_SESSION_SECRET;
  if (!secret || !process.env.SCRAPBOOK_PASSWORD) return redirect("/?unavailable=1");
  const step = await scrapbookStep();
  if (step === "open") return redirect("/");
  const form = await request.formData();
  // A stale form (Back, another tab or expired progress) cannot choose the question.
  if ((form.get("step") ?? "password") !== step) return redirect(step === "password" ? "/?expired=1" : "/");
  const address = request.headers.get("x-vercel-forwarded-for") ?? "local";
  const client = createHmac("sha256", secret).update(`unlock-ip:${step}:${address}`).digest("hex");
  const { data, error } = await privateReader().rpc("scrapbook_try", { client });
  if (error) return redirect("/?unavailable=1");
  if (data !== true) return redirect("/?slow=1");
  if (!checkAnswer(step, String(form.get("password") ?? ""))) return redirect("/?incorrect=1");
  const next = { password: "drink", drink: "color", color: "open" } as const;
  const progress = next[step];
  const response = redirect(progress === "open" ? "/" : "/?question=" + progress);
  response.cookies.set(progressCookie(progress));
  return response;
}
