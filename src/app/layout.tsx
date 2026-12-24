import type { Metadata } from "next";
import "./globals.css";
import { cookies } from "next/headers";
import { matches, sessionToken } from "@/lib/access";
import { ThemeProvider } from "@/components/ThemeProvider";
import ScrapbookSound from "@/components/ScrapbookSound";

export const metadata: Metadata = {
  title: "Aiseil — Our Relationship Scrapbook",
  description:
    "A private scrapbook to capture every shared moment, memory, and milestone together.",
  keywords: ["relationship", "scrapbook", "memories", "love", "couple"],
  openGraph: {
    title: "Aiseil — Our Relationship Scrapbook",
    description: "A private scrapbook to capture every shared moment together.",
    type: "website",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const unlocked = matches((await cookies()).get("scrapbook_access")?.value || "", sessionToken());
  return (
    <html lang="en" className="h-full scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col antialiased">
        <ThemeProvider>
          {unlocked ? <ScrapbookSound>{children}</ScrapbookSound> : (
            <main className="unlock-screen">
              <div className="unlock-card">
                <p className="unlock-eyebrow">A little place for us</p>
                <h1>For my babi, always</h1>
                <p>Enter mo password. Alam mo yan.</p>
                <form action="/api/unlock" method="post">
                  <label htmlFor="password">Password</label>
                  <input id="password" name="password" type="password" required autoComplete="current-password" />
                  <button type="submit">Open our scrapbook</button>
                </form>
                <p className="unlock-hint">Hint: You want to live here</p>
              </div>
            </main>
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
