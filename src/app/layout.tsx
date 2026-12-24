import type { Metadata } from "next";
import "./globals.css";
import UnlockCard from "@/components/UnlockCard";
import { scrapbookStep } from "@/lib/access";
import { ThemeProvider } from "@/components/ThemeProvider";
import ScrapbookSound from "@/components/ScrapbookSound";
import { GiftMode } from "@/components/GiftMode";
import "./keepsakes.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false, noarchive: true },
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
  const step = await scrapbookStep();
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
          {step === "open" ? <GiftMode><ScrapbookSound>{children}</ScrapbookSound></GiftMode> : <UnlockCard step={step} />}
        </ThemeProvider>
      </body>
    </html>
  );
}
