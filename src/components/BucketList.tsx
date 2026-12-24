"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { editorAccessError } from "@/lib/moments";
import { motion, AnimatePresence } from "framer-motion";
import { useGiftMode } from "./GiftMode";
import MomentDialog from "./MomentDialog";
import { useMemories } from "@/lib/useMemories";
import { previewPhoto, readFrame } from "@/lib/photoFrame";

interface ScrapbookCard {
  id: number | string;
  text: string;
  done: boolean;
  color: string;
  darkColor: string;
  tapeType: "tape-peach" | "tape-pink" | "tape-yellow" | "tape-mint" | "pin-red" | "pin-gold";
  rotation: string;
  dateCompleted?: string;
}

const INITIAL_SCRAPBOOK_ITEMS: ScrapbookCard[] = [
  {
    id: 1,
    text: "Watch the northern lights together in a cozy glass igloo",
    done: false,
    color: "#fffbeb", // yellow note
    darkColor: "#292518",
    tapeType: "tape-peach",
    rotation: "-rotate-2",
  },
  {
    id: 2,
    text: "Cook a romantic 3-course dinner from scratch with candlelight",
    done: true,
    color: "#fff1f2", // rose note
    darkColor: "#2c181d",
    tapeType: "pin-red",
    rotation: "rotate-2",
    dateCompleted: "Dec 2023",
  },
  {
    id: 3,
    text: "Visit a coastal city neither of us has ever explored before",
    done: false,
    color: "#f0fdf4", // mint note
    darkColor: "#17271e",
    tapeType: "tape-mint",
    rotation: "-rotate-1",
  },
  {
    id: 4,
    text: "Take an impromptu midnight road trip just to watch the sunrise",
    done: true,
    color: "#fff7ed", // peach note
    darkColor: "#2b1e16",
    tapeType: "tape-yellow",
    rotation: "rotate-3",
    dateCompleted: "Jun 2024",
  },
  {
    id: 5,
    text: "Learn a slow living-room dance in our pajamas to our song",
    done: true,
    color: "#faf5ff", // lavender note
    darkColor: "#24192d",
    tapeType: "pin-gold",
    rotation: "-rotate-3",
    dateCompleted: "Feb 2024",
  },
  {
    id: 6,
    text: "Stargaze on a big blanket outside until the morning birds sing",
    done: false,
    color: "#f0f9ff", // sky note
    darkColor: "#17242d",
    tapeType: "tape-pink",
    rotation: "rotate-1",
  },
  {
    id: 7,
    text: "Build a cozy blanket fort and have an all-night movie marathon",
    done: true,
    color: "#fff1f2", // rose note
    darkColor: "#2c181d",
    tapeType: "tape-peach",
    rotation: "-rotate-2",
    dateCompleted: "May 2024",
  },
  {
    id: 8,
    text: "Lock a love padlock on a famous bridge and toss the key forever",
    done: false,
    color: "#fffbeb", // yellow note
    darkColor: "#292518",
    tapeType: "pin-red",
    rotation: "rotate-2",
  },
];

const COLOR_OPTIONS = [
  { name: "Yellow", bg: "#fffbeb", darkBg: "#292518" },
  { name: "Rose", bg: "#fff1f2", darkBg: "#2c181d" },
  { name: "Mint", bg: "#f0fdf4", darkBg: "#17271e" },
  { name: "Peach", bg: "#fff7ed", darkBg: "#2b1e16" },
  { name: "Lavender", bg: "#faf5ff", darkBg: "#24192d" },
];

function CardAttachment({ type }: { type: ScrapbookCard["tapeType"] }) {
  if (type.startsWith("pin")) {
    const isGold = type === "pin-gold";
    return (
      <div
        className="absolute -top-3 left-1/2 -translate-x-1/2 pointer-events-none z-10 flex flex-col items-center"
        aria-hidden="true"
      >
        <div
          className={`w-4 h-4 rounded-full shadow-md border-2 border-white flex items-center justify-center ${
            isGold ? "bg-amber-400" : "bg-rose-500"
          }`}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-white/70" />
        </div>
      </div>
    );
  }

  // Washi Tape
  const tapeColors: Record<string, string> = {
    "tape-peach": "rgba(254, 215, 170, 0.78)",
    "tape-pink": "rgba(251, 207, 232, 0.78)",
    "tape-yellow": "rgba(254, 240, 138, 0.78)",
    "tape-mint": "rgba(187, 247, 208, 0.78)",
  };

  return (
    <div
      className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 rounded-xs pointer-events-none z-10"
      style={{
        background: tapeColors[type] || tapeColors["tape-pink"],
        borderLeft: "2px dashed rgba(0,0,0,0.12)",
        borderRight: "2px dashed rgba(0,0,0,0.12)",
        boxShadow: "0 2px 4px rgba(0,0,0,0.06)",
        transform: "translateX(-50%) rotate(-1deg)",
      }}
      aria-hidden="true"
    />
  );
}

