"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { Gem, Icon, Ring, type GemState } from "./Gem";

/** The app's panel, rebuilt in HTML so that it can be alive and be clicked. */

export type Row = {
  id: string;
  group: "Needs you" | "Working" | "Done";
  gem: GemState;
  name: string;
  project: string;
  branch: string;
  model: string;
  mode?: string;
  time: string;
  note?: string;
  cost: string;
  tokens: string;
  context: number;
  body?: ReactNode;
};

const ORDER = ["Needs you", "Working", "Done"] as const;
const SPRING = { type: "spring", stiffness: 420, damping: 40 } as const;

export function Panel({ rows, compact = false, fiveHour = 64, footer = true }: { rows: Row[]; compact?: boolean; fiveHour?: number; footer?: boolean }) {
  const reduced = useReducedMotion();
  const items = ORDER.flatMap((group) => {
    const found = rows.filter((r) => r.group === group);
    return found.length ? [{ key: group, head: group, count: found.length, ids: found.map((r) => r.id).join(" "), row: undefined }, ...found.map((row) => ({ key: row.id, head: undefined, count: 0, ids: row.id, row }))] : [];
  });
  return (
    <div className={`app panel ${compact ? "panel-compact" : ""}`}>
      <div className="panel-top">
        <span className="panel-search"><Icon name="search" /> Search sessions</span>
        <Icon name="usage" size={16} />
        <Icon name="settings" size={16} />
      </div>
      <div className="panel-list">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map(({ key, head, count, ids, row }) => (
            <motion.div
              key={key}
              data-ids={ids}
              layout={reduced ? false : "position"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={SPRING}
            >
              {row ? <SessionRow row={row} compact={compact} /> : <p className="panel-head">{head} <span>{count}</span></p>}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {footer && (
        <div className="panel-foot">
          <div>
            <span className="app-muted">Today</span>
            <b className="panel-today">3.1M <span className="app-muted">$7.42</span></b>
          </div>
          <Limit name="5 hour" percent={fiveHour} left="1h 59m" />
          <Limit name="Weekly" percent={38} left="2d 7h" />
        </div>
      )}
    </div>
  );
}

function Limit({ name, percent, left }: { name: string; percent: number; left: string }) {
  return (
    <div>
      <span className="panel-limit">
        <span className="app-muted">{name}</span> <b>{percent}%</b>
        <span className="app-muted panel-left"><Icon name="reset" size={11} />{left}</span>
      </span>
      <span className="bar"><i style={{ width: `${percent}%` }} /></span>
    </div>
  );
}

function SessionRow({ row, compact }: { row: Row; compact: boolean }) {
  const needs = row.group === "Needs you";
  return (
    <div className={`row ${needs ? "row-needs" : ""}`}>
      <span className="row-gem"><Gem state={row.gem} size={compact ? 18 : 32} /></span>
      <div className="row-main">
        <div className="row-line">
          <b className="row-name">{row.name}</b>
          <b className={`row-time ${row.group === "Done" ? "app-muted" : ""}`}>{row.time}</b>
        </div>
        <div className="row-line app-muted">
          <span className="row-place"><Icon name="folder" size={12} />{row.project}<Icon name="branch" size={12} /><span className="cut">{row.branch}</span></span>
          {compact ? <Figures row={row} /> : row.note && <span>{row.note}</span>}
        </div>
        {!compact && (
          <div className="row-line app-muted">
            <span className="row-place"><span className="app-text">{row.model}</span>{row.mode && <span className="tag">{row.mode}</span>}<Icon name="terminal" size={13} /></span>
            <Figures row={row} />
          </div>
        )}
        <AnimatePresence initial={false}>
          {row.body && (
            <motion.div key="body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SPRING} style={{ overflow: "hidden" }}>
              {row.body}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Figures({ row }: { row: Row }) {
  return (
    <span className="row-figures">
      <span className="row-cost">{row.cost}</span>
      <span>{row.tokens}</span>
      <Ring percent={row.context} />
      <b className="app-text">{row.context}%</b>
    </span>
  );
}
