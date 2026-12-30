"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { CutReveal } from "@/components/motion/CutReveal";
import { Panel, type Row } from "@/components/app/Panel";
import { clock, useLive, useReport, useSeconds } from "@/components/app/live";
import type { GemState } from "@/components/app/Gem";
import { BuyButton } from "./BuyButton";
import { siteContent } from "@/content";

/**
 * One turn of one session, over and over: Claude works, asks, works, is done.
 * The headline's answer, the menu bar and the panel all read from it. Pressing
 * Allow or Deny moves it on; left alone, it allows by itself.
 */
type Beat = "working" | "asking" | "resumed" | "done";
const LASTS: Record<Beat, number> = { working: 3600, asking: 7000, resumed: 3600, done: 5200 };
const NEXT: Record<Beat, Beat> = { working: "asking", asking: "resumed", resumed: "done", done: "working" };
const SHOWN: Record<Beat, { gem: GemState; bar: string; answer: string }> = {
  working: { gem: "working", bar: "2 Working", answer: "Not yet." },
  asking: { gem: "needsYou", bar: "1 Needs you", answer: "It needs you." },
  resumed: { gem: "working", bar: "2 Working", answer: "Not yet." },
  done: { gem: "done", bar: "Done", answer: "Yes." },
};

export function Hero() {
  const { hero } = siteContent;
  const { play } = useLive();
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { amount: 0.15 });
  const reduced = useReducedMotion();
  const [beat, setBeat] = useState<Beat>("working");
  const [pressing, setPressing] = useState(false);
  const seconds = useSeconds(visible);
  const shown = SHOWN[beat];
  useReport(ref, shown.gem, shown.bar);

  useEffect(() => {
    if (!visible) return;
    const timers = [setTimeout(() => setBeat(NEXT[beat]), LASTS[beat])];
    if (beat === "asking") timers.push(setTimeout(() => setPressing(true), LASTS.asking - 260));
    return () => {
      timers.forEach(clearTimeout);
      setPressing(false);
    };
  }, [beat, visible]);

  const rows = useMemo<Row[]>(() => {
    const answer = (sound: "approve" | "deny") => () => {
      play(sound);
      setBeat("resumed");
    };
    return [
      {
        id: "migration", name: "Add the migration", project: "webapp", branch: "feat/billing-v2", model: "Opus 5.6", mode: "Manual",
        cost: "$1.84", tokens: "519k", context: 62,
        group: beat === "asking" ? "Needs you" : beat === "done" ? "Done" : "Working",
        gem: shown.gem,
        time: beat === "done" ? "now" : clock(100 + seconds),
        note: beat === "done" ? "took 3:02" : undefined,
        body: beat === "asking" && (
          <>
            <code className="cmd">$ pnpm prisma migrate dev</code>
            <span className="row-buttons">
              <button type="button" className={`kit kit-primary ${pressing ? "kit-down" : ""}`} onClick={answer("approve")}>Allow</button>
              <button type="button" className="kit" onClick={answer("deny")}>Deny</button>
              <a className="kit" href="#answer">Review</a>
            </span>
          </>
        ),
      },
      { id: "parser", name: "Refactor the parser", project: "api", branch: "refactor/parser", model: "Sonnet 5.6", mode: "Accept edits", cost: "$0.96", tokens: "304k", context: 48, group: "Working", gem: "working", time: clock(325 + seconds) },
      { id: "readme", name: "Write the README", project: "scratch", branch: "main", model: "Haiku 5.5", cost: "$0.11", tokens: "88k", context: 12, group: "Done", gem: "done", time: "3m ago", note: "took 1:14" },
    ];
  }, [beat, pressing, seconds, shown.gem, play]);

  return (
    <section ref={ref} className="relative overflow-hidden" aria-labelledby="hero-title">
      <div className="shell hero">
        <div className="hero-words">
          <h1 id="hero-title">
            <CutReveal lines={hero.headline} delay={0.08} />
          </h1>
          <p className="hero-answer" data-state={shown.gem} aria-hidden="true">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={shown.answer}
                initial={reduced ? { opacity: 0 } : { y: "100%" }}
                animate={reduced ? { opacity: 1 } : { y: "0%" }}
                exit={reduced ? { opacity: 0 } : { y: "-100%" }}
                transition={{ duration: 0.42, ease: [0.16, 0.77, 0.3, 1] }}
              >
                {shown.answer}
              </motion.span>
            </AnimatePresence>
          </p>
          <p className="lede hero-lede">{hero.subline}</p>
          <div className="hero-cta">
            <BuyButton label={hero.cta} />
            <p className="text-[14px] text-[var(--text-3)]">{hero.requirements}</p>
          </div>
        </div>
        <motion.div
          className="hero-panel"
          data-state={shown.gem}
          initial={reduced ? false : { opacity: 0, y: -24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 0.77, 0.3, 1] }}
        >
          <Panel rows={rows} />
        </motion.div>
      </div>
    </section>
  );
}
