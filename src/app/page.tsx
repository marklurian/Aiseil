"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import TimeVault from "@/components/TimeVault";
import MemoriesGallery from "@/components/MemoriesGallery";
import BucketList from "@/components/BucketList";
import SakuraPetals from "@/components/SakuraPetals";
import { readFrame, position } from "@/lib/photoFrame";
import { useSitePhotos } from "@/lib/sitePhotos";


/* ─── Story Sequence Data ─────────────────────────────────────── */
interface StoryStep {
  text: string;
  image: string;
}

const STORY_STEPS: StoryStep[] = [
  { text: "Hello babi...", image: "" },
  { text: "Merry Christmas, babi.", image: "/memory1.jpg" },
  { text: "Narealize ko, na ang dami na nating memories together...", image: "/memory2.jpg" },
  { text: "Andun yung kulitan, labing-labing, and syempre pati mga away ehe xd lol lmao", image: "/memory3.jpg" },
  { text: "at syempre, mas dadami pa yun. Kaya ginawa ko ito para sa atin...", image: "/memory4.jpg" },
  { text: "Para meron tayong special place to store them and make more dahil may photobooth dito HAHA", image: "/memory5.jpg" },
  { text: "This is a place just for us. For everything we are, and everything we are going to be.", image: "/memory6.jpg" },
  { text: "Muwah~~", image: "/memory7.jpg" },
];

/* ─── Framer Motion variants ──────────────────────────────────── */
const CUBIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

const heroTitle = {
  hidden: { opacity: 0, y: 44 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.75, ease: CUBIC } },
};
const heroSub = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.22, duration: 0.65, ease: "easeOut" as const },
  },
};
const heroCta = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.42, duration: 0.55, ease: "easeOut" as const },
  },
};

/* ── Decorative divider ──────────────────────────────────────── */
function SectionDivider({ label }: { label: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="flex items-center gap-3 my-12"
    >
      <div
        className="h-px flex-1"
        style={{
          background: "linear-gradient(90deg, transparent, var(--border-glass))",
        }}
      />
      <div className="flex items-center gap-2">
        <Heart
          size={10}
          fill="currentColor"
          strokeWidth={0}
          style={{ color: "var(--text-label)" }}
        />
        <span
          className="text-[10px] uppercase tracking-[0.2em] font-semibold"
          style={{ color: "var(--text-faint)" }}
        >
          {label}
        </span>
        <Heart
          size={10}
          fill="currentColor"
          strokeWidth={0}
          style={{ color: "var(--text-label)" }}
        />
      </div>
      <div
        className="h-px flex-1"
        style={{
          background: "linear-gradient(90deg, var(--border-glass), transparent)",
        }}
      />
    </motion.div>
  );
}

