"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { Gem, Ring, type GemState } from "@/components/app/Gem";
import { Heat } from "@/components/app/Heat";
import { useLive, useReport } from "@/components/app/live";
import { siteContent } from "@/content";

const EASE = [0.16, 0.77, 0.3, 1] as const;
const RANGES = {
  Day: { title: "Today", tokens: 3.1, cost: "$7.42", labels: ["Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue"], bars: [42, 71, 88, 12, 9, 64, 57] },
  Week: { title: "This week", tokens: 21.8, cost: "$51.30", labels: ["Nov 17", "Nov 24", "Dec 1", "Dec 8", "Dec 15", "Dec 22"], bars: [34, 52, 47, 90, 66, 72] },
  Month: { title: "December", tokens: 91.4, cost: "$214.60", labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], bars: [18, 26, 44, 39, 71, 92] },
} as const;
type Range = keyof typeof RANGES;

export function Usage() {
  const { usage } = siteContent;
  const { play } = useLive();
  const ref = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const seen = useInView(board, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [range, setRange] = useState<Range>("Month");
  const [limit, setLimit] = useState(64);
  const data = RANGES[range];

  const state: GemState = limit >= 100 ? "limitReached" : limit >= 90 ? "limitNear" : "working";
  const text = limit >= 100 ? "1h 59m" : limit >= 90 ? `2 Working · ${limit}%` : "2 Working";
  useReport(ref, state, text);

  function drag(next: number) {
    if (next >= 100 && limit < 100) play("limit-reached");
    else if (next >= 90 && limit < 90) play("limit-near");
    else if (next < 90 && limit >= 100) play("limit-reset");
    setLimit(next);
  }
  const ring = limit >= 90 ? "var(--ring-red)" : limit >= 75 ? "var(--ring-orange)" : limit >= 50 ? "var(--ring-yellow)" : "currentColor";

  return (
    <section id="usage" ref={ref} className="section" aria-labelledby="usage-title">
      <div className="shell">
        <div className="intro">
          <h2 id="usage-title">{usage.title}</h2>
          <p className="lede">{usage.lede}</p>
        </div>

        <div ref={board} className="app board">
          <div className="board-figures">
            <div className="seg" role="group" aria-label="Period">
              {(Object.keys(RANGES) as Range[]).map((r) => (
                <button key={r} type="button" aria-pressed={r === range} onClick={() => setRange(r)}>
                  {r === range && <motion.i layoutId="seg" transition={{ type: "spring", stiffness: 500, damping: 42 }} />}
                  <span>{r}</span>
                </button>
              ))}
            </div>
            <p className="app-muted board-title">{data.title}</p>
            <p className="board-big"><Count to={seen ? data.tokens : 0} /><span className="app-muted">tokens</span></p>
            <p className="app-muted">{data.cost} at API prices</p>
            <div className="bars">
              {data.bars.map((h, i) => (
                <div key={`${range}-${i}`}>
                  <span><motion.i data-now={i === data.bars.length - 1} initial={{ height: reduced ? `${h}%` : 0 }} animate={{ height: seen ? `${h}%` : 0 }} transition={{ duration: 0.6, delay: i * 0.05, ease: EASE }} /></span>
                  <small>{data.labels[i]}</small>
                </div>
              ))}
            </div>
          </div>
          <div className="board-year">
            <h3>Calendar</h3>
            <Heat weeks={20} shown={seen} />
            <h3>Projects</h3>
            {[["webapp", 78, "41.2M"], ["api", 52, "27.9M"], ["infra", 24, "12.6M"]].map(([name, w, n]) => (
              <div key={name} className="share">
                <div className="row-line"><span>{name}</span><b>{n}</b></div>
                <span className="bar bar-accent"><motion.i initial={{ width: 0 }} animate={{ width: seen ? `${w}%` : 0 }} transition={{ duration: 0.8, delay: 0.3, ease: EASE }} /></span>
              </div>
            ))}
          </div>
        </div>
        <p className="note">Sample figures. Cost is an estimate at API prices, not what your plan bills.</p>

        <div className="limit">
          <div>
            <h3>{usage.limit.title}</h3>
            <p>{usage.limit.line}</p>
          </div>
          <div className="limit-demo">
            <div className="limit-bar" aria-hidden="true">
              <span className="limit-ring"><Ring percent={limit} size={30} width={3.4} color={ring} /></span>
              <Gem state={state} size={34} />
              <span>{text}</span>
            </div>
            <label>
              <span>5 hour limit <b>{limit}%</b></span>
              <input type="range" min={0} max={100} value={limit} onChange={(e) => drag(Number(e.target.value))} style={{ "--at": `${limit}%` } as React.CSSProperties} aria-valuetext={`${limit}% used`} />
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}

function Count({ to }: { to: number }) {
  const ref = useRef<HTMLElement>(null);
  const from = useRef(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    const show = (v: number) => {
      from.current = v;
      if (ref.current) ref.current.textContent = `${v.toFixed(1)}M`;
    };
    if (reduced) return show(to);
    const run = animate(from.current, to, { duration: 0.9, ease: EASE, onUpdate: show });
    return () => run.stop();
  }, [to, reduced]);
  return <b ref={ref}>0.0M</b>;
}
