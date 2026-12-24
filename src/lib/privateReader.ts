import "server-only";
import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
};

export function deny(status = 401) {
  return new Response(null, { status, headers: privateHeaders });
}

// Supabase verifies the digest of this header. It is separate from the cookie,
// never sent to the browser, and has no write or service-role permissions.
export function privateReader() {
  const secret = process.env.SCRAPBOOK_SESSION_SECRET;
  if (!secret) throw new Error("Missing server configuration");
  const reader = createHmac("sha256", secret).update("aiseil-storage-reader-v1").digest("hex");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      headers: { "x-aiseil-reader": reader },
      fetch: (url, init) => fetch(url, { ...init, cache: "no-store", redirect: "error" }),
    },
  });
}
