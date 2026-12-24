"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";
import NextImage from "next/image";
import Navbar from "@/components/Navbar";
import ScrapbookCover from "@/components/ScrapbookCover";
import MemoriesGallery from "@/components/MemoriesGallery";
import BucketList from "@/components/BucketList";
import Keepsakes from "@/components/Keepsakes";
import { ModeSwitch } from "@/components/GiftMode";
import SakuraPetals from "@/components/SakuraPetals";
import { readFrame, position, previewPhoto } from "@/lib/photoFrame";
import { useSitePhotosState } from "@/lib/sitePhotos";
import { useHydrated } from "@/lib/useHydrated";
import { ChristmasGreeting, ChristmasScene } from "@/components/ChristmasGreeting";
import christmas from "@/components/ChristmasGreeting.module.css";
import { SoundButton, useScrapbookSound } from "@/components/ScrapbookSound";


/* ─── Story Sequence Data ─────────────────────────────────────── */
interface StoryStep {
  text: string;
  image: string;
  christmas?: boolean;
}

const STORY_STEPS: StoryStep[] = [
  { text: "Hello babi...", image: "" },
  { text: "Merry Christmas, babi.", image: "/memory1.jpg", christmas: true },
  { text: "Narealize ko, na ang dami na nating memories together...", image: "/memory2.jpg" },
  { text: "Andun yung kulitan, labing-labing, and syempre pati mga away ehe xd lol lmao", image: "/memory3.jpg" },
  { text: "at syempre, mas dadami pa yun. Kaya ginawa ko ito para sa atin...", image: "/memory4.jpg" },
  { text: "Para meron tayong special place to store them and make more dahil may photobooth dito HAHA", image: "/memory5.jpg" },
  { text: "This is a place just for us. For everything we are, and everything we are going to be.", image: "/memory6.jpg" },
  { text: "Muwah~~", image: "/memory7.jpg" },
];

