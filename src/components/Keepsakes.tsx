"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { useGiftMode } from "./GiftMode";
import { useScrapbookSound } from "./ScrapbookSound";

type Props = { photos: Record<string, string>; onChange: (rows: Record<string, string>) => void };
type Entry = { slot: string; value: string };
type Kind = "letter" | "reason";

function Flowers() {
  return <svg aria-hidden="true" className="pressed" viewBox="0 0 128 180" fill="none">
    <path d="M42 172Q77 100 52 37M47 164Q94 95 99 57M51 144Q48 97 21 83M71 121L105 98M56 109L30 54" stroke="#808454" strokeWidth="1.7"/>
    <g fill="#8b9368">
      <path d="M56 132Q69 95 82 91Q83 105 56 132M49 153Q19 137 17 116Q37 124 49 153M67 129Q89 110 111 116Q94 132 67 129M60 93Q54 76 70 57Q73 75 60 93"/>
    </g>
    {[[51,32,1.2],[100,56,1],[22,82,.92],[107,96,.58],[29,53,.56]].map(([x,y,s],i)=>
      <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${i*34})`}>
        {Array.from({length:8},(_,n)=><ellipse key={n} rx="5.7" ry="10" cy="-9" fill={i%2 ? "#c27375" : "#dc9791"}
          opacity=".86" transform={`rotate(${n*45})`}/>)}
        <circle r="5.5" fill="#ab6736"/><circle cx="1" cy="-1" r="3.6" fill="#e9b75f"/>
      </g>)}
    <path d="M23 143L82 159" stroke="#d1af7e" strokeWidth="15" opacity=".64"/>
  </svg>;
}

const folds = [[74,241,-18],[137,249,14],[205,240,-31],[104,217,32],[175,207,-11],[225,188,25],[64,183,10],[130,176,-25],[188,159,14],[86,148,-22],[149,135,9],[216,125,-18]];
function Jar() {
  return <svg className="love-jar" viewBox="0 0 300 315" aria-hidden="true">
    <defs>
      <linearGradient id="jar-glass">
        <stop stopColor="#b28e77" stopOpacity=".45"/><stop offset=".1" stopColor="#fffaf0" stopOpacity=".65"/>
        <stop offset=".3" stopColor="#fadbd5" stopOpacity=".12"/><stop offset=".78" stopColor="#ffdabc" stopOpacity=".21"/>
        <stop offset=".93" stopColor="#fff" stopOpacity=".5"/><stop offset="1" stopColor="#b38c70" stopOpacity=".5"/>
      </linearGradient>
      <linearGradient id="cork">
        <stop stopColor="#986039"/><stop offset=".29" stopColor="#eac28f"/><stop offset=".68" stopColor="#c89661"/><stop offset="1" stopColor="#91603d"/>
      </linearGradient>
    </defs>
    <ellipse cx="150" cy="290" rx="112" ry="12" fill="#492333" opacity=".16"/>
    <path d="M73 66Q73 79 56 87Q30 99 30 134V250Q30 288 67 290Q150 296 233 290Q270 288 270 250V134Q270 99 244 87Q227 79 227 66Z" fill="url(#jar-glass)" stroke="#bc9079" strokeWidth="2"/>
    {folds.map(([x,y,r],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M0 28L-31 -2Q-39 -22 -20 -27Q-8 -30 0 -18Q12 -34 25 -25Q39 -16 30 -2Z"
        fill={["#bc465e","#f7b4b4","#ee7b80","#f6c19f","#e898a3"][i%5]} stroke="#904050" strokeOpacity=".38"/>
      <path d="M0 28L0 -18Q12 -34 25 -25Q39 -16 30 -2Z" fill="white" opacity=".24"/>
      <path d="M-30 -3L0 8 30 -3 0 28Z" fill="#8e3549" opacity=".14"/>
    </g>)}
    <path d="M48 173V130Q48 110 71 99M48 188V215M253 158V242Q253 275 220 276M66 279Q128 285 207 279" stroke="#fff9e8" fill="none" strokeLinecap="round" strokeWidth="6" opacity=".73"/>
    <g className="jar-lid">
      <rect width="168" height="39" x="66" y="22" rx="10" fill="url(#cork)"/>
      <ellipse cx="150" cy="25" rx="82" ry="9" fill="#ebc89f" stroke="#bc9461"/>
      {Array.from({length:24},(_,i)=><path key={i} stroke="#764128" strokeWidth="1.4" opacity=".4" d={`M${75+i*6.5} ${36+i%4*3}l2 1`}/>)}
    </g>
    <rect width="188" height="16" x="56" y="51" rx="8" fill="#f9e9d5" fillOpacity=".62" stroke="#af866a" />
    <path d="M73 71Q145 81 227 71" fill="none" stroke="#94263d" strokeWidth="9"/>
    <path d="M149 74Q87 19 86 61Q87 87 149 74Q207 18 214 59Q219 84 149 74M149 75L111 115M149 75L172 114" stroke="#aa374c" strokeWidth="9" fill="none"/>
    <circle cx="149" cy="74" r="11" fill="#84283e"/>
    <rect x="69" y="162" width="162" height="60" rx="5" fill="#fff3d9" stroke="#cb9a65" strokeWidth="2"/>
    <text x="150" y="201" fill="#873248" fontFamily="Alex Brush, Georgia, serif" fontSize="29" textAnchor="middle">For my babi</text>
  </svg>;
}

function PaperEditor({ entry, kind, close, saved }: {
  entry?: Entry; kind: Kind; close: () => void; saved: (entry: Entry) => void;
}) {
  const [value,setValue] = useState(entry?.value ?? "");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim() || busy) return;
    setBusy(true);
    setError("");
    const slot = entry?.slot ?? kind + "-" + Date.now() + "-" + crypto.randomUUID();
    const row = { slot, url: value.trim(), updated_at: new Date().toISOString() };
    try {
      const table = supabase.from("site_photos");
      let result;
      if (entry) {
        // Check for concurrent edits without placing the letter text in a request URL.
        const {data:latest,error} = await table.select("url,updated_at").eq("slot",slot).single();
        if (error) throw error;
        if (latest.url !== entry.value) {
          setError("This changed on another device. Copy your draft before refreshing.");
          return;
        }
        result = await table.update(row).eq("slot",slot).eq("updated_at",latest.updated_at).select("slot").maybeSingle();
      } else {
        result = await table.insert(row).select("slot").single();
      }
      if (result.error) throw result.error;
      if (!result.data) {
        setError("This was changed on another device. Copy your draft before refreshing.");
        return;
      }
      saved({slot,value:row.url});
    } catch {
      setError("Couldn’t save yet. Your draft is still here. Check your connection and editor access.");
    } finally { setBusy(false); }
  }
  return <dialog ref={dialog} className="moment-dialog" aria-labelledby="compose-title" onCancel={event=>{event.preventDefault();if(!busy)close();}}>
    <form onSubmit={submit} className="compose">
      <header><h2 id="compose-title">{entry?"Edit":"Write"} {kind==="letter"?"a letter":"a love note"}</h2>
        <button type="button" disabled={busy} onClick={close}>Cancel</button></header>
      <label>{kind==="letter"?"Your letter, including your signature":"One thing you love about her"}
        <textarea value={value} onChange={e=>setValue(e.target.value)} rows={kind==="letter"?14:5} maxLength={kind==="letter"?24000:1800} required/>
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={busy||!value.trim()} className="moment-primary">{busy?"Saving…":entry?"Save changes":kind==="letter"?"Seal letter":"Add to jar"}</button>
    </form>
  </dialog>;
}

function entries(photos: Props["photos"], kind: Kind) {
  return Object.keys(photos).filter(k=>k.startsWith(kind+"-")).sort().map(slot=>({slot,value:photos[slot]}));
}

export default function Keepsakes({ photos, onChange }: Props) {
  const { editing } = useGiftMode();
  const { soften } = useScrapbookSound();
  const reasons = entries(photos,"reason");
  const letters = entries(photos,"letter");
  const [write,setWrite] = useState<{kind:Kind;entry?:Entry} | null>(null);
  const [opened,setOpened] = useState<Entry|null>(null);
  const [index,setIndex] = useState(0);
  const [seen,setSeen] = useState<string[]>([]);
  const [notice,setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const isLetter = opened?.slot.startsWith("letter-");
  const letter = letters[index];
  useEffect(()=>{
    if (!opened) return;
    if (!dialog.current?.open) dialog.current?.showModal();
    dialog.current?.scrollTo(0,0);
    if (isLetter) soften(true);
    return ()=>soften(false);
  },[opened, isLetter, soften]);

  function draw() {
    const remaining = reasons.filter(r=>!seen.includes(r.slot));
    const options = remaining.length ? remaining : reasons.filter(r=>r.slot!==seen.at(-1));
    const next = options[Math.floor(Math.random()*options.length)] ?? reasons[0];
    if (!next) return;
    setSeen([...(remaining.length?seen:[]),next.slot]);
    setOpened(next);
  }

  return <>
    <section className="keepsake-chapter correspondence" id="notes" aria-label="Love notes">
      <div className="jar-section">
        <button type="button" className="jar-touch" onClick={draw} disabled={!reasons.length} aria-label="Draw a love note"><Jar /></button>
        <div>
          <p className="chapter-label">Chapter three</p>
          <h2 className="chapter-title">Things I love <em>about you</em></h2>
          <p className="chapter-note">Bunot ka, babi. Kahit ilan pa ’yan.</p>
          <div className="paper-actions">
            {!!reasons.length && <button type="button" className="keepsake-button album-cover" onClick={draw}>Pick a heart</button>}
            {editing && <button type="button" className="ink-link" onClick={()=>setWrite({kind:"reason"})}>+ Add a note</button>}
          </div>
          {editing && <details className="manage-notes">
            <summary>Manage notes ({reasons.length})</summary>
            {reasons.map(entry=><button key={entry.slot} onClick={()=>setWrite({kind:"reason",entry})}>{entry.value}</button>)}
          </details>}
        </div>
      </div>
    </section>

    <section className="keepsake-chapter open-when" aria-labelledby="open-when-title">
      <div className="mail-fan" aria-hidden="true"><i/><i/><i/></div>
      <div><p className="chapter-label">Under construction</p>
        <h2 id="open-when-title">Open when…</h2><p>Sinusulat ko pa ’yung mga sulat mo, babi.</p>
      </div>
    </section>

    <section className="keepsake-chapter correspondence mail" id="letters" aria-label="Love letters">
      <p className="chapter-label">Chapter four</p>
      <h2 className="chapter-title">A letter <em>for you</em></h2>
      {letter && <>
        <button type="button" className="envelope" onClick={()=>setOpened(letter)} aria-label="Open sealed letter">
          <span className="letter-insert">For Aiseil</span>
          <span className="folds"/><span className="flap"/><span className="seal-heart">♥</span>
          <Flowers />
        </button>
        <p className="chapter-note">Tap the seal to read it, anytime.</p>
        {letters.length>1 && <div className="paper-actions">
          <button type="button" disabled={!index} onClick={()=>setIndex(index-1)}>← Earlier</button>
          <span>{index+1} / {letters.length}</span>
          <button type="button" disabled={index===letters.length-1} onClick={()=>setIndex(index+1)}>Later →</button>
        </div>}
      </>}
      {editing && <div className="paper-actions">
        {letter && <button className="ink-link" onClick={()=>setWrite({kind:"letter",entry:letter})}>Edit letter</button>}
        <button className="ink-link" onClick={()=>setWrite({kind:"letter"})}>+ Write another</button>
      </div>}
    </section>
    {notice && <p role="status" className="saved-toast" onAnimationEnd={()=>setNotice("")}>{notice}</p>}
    {write && <PaperEditor {...write} close={()=>setWrite(null)} saved={entry=>{
      onChange({[entry.slot]:entry.value});
      if(write.kind==="letter"&&!write.entry)setIndex(letters.length);
      setNotice(write.kind==="letter"?"Letter sealed.":"Note saved to the jar.");
      setWrite(null);
    }}/>}
    {opened && <dialog ref={dialog} className={"reading-room "+(isLetter?"reading-letter":"reading-note")} aria-label={isLetter?"Love letter":"A little love note"}
      onCancel={()=>setOpened(null)} onClick={e=>{if(e.target===e.currentTarget)setOpened(null);}}>
      <article className="stationery" key={opened.slot}>
        <div className="paper-head"><span>{isLetter?"M & A":"A little thing I love"}</span>
          <button type="button" onClick={()=>setOpened(null)} aria-label="Close paper">×</button></div>
        <div aria-live="polite" className="handwritten">{opened.value.split(/(?:\r?\n){2,}/).map((p,i)=><p key={i}>{p}</p>)}</div>
        {isLetter && <Flowers />}
        <div className="paper-actions">
          {!isLetter && reasons.length>1 && <button className="ink-link" onClick={draw}>Pick another ♡</button>}
          <button className="ink-link" onClick={()=>setOpened(null)}>{isLetter?"Fold it back":"Back to the jar"}</button>
        </div>
      </article>
    </dialog>}
  </>;
}
