"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Photobooth from "@/components/Photobooth";
import { ModeSwitch } from "@/components/GiftMode";

export default function PhotoboothPage() {
  return <>
    <Navbar/>
    <main className="booth-page">
      <Link className="ink-link" href="/#memories">← Our memories</Link>
      <header>
        <p className="chapter-label">Mark &amp; Aiseil · A ticket for two</p>
        <h1 className="chapter-title">Date night <em>photobooth</em></h1>
        <p className="chapter-note">Four little poses. One more memory together.</p>
      </header>
      <Photobooth />
      <footer><ModeSwitch/></footer>
    </main>
  </>;
}