/* ─── Framer Motion variants ──────────────────────────────────── */
const CUBIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ── Page ────────────────────────────────────────────────────── */
export default function Home() {
  const reduceMotion = useReducedMotion();
  /* ── Storybook State ── */
  const { photos: saved, status, retry } = useSitePhotosState();
  const [changes, setChanges] = useState<Record<string, string>>({});
  const photos = useMemo(() => ({ ...saved, ...changes }), [saved, changes]);
  const { playCue } = useScrapbookSound();
  const introChecked = useHydrated();
  const [storyActive, setStoryActive] = useState(() => {
    try { return localStorage.getItem("aiseil-intro-seen") !== "yes"; } catch { return true; }
  });
  useEffect(() => {
    if (!introChecked || storyActive) return;
    const section = window.location.hash;
    if (["#memories", "#bucket-list", "#notes", "#letters"].includes(section)) {
      document.getElementById(section.slice(1))?.scrollIntoView();
    }
  }, [introChecked, storyActive, status]);
  const [currentStep, setCurrentStep] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [showOpenButton, setShowOpenButton] = useState(false);

  /* Preload the images actually selected for the story. */
  useEffect(() => {
    if (!storyActive || status !== "ready") return;
    const index = currentStep + 1;
    const step = STORY_STEPS[index];
    if (!step) return;
    const img = new Image();
    img.src = previewPhoto(readFrame(photos[`story-${index}`] || step.image).src, "story");
  }, [photos, status, storyActive, currentStep]);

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
      const next = STORY_STEPS[currentStep + 1];
      if (next.christmas) playCue("chime");
      setDisplayedText("");
      setIsTyping(!next.christmas);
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

  const { src: image, frame } = readFrame(photos[`story-${currentStep}`] ||
    (status === "ready" ? STORY_STEPS[currentStep].image : ""));
  const currentStepData = { ...STORY_STEPS[currentStep], image: previewPhoto(image, "story") };
  const darkSlide = currentStep > 0 || !!image;

  return (
    <>
      {/* ── CINEMATIC STORYBOOK INTRO OVERLAY ─────────────────── */}
      <AnimatePresence>
        {introChecked && storyActive && (
          <motion.div
            key="storybook-intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.85, ease: CUBIC }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 select-none overflow-hidden bg-[#181314]"
          >
            <SoundButton intro />
            <form action="/api/lock" method="post" className="intro-lock">
              <button type="submit" className="scrapbook-lock" aria-label="Lock scrapbook">Lock</button>
            </form>
            {currentStep < STORY_STEPS.length - 1 && (
              <button
                type="button"
                aria-label={isTyping ? "Show full message" : "Next slide"}
                className="absolute inset-0 z-20 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-rose-300"
                onClick={handleScreenTap}
              />
            )}
            {/* Background Images Crossfade */}
            <AnimatePresence mode="sync">
              {currentStepData.image ? (
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute inset-0 bg-[#181314] ${currentStepData.christmas ? christmas.portrait : ""}`}
                >
                  <NextImage
                    alt=""
                    unoptimized
                    loading="eager"
                    width={1600}
                    height={1200}
                    src={currentStepData.image}
                    className="w-full h-full"
                    style={{ objectFit: frame.fit, objectPosition: position(frame) }}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key={darkSlide ? "night-bg" : "gradient-bg"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9 }}
                  className="absolute inset-0"
                  style={{
                    background: darkSlide ? "radial-gradient(ellipse at center, #633832, #210e19)" : "#e9e2dd",
                  }}
                />
              )}
            </AnimatePresence>

            {/* Dark Romantic Overlay (for photo steps) or Soft Overlay (for gradient) */}
            <div
              className={`absolute inset-0 transition-colors duration-700 ${
                darkSlide ? (currentStepData.christmas ? christmas.shade : "bg-black/60") : "bg-white/10"
              }`}
            />

            {/* Subtle Vignette */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: currentStepData.christmas ? undefined : darkSlide
                  ? "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)"
                  : "radial-gradient(ellipse at center, transparent 50%, rgba(244,114,182,0.15) 100%)",
              }}
            />


            {currentStepData.christmas && <ChristmasScene />}

            {/* Top Step Progress Indicator */}
            <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20 pointer-events-none">
              {STORY_STEPS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    idx === currentStep
                      ? (darkSlide ? "w-7 bg-white" : "w-7 bg-rose-900/60")
                      : idx < currentStep
                      ? darkSlide
                        ? "w-2.5 bg-white/70"
                        : "w-2.5 bg-pink-600/60"
                      : darkSlide
                      ? "w-2 bg-white/20"
                      : "w-2 bg-pink-900/15"
                  }`}
                />
              ))}
            </div>

            {/* Story Text Box */}
            <div className="relative z-10 w-full max-w-2xl text-center px-4 flex flex-col items-center">
              {currentStepData.christmas ? <ChristmasGreeting text={currentStepData.text} /> : (
              <h2
                aria-label={currentStepData.text}
                className={`text-3xl sm:text-4xl md:text-5xl font-normal leading-relaxed tracking-tight ${
                  darkSlide
                    ? "text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]"
                    : "text-[#493c39]"
                }`}
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                <span>{displayedText}</span>
                {isTyping && (
                  <span
                    className={`inline-block w-0.5 h-6 sm:h-9 ml-1.5 align-middle animate-pulse ${
                      darkSlide ? "bg-pink-300" : "bg-[#ec4899]"
                    }`}
                  />
                )}
              </h2>
              )}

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
                  darkSlide ? "text-white/85" : "text-pink-900/70"
                }`}
              >
                <span className="whitespace-nowrap">Tap anywhere to continue</span>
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
        <ScrapbookCover photos={photos} replay={handleReplayStory} />
        <MemoriesGallery photos={photos} status={status} retry={retry}
          onChange={rows => setChanges(current => ({ ...current, ...rows }))} />
        {status === "ready" && <>
          <BucketList photos={photos} onChange={rows => setChanges(current => ({ ...current, ...rows }))} />
          <Keepsakes photos={photos} onChange={rows => setChanges(current => ({ ...current, ...rows }))} />
        </>}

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
            <ModeSwitch />
          </motion.div>
        </footer>
      </main>
      </>}
    </>
  );
}
