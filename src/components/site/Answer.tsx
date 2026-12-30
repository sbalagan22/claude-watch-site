"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { GEM, Gem, Icon } from "@/components/app/Gem";
import { useLive, useReport } from "@/components/app/live";
import { siteContent } from "@/content";

type Answered = "allowed" | "denied" | null;

/**
 * Claude's prompt in a terminal and the same request in the app. Answer here
 * and the terminal goes on. Titles and warnings are the app's own rules.
 */
export function Answer() {
  const { answer } = siteContent;
  const { play } = useLive();
  const ref = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState<Answered>(null);
  const [armed, setArmed] = useState(false);
  /** The answer once it has reached the terminal. */
  const [landed, setLanded] = useState<Answered>(null);
  const [spark, setSpark] = useState<{ x: number[]; y: number[] }>();
  const table = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const ask = answer.requests[index];
  const risky = ask.warnings.length > 0;
  useReport(ref, answered ? "working" : "needsYou", answered ? "1 Working" : "1 Needs you");

  useEffect(() => {
    if (!answered) return;
    const id = setTimeout(() => {
      setAnswered(null);
      setLanded(null);
      setIndex((i) => (i + 1) % answer.requests.length);
    }, 3400);
    return () => clearTimeout(id);
  }, [answered, answer.requests.length]);

  // As in the app: the second click has to come within a few seconds.
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(id);
  }, [armed]);

  function decide(what: "allowed" | "denied", button: Element) {
    if (answered) return;
    if (what === "allowed" && risky && !armed) return setArmed(true);
    setArmed(false);
    play(what === "allowed" ? "approve" : "deny");
    setAnswered(what);
    const room = table.current?.getBoundingClientRect(), to = table.current?.querySelector(".term-dot")?.getBoundingClientRect();
    if (reduced || !room || !to) return setLanded(what);
    const b = button.getBoundingClientRect();
    const x = [b.left + b.width / 2 - room.left, to.left + 4 - room.left], y = [b.top + 20 - room.top, to.top + 4 - room.top];
    setSpark({ x: [x[0], (x[0] + x[1]) / 2, x[1]], y: [y[0], Math.min(...y) - 40, y[1]] });
  }

  const slide = reduced ? {} : { x: 24 };

  return (
    <section id="answer" ref={ref} className="section" aria-labelledby="answer-title">
      <div className="shell">
        <div className="intro">
          <h2 id="answer-title">{answer.title}</h2>
          <p className="lede">{answer.lede}</p>
        </div>

        <div ref={table} className="answer">
          {spark && answered && (
            <motion.svg
              className="spark"
              viewBox="0 0 36 36"
              aria-hidden="true"
              style={{ color: answered === "allowed" ? "#9DBB8A" : "#E0675A" }}
              initial={{ x: spark.x[0], y: spark.y[0], scale: 0.6 }}
              animate={{ x: spark.x, y: spark.y, scale: [0.6, 1, 0.4] }}
              transition={{ duration: 0.5, ease: "easeInOut", y: { duration: 0.5, ease: ["easeOut", "easeIn"] } }}
              onAnimationComplete={() => {
                setSpark(undefined);
                setLanded(answered);
              }}
            >
              <path d={GEM} fill="currentColor" />
            </motion.svg>
          )}
          <div className="app term" data-landed={landed ?? ""} aria-hidden="true">
            <div className="term-bar"><i /><i /><i /><span>{ask.folder}</span></div>
            <div className="term-body">
              <p className="app-muted">&gt; {ask.prompt}</p>
              <p><span className="term-dot" data-on={landed ?? ""} />Bash({ask.command})</p>
              <AnimatePresence mode="wait" initial={false}>
                {landed ? (
                  <motion.div key="after" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {(landed === "allowed" ? ask.output : ["Denied. Claude will do something else."]).map((line, i) => (
                      <motion.p key={line} className="app-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 + i * 0.35 }}>
                        &nbsp;&nbsp;{line}
                      </motion.p>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div key={`ask-${index}`} className="term-ask" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <p>Do you want to proceed?</p>
                    <p className="term-pick">❯ 1. Yes</p>
                    <p>&nbsp;&nbsp;2. No, and tell Claude what to do differently</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>


          <div className="app review">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={index} initial={{ opacity: 0, ...slide }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, ...(reduced ? {} : { x: -24 }) }} transition={{ duration: 0.28 }}>
                <div className="review-head">
                  <Gem state={answered ? "working" : "needsYou"} size={30} />
                  <div>
                    <h3>Run this command?</h3>
                    <p className="app-muted">{ask.session}</p>
                  </div>
                </div>
                <code className="cmd">$ {ask.command}</code>
                {ask.warnings.map((w) => (
                  <div key={w.title} className="warn">
                    <Icon name="warning" size={16} />
                    <p><b>{w.title}</b>{w.detail}</p>
                  </div>
                ))}
                <dl className="facts">
                  <dt>Tool</dt><dd>Bash</dd>
                  <dt>Runs in</dt><dd>{ask.folder}</dd>
                  <dt>Branch</dt><dd>{ask.branch}</dd>
                </dl>
              </motion.div>
            </AnimatePresence>
            <div className="review-foot">
              <button type="button" className="kit" disabled={!!answered} onClick={(e) => decide("denied", e.currentTarget)}>
                {answered === "denied" ? "Denied" : "Deny"}
              </button>
              <button type="button" className="kit kit-primary" disabled={!!answered} onClick={(e) => decide("allowed", e.currentTarget)}>
                {answered === "allowed" ? "Allowed" : armed ? "Click again to allow" : "Allow once"}
              </button>
            </div>
          </div>
        </div>

        <ul className="points">
          {answer.points.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.line}</p></li>)}
        </ul>
      </div>
    </section>
  );
}
