import { memo } from "react";
import styles from "./ChristmasGreeting.module.css";

function Parol() {
  return (
    <svg viewBox="0 0 120 166" fill="none" stroke="#ffdf99" strokeWidth="1" className={styles.parol}>
      <circle cx="60" cy="60" r="54" fill="#763c2277" />
      <circle cx="60" cy="60" r="51" strokeWidth="3" strokeDasharray="1 4" />
      <circle cx="60" cy="60" r="47" fill="#faad4330" />
      {[0, 72, 144, 216, 288].map(angle => (
        <g key={angle} transform={`rotate(${angle} 60 60)`}>
          <path d="M60 2 73 42 60 60 47 42Z" fill="#f5a540" />
          <path d="M60 2 60 60 47 42Z" fill="#ffedaa" />
          <path d="M60 25 66 41 60 51 54 41Z" fill="#fff9db" stroke="none" />
          <path d="M73 42Q87 30 87 23Q80 26 73 42Z" fill="#ffe39d" />
          <circle cx="81" cy="31" r="1.7" fill="#fff0c1" />
        </g>
      ))}
      <circle cx="60" cy="60" r="10" fill="#e99732" />
      <path d="m60 50 2.5 7.5L70 60l-7.5 2.5L60 70l-2.5-7.5L50 60l7.5-2.5Z" fill="#fffced" />
      {[false, true].map(mirror => (
        <g key={String(mirror)} transform={mirror ? "translate(120 0) scale(-1 1)" : undefined}>
          <path d="M26 107q10 17-6 31 7-13 0-21Z" fill="#ffd880" />
          <path d="M26 107q17 19-2 38-6 7-2 17" />
          <path d="M26 107q-17 14-11 25t-7 20" />
          <circle cx="26" cy="107" r="3" fill="#fff9d7" />
        </g>
      ))}
    </svg>
  );
}

function Garland() {
  return (
    <div className={styles.garland}>
      <svg viewBox="0 0 400 100" preserveAspectRatio="none">
        <path d="M0 0Q200 180 400 0" fill="none" stroke="#ffda9480" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: 12 }, (_, i) => {
        const t = (i + .5) / 12;
        return <i key={i} style={{ left: `${100 * t}%`, top: `${360 * t * (1 - t)}%`, animationDelay: `-${i * 1.21}s` }} />;
      })}
    </div>
  );
}

// Fixed phases keep the first frame scattered even on a quick replay.
export const ChristmasScene = memo(function ChristmasScene() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <Garland />
      <Garland />
      <div className={styles.lantern}><Parol /></div>
      <div className={styles.lantern}><Parol /></div>
      {Array.from({ length: 54 }, (_, i) => {
        const size = 2 + (i * 7) % 5;
        const duration = 19 - size * 1.6 + i % 4;
        return (
          <i key={i} className={styles.flake} style={{
            left: `${(i * 37.27) % 100}%`,
            top: `${(i * 61.8) % 100}%`,
            width: size,
            animationDuration: `${duration}s`,
            animationDelay: `-${duration * ((i * .618) % 1)}s`,
          }} />
        );
      })}
    </div>
  );
});

export function ChristmasGreeting({ text }: { text: string }) {
  const split = text.lastIndexOf(" ");
  return (
    <h2 className={styles.greeting}>
      {text.slice(0, split)}{" "}
      <em>{text.slice(split + 1)}</em>
      <svg aria-hidden="true" viewBox="0 0 240 34" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path pathLength="1" d="M2 28Q38 16 79 20C107 23 126 18 129 9C133-2 117 1 118 12C111-2 101 9 111 17C138 39 163 11 238 26" />
      </svg>
    </h2>
  );
}
