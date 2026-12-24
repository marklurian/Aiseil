"use client";

import { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import Link from "next/link";
import { useGiftMode } from "./GiftMode";
import { useScrapbookSound } from "./ScrapbookSound";
import MomentDialog from "./MomentDialog";
import { useSitePhotosState } from "@/lib/sitePhotos";
import { useMemories } from "@/lib/useMemories";
import { previewPhoto, readFrame } from "@/lib/photoFrame";
import { composePrint, DEFAULT_QUOTE, PAPER_PRESETS, type TemplateType, type Decoration } from "@/lib/prints";

const filters = {
  Natural:"none", Velvet:"sepia(.28) saturate(1.2) contrast(1.05)", Chrome:"contrast(1.18) saturate(.8) brightness(1.05)",
  Fade:"contrast(.86) saturate(.75) brightness(1.08)", Noir:"grayscale(1) contrast(1.15)", Bloom:"saturate(1.4) brightness(1.06) hue-rotate(5deg)",
};
const formats = {postcard:"Postcard",strip:"Film strip",wallpaper:"Wallpaper"};
const frames:Decoration[]=["Classic","Christmas","Sakura"];
const poses=["Cheek to cheek","Make your silliest face","Look at each other","Make a heart together"];
const wait=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms));
type Print = {name:string;url:string};

function Viewer({print,close}:{print:Print;close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();},[]);
  return <dialog ref={dialog} className="print-view" aria-label="Print preview" onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <img src={print.url} alt={print.name}/>
    <div className="paper-actions"><a className="ink-link" download="Mark-and-Aiseil.jpg" href={print.url}>Download</a>
      <button className="ink-link" onClick={close}>Close</button></div>
  </dialog>;
}