function savedNotes(photos: Record<string, string>) {
  const saved = new Map<string, { card: ScrapbookCard; hidden: boolean }>();
  for (const [slot, value] of Object.entries(photos)) {
    if (!slot.startsWith("bucket-item-")) continue;
    try {
      const entry = JSON.parse(value);
      if (entry?.card && (typeof entry.card.id === "number" || typeof entry.card.id === "string") && typeof entry.card.text === "string") {
        saved.set(String(entry.card.id), entry);
      }
    } catch { /* Ignore unrelated or invalid records. */ }
  }
  const merged = INITIAL_SCRAPBOOK_ITEMS.flatMap((card) => {
    const entry = saved.get(String(card.id));
    saved.delete(String(card.id));
    return entry?.hidden ? [] : [entry?.card ?? card];
  });
  for (const entry of saved.values()) if (!entry.hidden) merged.push(entry.card);
  return merged;
}

function JapanCard() {
  return <div className="travel-print" aria-hidden="true">
    <svg viewBox="0 0 280 174" role="presentation">
      <rect width="280" height="174" fill="#f1d2bb"/>
      <circle cx="184" cy="59" r="36" fill="#ce625b"/>
      <path fill="#cf9685" d="M0 115Q44 69 96 116T200 104T280 98V174H0Z"/>
      <path fill="#526276" d="M0 139Q70 121 119 44L145 44Q180 108 280 142V174H0Z"/>
      <path fill="#fcf0d7" d="M88 84L119 44H145L177 90 145 65 149 80 134 63 119 81 118 66Z"/>
      <path fill="#82989a" d="M0 130Q55 118 112 130T280 126V174H0Z"/>
      <path stroke="#fff1d4" strokeWidth="2" d="M80 145h75m-45 7h80m-150 10h74"/>
      <path stroke="#583937" strokeWidth="4" fill="none" d="M-2 6Q30 35 92 30M14 15Q38 50 32 76M50 28L71 9"/>
      {[[13,16],[20,30],[52,28],[83,30],[33,54],[32,73],[71,9],[60,16]].map(([x,y])=>
        <g key={x} transform={`translate(${x} ${y})`}>{[0,72,144,216,288].map(r=><ellipse key={r} cy="-6" rx="4" ry="6" fill="#fff2ed" transform={`rotate(${r})`}/>)}<circle r="3" fill="#d67475"/></g>)}
      <path stroke="#ac4036" strokeWidth="6" d="M215 146l2-53m28 53-2-53m-42-1h58m-52 11h47"/>
      <path stroke="#4d3933" strokeWidth="4" fill="none" d="M198 86q32 6 64 0"/>
    </svg>
    <span>Someday, tayo naman ♡</span>
  </div>;
}

