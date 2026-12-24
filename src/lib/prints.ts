const DEFAULT_NAMES = "Mark + Aiseil";
const DEFAULT_DATE = "02.07.2020";
const DEFAULT_SUBTITLE = "OUR FOREVER";
export const DEFAULT_QUOTE = "Kahit saan, basta ikaw ang kasama.";

/* ─── Paper Color Presets ─────────────────────────────────────── */
export const PAPER_PRESETS = [
  { name: "Cream", hex: "#faf7f2", label: "Warm Cream" },
  { name: "White", hex: "#ffffff", label: "Classic White" },
  { name: "Blush", hex: "#fdf0f5", label: "Blush Pink" },
  { name: "Peach", hex: "#fff4ed", label: "Soft Peach" },
  { name: "Sage", hex: "#f1f5ee", label: "Matcha Sage" },
  { name: "Lavender", hex: "#f5f2fa", label: "Muted Lavender" },
  { name: "Noir", hex: "#1c1917", label: "Midnight Noir" },
];

/* ─── Constants ───────────────────────────────────────────────── */
const TOTAL_SHOTS = 4;
export type TemplateType = "postcard" | "strip" | "wallpaper";
export type Decoration = "Classic" | "Christmas" | "Sakura";

function isDarkColor(color: string): boolean {
  const c = color.replace("#", "");
  let r = 255;
  let g = 255;
  let b = 255;
  if (c.length === 3) {
    r = parseInt(c[0] + c[0], 16);
    g = parseInt(c[1] + c[1], 16);
    b = parseInt(c[2] + c[2], 16);
  } else if (c.length === 6) {
    r = parseInt(c.slice(0, 2), 16);
    g = parseInt(c.slice(2, 4), 16);
    b = parseInt(c.slice(4, 6), 16);
  }
  return 0.299 * r + 0.587 * g + 0.114 * b < 135;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => res(el);
    el.onerror = (e) => rej(e);
    el.src = src;
  });
}

async function ensureFontsLoaded() {
  if (!document.fonts) return;
  await Promise.allSettled([document.fonts.load("400 46px 'Alex Brush'"),
    document.fonts.load("600 20px 'Cormorant Garamond'")]);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/**
 * Dynamically wraps custom quote text to fit note card width with optimal font size
 */
function wrapQuoteText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): { lines: string[]; fontSize: number; lineHeight: number } {
  const candidateSizes = [46, 42, 38, 34, 30, 26, 22];

  for (const fontSize of candidateSizes) {
    ctx.font = `400 ${fontSize}px 'Alex Brush', 'Dancing Script', 'Great Vibes', 'Brush Script MT', cursive`;
    const paragraphs = text.split("\n");
    const lines: string[] = [];

    for (const p of paragraphs) {
      const words = p.trim().split(/\s+/);
      if (!words[0]) continue;
      let cur = words[0];

      for (let i = 1; i < words.length; i++) {
        const w = words[i];
        if (ctx.measureText(cur + " " + w).width <= maxWidth) {
          cur += " " + w;
        } else {
          lines.push(cur);
          cur = w;
        }
      }
      if (cur) lines.push(cur);
    }

    const lineHeight = Math.round(fontSize * 1.15);
    const totalHeight = lines.length * lineHeight;

    if (lines.length <= 4 && totalHeight <= 170) {
      return { lines: lines.length > 0 ? lines : [text], fontSize, lineHeight };
    }
  }

  const fontSize = 20;
  const lineHeight = 24;
  return { lines: [text], fontSize, lineHeight };
}

/* ─── Canvas Compositors ──────────────────────────────────────── */

/**
 * Template A: Postcard Print (Left layout from reference image)
 * 1 Big Hero Photo + 3 Mini Photos + Rotated Vertical Names + Fully Custom Calligraphy Love Note
 */