export default function Photobooth(){
  const {editing}=useGiftMode();
  const {playCue}=useScrapbookSound();
  const camera=useRef<Webcam>(null);
  const generation=useRef(0);
  const [cameraOn,setCameraOn]=useState(false);
  const [ready,setReady]=useState(false);
  const [count,setCount]=useState(0);
  const [shot,setShot]=useState(0);
  const [retaking,setRetaking]=useState<number|null>(null);
  const [shots,setShots]=useState<string[]>([]);
  const [format,setFormat]=useState<TemplateType>("postcard");
  const [frame,setFrame]=useState<Decoration>("Christmas");
  const [paper,setPaper]=useState(PAPER_PRESETS[0].hex);
  const [filter,setFilter]=useState<keyof typeof filters>("Natural");
  const [quote,setQuote]=useState(DEFAULT_QUOTE);
  const [error,setError]=useState("");
  const [result,setResult]=useState<{key:string;src:string;photos:string[]}|null>(null);
  const [enlarged,setEnlarged]=useState<Print|null>(null);
  const [published,setPublished]=useState(false);
  const [publishing,setPublishing]=useState<{id:string;file:File;preview:string}|null>(null);
  const {photos:saved,status,retry}=useSitePhotosState();
  const [changes,setChanges]=useState<Record<string,string>>({});
  const photos={...saved,...changes};
  const gallery=useMemories(photos).filter(m=>m.source==="photobooth")
    .sort((a,b)=>(b.createdAt??"").localeCompare(a.createdAt??""));
  const preview=shots.length===4 && retaking===null;
  const key=JSON.stringify([format,frame,filter,quote,paper]);
  const image=result?.key===key && result.photos===shots ? result.src : "";
  const taking=count>0;
  useEffect(()=>()=>{generation.current++;},[]);
  useEffect(()=>{
    if(!preview)return;
    let active=true;
    const delay=setTimeout(()=>{
      composePrint(shots,format,frame,filters[filter],quote,paper).then(src=>{
        if(active)setResult({key,src,photos:shots});
      }).catch(()=>{if(active)setError("Couldn’t develop this print. Try another format.");});
    },160);
    return ()=>{active=false;clearTimeout(delay);};
  },[shots,format,frame,filter,paper,quote,preview,key]);

  function startCamera(index:number|null) {
    setReady(false);setCameraOn(true);setRetaking(index);setError("");
  }
  function cancel() {
    generation.current++;
    setCount(0);setRetaking(null);setReady(false);setCameraOn(false);
  }
  async function capture(){
    if(!ready||taking)return;
    const current=++generation.current;
    const next=retaking===null?[]:[...shots];
    setError("");
    for(const index of retaking===null?[0,1,2,3]:[retaking]){
      setShot(index);
      for(let c=3;c>0;c--){
        setCount(c);
        await wait(1000);
        if(current!==generation.current)return;
      }
      const picture=camera.current?.getScreenshot({width:1280,height:960});
      if(!picture){
        setError("The camera missed a shot. Please try again.");
        setCount(0);return;
      }
      playCue("shutter");
      next[index]=picture;
      setCount(4);
      await wait(600);
      if(current!==generation.current)return;
    }
    setShots(next);setPublished(false);cancel();
  }
  async function publish(){
    if(!image||published||publishing)return;
    const blob=await (await fetch(image)).blob();
    setPublishing({id:crypto.randomUUID(),file:new File([blob],"photobooth.jpg",{type:"image/jpeg"}),preview:image});
  }
  return <>
    <section className="studio" aria-label="Photobooth">
      <div className="booth-stage">
        {preview ? <>
          <button className="proof" disabled={!image} onClick={()=>setEnlarged({name:"Our print",url:image})}>
            {image?<img src={image} alt="Enlarge our print"/>:<span role="status">Developing…</span>}
          </button>
          <p className="booth-tip">Tap a shot to retake just that one.</p>
          <div className="contact-sheet">{shots.map((src,i)=><button key={i} aria-label={"Retake shot "+(i+1)} onClick={()=>startCamera(i)}>
            <img src={src} style={{filter:filters[filter]}} alt=""/><span>↻ {i+1}</span>
          </button>)}</div>
        </> : <div className="viewfinder">
          {!cameraOn ? <div className="booth-welcome">
            <div className="outline-camera" aria-hidden="true">♥</div>
            <p>Ready na, babi?</p>
            <button className="keepsake-button booth-ticket" onClick={()=>startCamera(null)}>Turn on camera</button>
          </div> : <>
            <Webcam ref={camera} audio={false} mirrored screenshotFormat="image/jpeg" screenshotQuality={.96}
              videoConstraints={{facingMode:"user",aspectRatio:4/3}}
              onUserMedia={()=>setReady(true)} onUserMediaError={()=>{cancel();setError("Couldn’t open the camera. Allow camera access, then try again.");}}
              style={{filter:filters[filter]}}/>
            {!ready && <p className="pose">Starting camera…</p>}
            {ready && <p className="pose" aria-live="polite">{taking?shot+1:(retaking??0)+1} / 4 · {poses[taking?shot:(retaking??0)]}</p>}
            {taking && (count===4 ? <span className="snap"/>:<b key={count}>{count}</b>)}
          </>}
        </div>}
        <div className="booth-buttons">
          {preview ? <>
            <button className="ink-link" onClick={()=>{setShots([]);setResult(null);setPublished(false);startCamera(null);}}>Retake all</button>
            {image && <a href={image} download={`Mark-Aiseil-${format}.jpg`} className="keepsake-button booth-ticket">Download</a>}
            {editing && <button className="keepsake-button album-cover" disabled={!image||published} onClick={publish}>{published?"Published":"Publish to memories"}</button>}
          </>: cameraOn && <>
            <button className="ink-link" onClick={cancel}>{retaking!==null?"Keep original":"Cancel"}</button>
            {!taking && <button className="keepsake-button album-cover" disabled={!ready} onClick={capture}>{retaking===null?"Take four photos":"Retake shot "+(retaking+1)}</button>}
          </>}
        </div>
        {published && <Link href="/#memories" className="ink-link">View in Our memories</Link>}
        {error && <p role="alert">{error}</p>}
      </div>
      <fieldset className="print-settings" disabled={taking} onChange={()=>setPublished(false)}>
        <legend className="chapter-label">Make it ours</legend>
        <div><p>Layout</p>{(Object.keys(formats) as TemplateType[]).map(f=>
          <button key={f} aria-pressed={format===f} onClick={()=>{setFormat(f);setError("");setPublished(false);}}>{formats[f]}</button>)}</div>
        <div><p>Frame</p>{frames.map(f=><button key={f} aria-pressed={frame===f} onClick={()=>{setFrame(f);setPublished(false);}}>{f}</button>)}</div>
        <div><p>Film</p>{(Object.keys(filters) as (keyof typeof filters)[]).map(f=><button key={f}
          aria-pressed={filter===f} onClick={()=>{setFilter(f);setPublished(false);}}>{f}</button>)}</div>
        <div className="paper-palette"><p>Paper</p>{PAPER_PRESETS.map(p=><button key={p.hex} aria-label={p.label} title={p.label} style={{background:p.hex}}
          aria-pressed={paper===p.hex} onClick={()=>{setPaper(p.hex);setPublished(false);}}/>)}
          <input type="color" aria-label="Custom paper color" value={paper} onChange={e=>setPaper(e.target.value)}/>
        </div>
        {format==="postcard" && <label>Little message<textarea maxLength={120} rows={2} value={quote} onChange={e=>setQuote(e.target.value)} /></label>}
      </fieldset>
    </section>
    <section className="print-collection"><h2>Our prints</h2>
      {status==="error"?<button onClick={retry}>Try loading prints again</button>:status==="loading"?<p>Loading…</p>:
        !gallery.length?<p>Our first print goes here.</p>:<div>{gallery.map(m=>{
          const url=readFrame(photos[m.slot]||m.src).src;
          return <button key={m.slot} onClick={()=>setEnlarged({name:m.caption,url})}><img loading="lazy" src={previewPhoto(url,"card")} alt={m.caption}/></button>;
        })}</div>}
    </section>
    {publishing && <MomentDialog print={publishing} close={()=>setPublishing(null)}
      onSaved={rows=>{setChanges(old=>({...old,...rows}));setPublished(true);}}/>}
    {enlarged && <Viewer print={enlarged} close={()=>setEnlarged(null)}/>}
  </>;
}
