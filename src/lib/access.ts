import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export type Question = "password" | "drink" | "color";
type Progress = "drink" | "color" | "open";

// Keep the answers out of the public repository and browser bundle.
// Recompute with answerTag when changing the answers or rotating the session secret.
const answerTags = {
  drink: "15f95f66537146fd1836209d67df881dcad612f591f0286351b57a2aef18958f",
  color: "738e45a4ea2e2b99a9de27c9aa2a9617b68b92adf2eeee0910693d771fab7632",
};

function normalizeAnswer(answer: string) {
  return answer.trim().replace(/\s+/g, " ").toLowerCase();
}

function answerTag(step: "drink" | "color", answer: string) {
  return createHmac("sha256", process.env.SCRAPBOOK_SESSION_SECRET!)
    .update(`aiseil-answer:${step}:${normalizeAnswer(answer)}`).digest("hex");
}

export function checkAnswer(step: Question, answer: string) {
  if (step === "password") {
    return matches(normalizeAnswer(answer), normalizeAnswer(process.env.SCRAPBOOK_PASSWORD || ""));
  }
  return matches(answerTag(step, answer), answerTags[step]);
}

function signedProgress(step: Progress, expires: number) {
  const secret = process.env.SCRAPBOOK_SESSION_SECRET;
  if (!secret || !process.env.SCRAPBOOK_PASSWORD) return "";
  const payload = `${step}.${expires}`;
  const signature = createHmac("sha256", secret)
    .update(`scrapbook:v2:${payload}:${process.env.SCRAPBOOK_PASSWORD}`).digest("hex");
  return `${payload}.${signature}`;
}

export function progressCookie(step: Progress) {
  const maxAge = step === "open" ? 30 * 24 * 60 * 60 : 15 * 60;
  return {
    name: "scrapbook_access", value: signedProgress(step, Date.now() + maxAge * 1000),
    httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production",
    path: "/", maxAge,
  };
}

export async function scrapbookStep(): Promise<Question | "open"> {
  const value = (await cookies()).get("scrapbook_access")?.value ?? "";
  const [step, timestamp] = value.split(".");
  if (step !== "drink" && step !== "color" && step !== "open") return "password";
  const expires = Number(timestamp);
  if (!Number.isSafeInteger(expires) || expires <= Date.now()) return "password";
  return matches(value, signedProgress(step, expires)) ? step : "password";
}

export async function unlocked() {
  return (await scrapbookStep()) === "open";
}

function matches(value: string, expected: string) {
  const a = Buffer.from(value); const b = Buffer.from(expected);
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}