async function renderPostcardLayout(
  captures: string[],
  filter: string,
  customQuote: string,
  paperColor: string
): Promise<HTMLCanvasElement> {
  await ensureFontsLoaded();

  const W = 1200;
  const H = 800;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const dark = isDarkColor(paperColor);

  // 1. Paper background
  ctx.fillStyle = paperColor || "#faf7f2";
  ctx.fillRect(0, 0, W, H);

  // Subtle interior paper border
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.03)";
  ctx.lineWidth = 1;
  ctx.strokeRect(1, 1, W - 2, H - 2);

  // 2. Left vertical margin rotated text: "MARK + AISEIL"
  ctx.save();
  ctx.translate(46, H / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = dark ? "#f5f5f4" : "#1e1e1e";
  ctx.font = "600 19px 'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if ("letterSpacing" in ctx) {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = "0.26em";
  }
  ctx.fillText(DEFAULT_NAMES.toUpperCase(), 0, 0);
  ctx.restore();

  // 3. Main photo content bounds
  const contentLeft = 92;
  const contentRight = W - 44; // 1156
  const totalContentW = contentRight - contentLeft; // 1064

  // Top Section:
  const heroW = 676;
  const heroH = 448;
  const topY = 44;

  if (captures[0]) {
    const heroImg = await loadImg(captures[0]);
    if (filter && filter !== "none") ctx.filter = filter;
    drawCoverImage(ctx, heroImg, contentLeft, topY, heroW, heroH);
    ctx.filter = "none";
  }

  // Right Note Card Area (Top Right)
  const noteLeft = contentLeft + heroW; // 768
  const noteW = contentRight - noteLeft; // 388
  const noteCenterX = noteLeft + noteW / 2;

  // Fully custom calligraphy script quote
  const quoteText = customQuote.trim() || DEFAULT_QUOTE;
  const { lines, fontSize, lineHeight } = wrapQuoteText(ctx, quoteText, noteW - 48);

  ctx.fillStyle = dark ? "#fafaf9" : "#2a2827";
  ctx.font = `400 ${fontSize}px 'Alex Brush', 'Dancing Script', 'Great Vibes', 'Brush Script MT', cursive`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if ("letterSpacing" in ctx) {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = "0px";
  }

  const quoteBlockHeight = (lines.length - 1) * lineHeight;
  const quoteStartY = 200 - quoteBlockHeight / 2;

  lines.forEach((line, idx) => {
    ctx.fillText(line, noteCenterX, quoteStartY + idx * lineHeight, noteW-36);
  });

  // Thin minimalist horizontal divider
  ctx.strokeStyle = dark ? "rgba(255, 255, 255, 0.28)" : "rgba(100, 100, 100, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(noteCenterX - 45, 298);
  ctx.lineTo(noteCenterX + 45, 298);
  ctx.stroke();

  // Date
  ctx.fillStyle = dark ? "#d6d3d1" : "#4a4744";
  ctx.font = "500 14px 'Cormorant Garamond', 'Playfair Display', serif";
  if ("letterSpacing" in ctx) {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = "0.22em";
  }
  ctx.fillText(DEFAULT_DATE, noteCenterX, 332);

  // Subtitle / Location
  ctx.fillStyle = dark ? "#a8a29e" : "#5c5854";
  ctx.font = "500 13px 'Cormorant Garamond', 'Playfair Display', serif";
  if ("letterSpacing" in ctx) {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = "0.25em";
  }
  ctx.fillText(DEFAULT_SUBTITLE, noteCenterX, 358);

  // 4. Bottom row: 3 smaller landscape photos
  const bottomY = 512;
  const bottomH = 244;
  const gap = 16;
  const miniW = (totalContentW - gap * 2) / 3; // 344

  for (let i = 1; i < Math.min(captures.length, 4); i++) {
    const miniImg = await loadImg(captures[i]);
    const miniX = contentLeft + (i - 1) * (miniW + gap);
    if (filter && filter !== "none") ctx.filter = filter;
    drawCoverImage(ctx, miniImg, miniX, bottomY, miniW, bottomH);
    ctx.filter = "none";
  }

  return canvas;
}

/**
 * Template B: Classic Film Strip (Right layout from reference image)
 * 4 Stacked Photos + Minimalist Footer Card with customizable paper color
 */
async function renderStripLayout(
  captures: string[],
  filter: string,
  paperColor: string
): Promise<HTMLCanvasElement> {
  await ensureFontsLoaded();

  const W = 460;
  const PAD_X = 26;
  const PAD_TOP = 26;
  const GAP = 12;
  const PW = W - PAD_X * 2; // 408
  const PH = Math.round(PW * 0.72); // ~294
  const FOOTER_H = 140;
  const H = PAD_TOP + TOTAL_SHOTS * (PH + GAP) - GAP + FOOTER_H;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const dark = isDarkColor(paperColor);

  // Paper background
  ctx.fillStyle = paperColor || "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Subtle border
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  ctx.lineWidth = 1;
  ctx.strokeRect(1, 1, W - 2, H - 2);

  // Photos
  for (let i = 0; i < Math.min(captures.length, TOTAL_SHOTS); i++) {
    const img = await loadImg(captures[i]);
    const y = PAD_TOP + i * (PH + GAP);
    if (filter && filter !== "none") ctx.filter = filter;
    drawCoverImage(ctx, img, PAD_X, y, PW, PH);
    ctx.filter = "none";
  }

  // Footer area
  const footY = PAD_TOP + TOTAL_SHOTS * (PH + GAP) - GAP + 24;

  // Couple names in elegant serif
  ctx.fillStyle = dark ? "#fafaf9" : "#1e1e1e";
  ctx.font = "600 20px 'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  if ("letterSpacing" in ctx) {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = "0.22em";
  }
  ctx.fillText(DEFAULT_NAMES.toUpperCase(), W / 2, footY + 22);

  // Delicate divider line
  ctx.strokeStyle = dark ? "rgba(255, 255, 255, 0.28)" : "rgba(100, 100, 100, 0.4)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 40, footY + 42);
  ctx.lineTo(W / 2 + 40, footY + 42);
  ctx.stroke();

  // Date
  ctx.fillStyle = dark ? "#d6d3d1" : "#525252";
  ctx.font = "500 13px 'Cormorant Garamond', 'Playfair Display', serif";
  if ("letterSpacing" in ctx) {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = "0.22em";
  }
  ctx.fillText(DEFAULT_DATE, W / 2, footY + 68);

  // Subtitle
  ctx.fillStyle = dark ? "#a8a29e" : "#6b7280";
  ctx.font = "500 12px 'Cormorant Garamond', 'Playfair Display', serif";
  if ("letterSpacing" in ctx) {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = "0.25em";
  }
  ctx.fillText(DEFAULT_SUBTITLE, W / 2, footY + 88);

  return canvas;
}