/* ── Page ────────────────────────────────────────────────────── */
export default function Home() {
  const reduceMotion = useReducedMotion();
  /* ── Storybook State ── */
  const photos = useSitePhotos();
  const [storyActive, setStoryActive] = useState(false);
  const [introChecked, setIntroChecked] = useState(false);
  useEffect(() => {
    try { setStoryActive(localStorage.getItem("aiseil-intro-seen") !== "yes"); } catch { setStoryActive(true); }
    setIntroChecked(true);
  }, []);
  useEffect(() => {
    if (!introChecked || storyActive) return;
    const section = window.location.hash;
    if (section === "#memories" || section === "#bucket-list") {
      document.getElementById(section.slice(1))?.scrollIntoView();
    }
  }, [introChecked, storyActive]);
  const [currentStep, setCurrentStep] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [showOpenButton, setShowOpenButton] = useState(false);

  /* Preload the images actually selected for the story. */
  useEffect(() => {
    STORY_STEPS.forEach((step, index) => {
      const source = readFrame(photos[`story-${index}`] || step.image).src;
      if (source) { const img = new Image(); img.src = source; }
    });
  }, [photos]);

  useEffect(() => {
    if (!storyActive || !isTyping) return;
    const target = STORY_STEPS[currentStep].text;
    let index = 0;
    const interval = setInterval(() => {
      index += 1;
      setDisplayedText(target.slice(0, index));
      if (index >= target.length) setIsTyping(false);
    }, 42);
    return () => clearInterval(interval);
  }, [currentStep, storyActive, isTyping]);

  useEffect(() => {
    if (!storyActive || isTyping || currentStep !== STORY_STEPS.length - 1) return;
    const timeout = setTimeout(() => setShowOpenButton(true), 2000);
    return () => clearTimeout(timeout);
  }, [currentStep, storyActive, isTyping]);

  /* Screen Tap Handler */
  const handleScreenTap = () => {
    // On Step 7, disable the screen tap to advance per instructions
    if (currentStep >= STORY_STEPS.length - 1) {
      return;
    }

    if (isTyping) {
      // If tapped while still typing, immediately complete the line
      setDisplayedText(STORY_STEPS[currentStep].text);
      setIsTyping(false);
    } else {
      // Advance to next step
      setDisplayedText("");
      setIsTyping(true);
      setCurrentStep((prev) => prev + 1);
    }
  };

  /* Replay Story Handler */
  const handleReplayStory = () => {
    setCurrentStep(0);
    setDisplayedText("");
    setShowOpenButton(false);
    setIsTyping(true);
    setStoryActive(true);
  };

  const { src: image, frame } = readFrame(photos[`story-${currentStep}`] || STORY_STEPS[currentStep].image);
  const currentStepData = { ...STORY_STEPS[currentStep], image };

  return (
    <>
      {/* ── CINEMATIC STORYBOOK INTRO OVERLAY ─────────────────── */}
      <AnimatePresence>
        {storyActive && (
          <motion.div
            key="storybook-intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.85, ease: CUBIC }}
            onClick={handleScreenTap}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 select-none cursor-pointer overflow-hidden bg-[#181314]"
          >
            {/* Background Images Crossfade */}
            <AnimatePresence mode="sync">
              {currentStepData.image ? (
                <motion.div
                  key={currentStepData.image}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url("${currentStepData.image}")`, backgroundSize: frame.fit, backgroundPosition: position(frame), backgroundRepeat: "no-repeat", backgroundColor: "#181314" }}
                />
              ) : (
                <motion.div
                  key="gradient-bg"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9 }}
                  className="absolute inset-0"
                  style={{
                    background:
                      "#e9e2dd",
                  }}
                />
              )}
            </AnimatePresence>

            {/* Dark Romantic Overlay (for photo steps) or Soft Overlay (for gradient) */}
            <div
              className={`absolute inset-0 transition-colors duration-700 ${
                currentStepData.image
                  ? "bg-black/60"
                  : "bg-white/10"
              }`}
            />

            {/* Subtle Vignette */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: currentStepData.image
                  ? "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)"
                  : "radial-gradient(ellipse at center, transparent 50%, rgba(244,114,182,0.15) 100%)",
              }}
            />


            {/* Top Step Progress Indicator */}
            <div className="absolute top-7 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
              {STORY_STEPS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    idx === currentStep
                      ? "w-7 bg-white"
                      : idx < currentStep
                      ? currentStepData.image
                        ? "w-2.5 bg-white/70"
                        : "w-2.5 bg-pink-600/60"
                      : currentStepData.image
                      ? "w-2 bg-white/20"
                      : "w-2 bg-pink-900/15"
                  }`}
                />
              ))}
            </div>

            {/* Story Text Box */}
            <div className="relative z-10 w-full max-w-2xl text-center px-4 flex flex-col items-center">
              <h2
                className={`text-3xl sm:text-4xl md:text-5xl font-normal leading-relaxed tracking-tight ${
                  currentStepData.image
                    ? "text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]"
                    : "text-[#493c39]"
                }`}
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                <span>{displayedText}</span>
                {isTyping && (
                  <span
                    className={`inline-block w-0.5 h-6 sm:h-9 ml-1.5 align-middle animate-pulse ${
                      currentStepData.image ? "bg-pink-300" : "bg-[#ec4899]"
                    }`}
                  />
                )}
              </h2>

              {/* Reveal Button on Step 7 (after 2 seconds) */}
              <AnimatePresence>
                {currentStep === 7 && showOpenButton && (
                  <motion.div
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.7, ease: CUBIC }}
                    className="intro-reveal"
                  >
                    <motion.button
                      type="button"
                      whileHover={reduceMotion ? undefined : { y: -3 }}
                      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        try { localStorage.setItem("aiseil-intro-seen", "yes"); } catch {}
                        setStoryActive(false);
                      }}
                      className="intro-open-button"
                      aria-label="Open Our Scrapbook"
                    >

                      <span>
                        Open Our Scrapbook
                      </span>

                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Tap Hint (Disabled on Step 7) */}
            {currentStep < 7 && (
              <motion.div
                animate={{ opacity: [0.35, 0.85, 0.35], y: [0, 2, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className={`absolute bottom-7 left-1/2 -translate-x-1/2 text-[10.5px] font-semibold tracking-widest uppercase flex items-center gap-1.5 pointer-events-none z-20 ${
                  currentStepData.image ? "text-white/70" : "text-pink-900/60"
                }`}
              >
                <span>Tap anywhere to continue</span>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {introChecked && !storyActive && <>
      {/* ── Background radial blobs ───────────────────────────── */}
      <div
        className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="absolute -top-40 -left-40 w-[700px] h-[700px] rounded-full"
          style={{
            background: `radial-gradient(circle, var(--blob-1) 0%, transparent 70%)`,
            transition: "background 0.4s ease",
          }}
        />
        <div
          className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full"
          style={{
            background: `radial-gradient(circle, var(--blob-2) 0%, transparent 70%)`,
            transition: "background 0.4s ease",
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] rounded-full"
          style={{
            background: `radial-gradient(ellipse, var(--blob-3) 0%, transparent 70%)`,
            transition: "background 0.4s ease",
          }}
        />
      </div>

      {/* Floating sakura flowers */}
      <SakuraPetals />


      <Navbar />

      <main className="relative z-10 flex flex-col min-h-screen px-4 sm:px-6">
        {/* ── HERO SECTION ──────────────────────────────────────── */}
        <section
          className="flex flex-col items-center justify-center text-center pt-36 pb-12"
          aria-labelledby="hero-heading"
        >
          {/* Eyebrow tag & Replay Story Button */}
          <div className="flex items-center gap-2 mb-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.82 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "backOut" }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-widest"
              style={{
                background: "var(--bg-tag)",
                border: "1px solid var(--border-glass)",
                boxShadow: "0 2px 14px rgba(249,168,212,0.12)",
                color: "var(--text-body)",
              }}
            >

              A Christmas gift for Aiseil

            </motion.div>

            <button
              type="button"
              onClick={handleReplayStory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10.5px] font-semibold text-pink-600 dark:text-pink-300 bg-pink-100/60 dark:bg-pink-950/40 border border-pink-200/60 hover:scale-104 transition-all"
              title="Replay the Christmas story"
            >

              Replay Intro
            </button>
          </div>

          {/* H1 */}
          <motion.h1
            id="hero-heading"
            variants={heroTitle}
            initial="hidden"
            animate="visible"
            className="text-5xl sm:text-6xl md:text-[4.5rem] font-bold leading-[1.08] tracking-tight"
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--text-heading-hero)",
            }}
          >
            Every moment
            <br />
            <span
              className="italic"
              style={{
                background:
                  "var(--text-heading)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              with you
            </span>
          </motion.h1>

          {/* Decorative serif quote */}
          <motion.p
            variants={heroSub}
            initial="hidden"
            animate="visible"
            className="mt-5 max-w-md text-base sm:text-[1.05rem] font-light leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            A little place for our favorite memories, and all the ones we have yet to make.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            variants={heroCta}
            initial="hidden"
            animate="visible"
            className="mt-8 flex items-center gap-3 flex-wrap justify-center"
          >
            <a className="keepsake-button album-cover" href="#memories">Explore our memories</a>

            <Link className="keepsake-button booth-ticket" href="/photobooth">Open photobooth</Link>
          </motion.div>

          {/* Time Together counter */}
          <TimeVault />
        </section>

        {/* ── SECTION DIVIDER: MEMORIES ─────────────────────────── */}
        <SectionDivider label="Our Scrapbook Gallery" />

        {/* ── MEMORIES GALLERY (MASONRY GRID) ──────────────────── */}
        <MemoriesGallery />

        {/* ── SECTION DIVIDER: BUCKET LIST ──────────────────────── */}
        <SectionDivider label="Adventures & Dreams" />

        {/* ── BUCKET LIST (SCRAPBOOK BOARD) ────────────────────── */}
        <BucketList />

        {/* ── FOOTER ───────────────────────────────────────────── */}
        <footer className="mt-auto pb-10 pt-16 text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center gap-2"
          >
            <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
              <span>Made with</span>
              <Heart
                size={12}
                fill="currentColor"
                strokeWidth={0}
                className="text-pink-500 animate-pulse"
              />
              <span>for Aiseil · Mark &amp; Aiseil {new Date().getFullYear()}</span>
            </div>
            <p className="text-[10.5px] text-pink-400/80 font-serif italic">
              &ldquo;Forever and always, one memory at a time.&rdquo;
            </p>
          </motion.div>
        </footer>
      </main>
      </>}
    </>
  );
}