type Props = { photos: Record<string,string>; onChange: (rows:Record<string,string>)=>void };
export default function BucketList({photos,onChange}:Props) {
  const {editing} = useGiftMode();
  const items = savedNotes(photos);
  const memories = useMemories(photos);
  const [dream,setDream] = useState<ScrapbookCard|null>(null);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [adding,setAdding] = useState(false);
  const [text,setText] = useState("");
  const [color,setColor] = useState(0);
  const [remove,setRemove] = useState<string|number|null>(null);
  async function persist(card:ScrapbookCard,hidden=false) {
    if (busy || !editing) return;
    setMessage("");
    setBusy(true);
    const slot = "bucket-item-"+card.id;
    const url = JSON.stringify({card,hidden});
    try {
      const {error}=await supabase.from("site_photos").upsert({slot,url,updated_at:new Date().toISOString()});
      if(error) throw error;
      onChange({[slot]:url});
      setRemove(null);
      return true;
    } catch(error) {
      setMessage(editorAccessError(error)?"Please reopen editing to sign in again.":"Couldn’t save the note. Try again in a moment.");
    } finally { setBusy(false); }
  }
  const stamped=items.filter(item=>item.done).length;
  const Japan = items.some(item=>/japan/i.test(item.text));
  const featured = memories.find(m=>photos[m.slot] && m.source!=="photobooth" && !m.dreamId && /star city/i.test(m.caption)) ??
    memories.find(m=>photos[m.slot] && m.source!=="photobooth" && !m.dreamId);

  return <section id="bucket-list" className="keepsake-chapter board-section" aria-label="Our bucket list">
    <p className="chapter-label">Chapter two</p>
    <h2 className="chapter-title">Our bucket list</h2>
    <p className="chapter-note">{editing?"Stamp a dream when you’ve done it, then add the photo.":"Mga pangarap natin, isa-isa."}</p>
    {message && <p role="alert">{message}</p>}
    <div className="dream-board">
      <div className="travel-ticket"><span>Mark &amp; Aiseil</span><span>Ticket for two</span><b>{stamped} of {items.length} stamped</b></div>
      <div className="pinned">
        {Japan && <JapanCard />}
        <AnimatePresence initial={false}>
          {items.map((item,i)=>{
            const linked=memories.find(m=>m.dreamId===String(item.id));
            return <motion.div layout key={item.id} initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:.95}}>
              <div className={"dream-card "+item.rotation} style={{backgroundColor:item.color,minHeight:i%2?172:200}}>
                <CardAttachment type={item.tapeType}/>
                <p>{item.text}</p>
                {linked && <a href="#memories" title="View our memories"><img src={previewPhoto(readFrame(photos[linked.slot]||linked.src).src,"card")} alt={linked.caption} loading="lazy"/></a>}
                {item.done && <motion.strong initial={{scale:1.6,rotate:-20}} animate={{scale:1,rotate:-7}}>♥ Completed</motion.strong>}
                {editing && <div className="dream-actions">
                  <button type="button" disabled={busy} onClick={()=>persist({...item,done:!item.done,dateCompleted:item.done?undefined:new Date().toISOString()})}>{item.done?"Undo stamp":"Stamp it"}</button>
                  {item.done && !linked && <button disabled={busy} onClick={()=>setDream(item)}>+ Add photo</button>}
                  {remove===item.id ? <><button disabled={busy} onClick={()=>persist(item,true)}>Confirm removal</button><button onClick={()=>setRemove(null)}>Keep</button></>
                  : <button disabled={busy} onClick={()=>setRemove(item.id)}>Remove</button>}
                </div>}
              </div>
            </motion.div>;
          })}
        </AnimatePresence>
        {featured && items.length<3 && <div className="travel-print travel-photo">
          <img src={previewPhoto(readFrame(photos[featured.slot]).src,"card")} alt="" loading="lazy"/>
          <span>{featured.caption}</span>
        </div>}
        {!items.length && !editing && <p className="chapter-note">Room for our next adventure ♡</p>}
        {editing && (adding ? <form className="dream-card" style={{background:COLOR_OPTIONS[color].bg}}
          onSubmit={async e=>{
            e.preventDefault();
            if(!text.trim())return;
            const ok=await persist({id:crypto.randomUUID(),text:text.trim(),done:false,color:COLOR_OPTIONS[color].bg,darkColor:"#30232a",tapeType:items.length%2?"pin-red":"tape-mint",rotation:items.length%2?"rotate-2":"-rotate-1"});
            if(ok){setAdding(false);setText("");}
          }}>
          <textarea value={text} aria-label="New dream" onChange={e=>setText(e.target.value)} placeholder="Someday, tayo…" required maxLength={350}/>
          <div className="dream-colors">{COLOR_OPTIONS.map((c,i)=><button key={c.name} type="button" aria-label={c.name} aria-pressed={i===color} style={{background:c.bg}} onClick={()=>setColor(i)}/>)}</div>
          <div className="dream-actions"><button disabled={busy}>Pin dream</button><button type="button" onClick={()=>setAdding(false)}>Cancel</button></div>
        </form> : <button className="new-dream" onClick={()=>setAdding(true)}>+ Pin a new dream</button>)}
      </div>
    </div>
    {dream && <MomentDialog dream={{id:String(dream.id),text:dream.text}} close={()=>setDream(null)}
      onSaved={rows=>{onChange(rows);setMessage("Photo pinned here and saved to Our memories.");}}/>}
  </section>;
}
