"use client";
import type { CSSProperties } from "react";

/* ── Custom sakura petal SVG ──────────────────────────────────── */
function SakuraPetal({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      {/* 5 petals */}
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse
          key={angle}
          cx="50"
          cy="24"
          rx="13"
          ry="22"
          fill="#f3a9c5"
          opacity="0.88"
          style={{
            transformOrigin: "50px 50px",
            transform: `rotate(${angle}deg)`,
          }}
        />
      ))}
      {/* Stamen center */}
      <circle cx="50" cy="50" r="9" fill="#ffe0c3" opacity="0.9" />
      <circle cx="50" cy="50" r="4" fill="white" opacity="0.55" />
    </svg>
  );
}

/* ── Petal config ─────────────────────────────────────────────── */
const PETALS = [
  { left: "4%",  delay: 0,    duration: 8,   size: 30 },
  { left: "12%", delay: 1.8,  duration: 7,   size: 38 },
  { left: "22%", delay: 3.5,  duration: 9,   size: 26 },
  { left: "33%", delay: 0.7,  duration: 7.5, size: 34 },
  { left: "44%", delay: 5.2,  duration: 8.5, size: 40 },
  { left: "55%", delay: 2.3,  duration: 6.5, size: 28 },
  { left: "64%", delay: 4.1,  duration: 8,   size: 36 },
  { left: "74%", delay: 1.1,  duration: 7,   size: 44 },
  { left: "84%", delay: 3.0,  duration: 9.5, size: 32 },
  { left: "93%", delay: 6.0,  duration: 7.5, size: 38 },
];

export default function SakuraPetals() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {PETALS.map((p, i) => (
        <div
          key={i}
          className="sakura-flower absolute bottom-0"
          style={{
            left: p.left,
            animationDuration: `${p.duration}s`,
            animationDelay: `-${(i / PETALS.length) * p.duration}s`,
            "--sakura-phase": i / PETALS.length,
          } as CSSProperties}
        >
          <span className="sakura-sway" style={{ animationDelay: `-${p.delay}s` }}>
            <SakuraPetal size={p.size} />
          </span>
        </div>
      ))}
    </div>
  );
}
