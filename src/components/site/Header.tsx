"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Gem, Icon } from "@/components/app/Gem";
import { useLive } from "@/components/app/live";

/**
 * The page's header is a Mac menu bar with the app's own item in it. On the
 * front page the item follows what you are reading.
 */
export function Header() {
  const { status, muted, toggleSound } = useLive();
  return (
    <header className="menubar">
      <div className="menubar-in">
        <Link href="/" className="menubar-name" aria-label="Claude Watch home">
          <img src="/brand/mark-64.webp" alt="" width={20} height={20} decoding="async" />
          <span>Claude Watch</span>
        </Link>
        <nav aria-label="Primary" className="menubar-nav">
          <Link href="/#iphone" className="max-[430px]:hidden">iPhone</Link>
          <Link href="/#answer" className="max-lg:hidden">Permissions</Link>
          <Link href="/#usage" className="max-lg:hidden">Usage</Link>
          <Link href="/#states" className="max-lg:hidden">States</Link>
          <Link href="/changelog" className="max-sm:hidden">Changelog</Link>
          <Link href="/#download">Download</Link>
        </nav>
        <div className="menubar-right">
          <span className="menubar-item" aria-hidden="true">
            <Gem state={status.state} size={17} />
            <AnimatePresence mode="popLayout" initial={false}>
              {status.text && (
                <motion.span
                  key={status.text}
                  className="max-[380px]:hidden"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  {status.text}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
          <button type="button" className="menubar-sound" onClick={toggleSound} aria-pressed={!muted} aria-label="Sound" title={muted ? "Turn sound on" : "Turn sound off"}>
            <Icon name={muted ? "mute" : "speaker"} size={16} />
          </button>
          <Clock />
        </div>
      </div>
    </header>
  );
}

/** The visitor's own time, once the page is running. */
function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const show = () => {
      const d = new Date();
      setNow(`${d.toLocaleDateString("en-US", { weekday: "short" })} ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`);
    };
    show();
    const id = setInterval(show, 5000);
    return () => clearInterval(id);
  }, []);
  return <span className="menubar-clock" aria-hidden="true">{now}</span>;
}
