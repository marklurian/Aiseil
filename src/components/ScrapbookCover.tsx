import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { position, previewPhoto, readFrame } from "@/lib/photoFrame";
import { useMemories } from "@/lib/useMemories";
import TimeVault from "./TimeVault";

type Props = { photos: Record<string, string>; replay: () => void };

export default function ScrapbookCover({ photos, replay }: Props) {
  const [swapped, setSwapped] = useState(false);
  const dragged = useRef(false);
  const reduced = useReducedMotion();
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
        <div className="cover-photos">
          {pictures.map((memory, index) => {
            const { src, frame } = readFrame(photos[memory.slot]);
            const front = pictures.length === 1 || (index===0)===swapped;
            return (
              <motion.button type="button" className="cover-print" key={memory.slot}
                aria-label={"Bring forward or swap photo — " + memory.caption}
                disabled={pictures.length<2}
                style={{ touchAction:"pan-y", zIndex: front ? 2 : 1 }}
                drag={pictures.length>1 ? "x" : false} dragSnapToOrigin dragMomentum={false}
                dragConstraints={{left:-80,right:80}} dragElastic={0.14}
                onDragEnd={(_,info)=>{ if(Math.abs(info.offset.x)>20)setSwapped(prev=>!prev); }}
                onPointerDown={()=>{dragged.current=false;}}
                onDragStart={()=>{dragged.current=true;}}
                onClick={e=>{if (!dragged.current || e.detail===0) setSwapped(prev=>!prev);}}
                initial={false}
                animate={front ? { rotate:6,left:"16%",top:"15%" } : { rotate:-11,left:"4%",top:"4%" }}
                whileHover={reduced ? undefined : { scale:1.025 }}
                transition={{duration:reduced?0:.42,ease:[.23,1,.32,1]}}>
                <Image alt="" draggable={false} width={720} height={540} loading="eager" unoptimized
                  src={previewPhoto(src, "card")} style={{ objectPosition: position(frame), objectFit: frame.fit }} />
                <span>Mark &amp; Aiseil</span>
              </motion.button>
            );
          })}
          {!pictures.length && <span className="cover-print cover-monogram">M &amp; A</span>}
        </div>
      </section>
      <TimeVault />
    </>
  );
}