async function wallpaper(shots:string[], filter:string, paper:string) {
  const canvas=document.createElement("canvas");
  canvas.width=1080;
  canvas.height=1920;
  const ctx=canvas.getContext("2d")!;
  ctx.fillStyle=paper;
  ctx.fillRect(0,0,1080,1920);
  const ink=isDarkColor(paper)?"#f6d4b1":"#772c41";
  // Leave the top quarter clear for the phone's clock.
  const images=await Promise.all(shots.map(loadImg));
  images.forEach((image,i)=>{
    ctx.save();
    ctx.translate(i%2?754:321, 665+Math.floor(i/2)*487+(i%2?72:0));
    ctx.rotate([-.115,.09,.086,-.12][i]);
    ctx.fillStyle="#fffdf7";
    ctx.shadowColor="#39152850";
    ctx.shadowOffsetY=14;
    ctx.shadowBlur=32;
    ctx.fillRect(-231,-202,462,412);
    ctx.shadowColor="transparent";
    ctx.filter=filter;
    drawCoverImage(ctx,image,-211,-182,422,317);
    ctx.restore();
  });
  ctx.textAlign="center";
  ctx.fillStyle=ink;
  ctx.font="400 110px 'Alex Brush',Georgia,serif";
  ctx.fillText(DEFAULT_NAMES,540,1628);
  ctx.font="600 31px 'Cormorant Garamond',Georgia,serif";
  ctx.fillText(DEFAULT_DATE,540,1698);
  return canvas;
}

// Draw directly on the print so exports and saved memories look like the preview.
function decorate(canvas:HTMLCanvasElement,theme:Decoration) {
  if(theme==="Classic") return;
  const ctx=canvas.getContext("2d")!;
  const {width:w,height:h}=canvas;
  const scale=w<600?.65:h>w?1.55:1;
  ctx.save();
  ctx.strokeStyle=theme==="Christmas"?"#be9052":"#d58685";
  ctx.lineWidth=2*scale;
  const inset=12*scale;
  ctx.strokeRect(inset,inset,w-2*inset,h-2*inset);
  function dot(x:number,y:number,r:number,color:string){
    ctx.beginPath();ctx.fillStyle=color;ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  for(const [x,y,xDir,yDir] of [[0,0,1,1],[w,0,-1,1],[0,h,1,-1],[w,h,-1,-1]]){
    ctx.save();ctx.translate(x,y);ctx.scale(xDir*scale,yDir*scale);
    if(theme==="Sakura"){
      ctx.strokeStyle="#773e38";
      ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(0,85);ctx.quadraticCurveTo(31,8,122,14);ctx.stroke();
      for(const [a,b,s] of [[19,47,.7],[46,24,1],[84,17,.54],[113,17,.37]]){
        ctx.save();ctx.translate(a,b);ctx.scale(s,s);
        for(let i=0;i<5;i++){
          ctx.rotate(2*Math.PI/5);ctx.beginPath();
          ctx.fillStyle=i%2?"#ed98ae":"#ffc6d0";
          ctx.moveTo(0,0);ctx.bezierCurveTo(-20,-19,-5,-29,0,-21);
          ctx.bezierCurveTo(5,-29,20,-19,0,0);ctx.fill();
        }
        dot(0,0,4.8,"#a8394c");ctx.restore();
      }
    }else{
      for(const turn of [false,true]){
        ctx.save();
        if(turn)ctx.transform(0,1,1,0,0,0);
        ctx.strokeStyle="#456050";ctx.lineWidth=3;
        for(let i=0;i<11;i++){
          const x=13+i*8;
          ctx.beginPath();ctx.moveTo(x+19,11);ctx.lineTo(x,15);ctx.lineTo(x+17,30-i);ctx.stroke();
        }
        ctx.restore();
      }
      dot(23,34,9,"#9b2034");dot(34,23,9,"#c54645");dot(17,18,10,"#d48441");
      ctx.fillStyle="#e4b053";
      ctx.beginPath();
      for(let i=0;i<10;i++){
        const r=i%2?8:18;const a=i*Math.PI/5-Math.PI/2;
        ctx.lineTo(46+r*Math.cos(a),46+r*Math.sin(a));
      }
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export async function composePrint(shots:string[],template:TemplateType,theme:Decoration,filter:string,quote:string,color:string){
  await ensureFontsLoaded();
  const canvas=template==="postcard"?await renderPostcardLayout(shots,filter,quote,color)
    :template==="strip"?await renderStripLayout(shots,filter,color):await wallpaper(shots,filter,color);
  decorate(canvas,theme);
  return canvas.toDataURL("image/jpeg",.96);
}
