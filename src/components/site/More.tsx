"use client";

import { useRef, useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { Icon } from "@/components/app/Gem";
import { Panel, type Row } from "@/components/app/Panel";
import { useReport } from "@/components/app/live";
import { siteContent } from "@/content";

/** The rest of the app: a line each, with the thing itself under it. */
export function More() {
  const { more } = siteContent;
  const ref = useRef<HTMLElement>(null);
  useReport(ref, "idle", "");
  const demos = [<Places key="j" />, <Details key="d" />, <Awake key="a" />, <Density key="s" />, <Keys key="k" />, <Private key="p" />];
  return (
    <section id="more" ref={ref} className="section" aria-labelledby="more-title">
      <div className="shell">
        <div className="intro"><h2 id="more-title">{more.title}</h2></div>
        <ul className="more">
          {more.items.map((item, i) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.line}</p>
              <div className="more-demo">{demos[i]}</div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PLACES = ["Terminal", "iTerm2", "tmux", "Warp", "kitty", "WezTerm", "Ghostty", "VS Code", "Cursor", "Windsurf"];

function Places() {
  return <ul className="places">{PLACES.map((p) => <li key={p}>{p}</li>)}</ul>;
}

const TASKS = ["Read the billing schema", "Write the migration", "Backfill existing accounts"];

function Details() {
  return (
    <div className="app details">
      <p><b>Tasks</b> <span className="app-muted">2 of 3</span></p>
      {TASKS.map((t, i) => (
        <p key={t} className={i < 2 ? "app-muted" : ""}><Icon name={i < 2 ? "check" : "todo"} size={14} />{t}</p>
      ))}
      <p className="details-files"><b>Files</b> <span className="app-muted">4</span><span className="plus">+96</span><span className="minus">−12</span></p>
    </div>
  );
}

function Awake() {
  const [minutes, setMinutes] = useState(5);
  return (
    <label className="awake">
      <span>Keep it on for <b>{minutes} {minutes === 1 ? "minute" : "minutes"}</b> after the last session</span>
      <input type="range" min={1} max={60} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} style={{ "--at": `${((minutes - 1) / 59) * 100}%` } as CSSProperties} aria-label="Minutes" />
    </label>
  );
}

const ROWS: Row[] = [
  { id: "a", group: "Working", gem: "working", name: "Refactor the parser", project: "api", branch: "refactor/parser", model: "Sonnet 5.6", time: "5:25", cost: "$0.96", tokens: "304k", context: 48 },
];

function Density() {
  const [compact, setCompact] = useState(false);
  return (
    <div className="density">
      <div className="seg" role="group" aria-label="Row size">
        {["Comfortable", "Compact"].map((name) => {
          const on = (name === "Compact") === compact;
          return (
            <button key={name} type="button" aria-pressed={on} onClick={() => setCompact(name === "Compact")}>
              {on && <motion.i layoutId="density" transition={{ type: "spring", stiffness: 500, damping: 42 }} />}
              <span>{name}</span>
            </button>
          );
        })}
      </div>
      <Panel rows={ROWS} compact={compact} footer={false} />
    </div>
  );
}

const SHORTCUTS = [["C", "Open the panel"], ["J", "Jump to the next one that needs you"]];

function Keys() {
  return (
    <ul className="keys">
      {SHORTCUTS.map(([key, title]) => (
        <li key={key}><span><kbd>⌘</kbd><kbd>⌥</kbd><kbd>{key}</kbd></span>{title}</li>
      ))}
    </ul>
  );
}

function Private() {
  return (
    <ul className="private">
      {siteContent.more.private.map((p) => <li key={p}><Icon name="check" size={15} />{p}</li>)}
    </ul>
  );
}
