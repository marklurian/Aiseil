import Image from "next/image";
import Link from "next/link";
import { position, previewPhoto, readFrame } from "@/lib/photoFrame";
import { useMemories } from "@/lib/useMemories";
import TimeVault from "./TimeVault";

type Props = { photos: Record<string, string>; replay: () => void };

export default function ScrapbookCover({ photos, replay }: Props) {
  const pictures = useMemories(photos)
    .filter(memory => photos[memory.slot] && memory.source !== "photobooth")
    .sort((a, b) => Number(b.slot === "gallery-3") - Number(a.slot === "gallery-3"))
    .slice(0, 2).reverse();
  return (
    <>
      <section className="album-cover-page" aria-labelledby="hero-heading">
        <div className="cover-copy">
          <p className="chapter-label">A Christmas gift for Aiseil</p>
          <h1 id="hero-heading">Every moment <em>with you</em></h1>
          <p className="cover-letter">A little place for our favorite memories, and all the ones we have yet to make.</p>
          <div className="cover-links">
            <a className="keepsake-button album-cover" href="#memories">Our memories</a>
            <Link className="keepsake-button booth-ticket" href="/photobooth">Open photobooth</Link>
          </div>
          <button className="cover-replay" type="button" onClick={replay}><span aria-hidden>↻</span> Replay Intro</button>
        </div>
        <a href="#memories" aria-label="Browse our memories" className="cover-photos">
          {pictures.map((memory, index) => {
            const { src, frame } = readFrame(photos[memory.slot]);
            return (
              <span className="cover-print" key={memory.slot}>
                <Image alt="" width={720} height={540} loading="eager" unoptimized
                  src={previewPhoto(src, "card")} style={{ objectPosition: position(frame), objectFit: frame.fit }} />
                {index === pictures.length - 1 && <span>Mark &amp; Aiseil</span>}
              </span>
            );
          })}
          {!pictures.length && <span className="cover-print cover-monogram">M &amp; A</span>}
        </a>
      </section>
      <TimeVault />
    </>
  );
}
