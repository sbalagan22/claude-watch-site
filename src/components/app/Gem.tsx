"use client";

import { useId, type CSSProperties } from "react";

/**
 * The gem in all ten of its states, from the app's own vectors
 * (design/claude-watch-assets/svg). Motion is CSS, so it costs no renders and
 * stops by itself under Reduce Motion, where each state has a still picture.
 */
export type GemState =
  | "working" | "waiting" | "needsYou" | "done" | "failed"
  | "limitNear" | "limitReached" | "limitReset" | "idle" | "noSessions";

export const GEM = "M18 3C19.6 11 25 16.4 33 18C25 19.6 19.6 25 18 33C16.4 25 11 19.6 3 18C11 16.4 16.4 11 18 3Z";

const COLOR: Partial<Record<GemState, string>> = {
  needsYou: "var(--gem-accent)",
  done: "var(--gem-accent)",
  failed: "var(--gem-failed)",
  limitReached: "var(--gem-failed)",
  limitNear: "var(--gem-warning)",
};

export function Gem({ state, size = 18, style }: { state: GemState; size?: number; style?: CSSProperties }) {
  const id = useId();
  return (
    <svg
      // A new state starts its motion from the beginning.
      key={state}
      className={`gem gem-${state}`}
      width={size}
      height={size}
      viewBox="0 0 36 36"
      aria-hidden="true"
      style={{ color: COLOR[state] ?? "currentColor", ...style }}
    >
      {shape(state, id)}
    </svg>
  );
}

function shape(state: GemState, id: string) {
  switch (state) {
    case "needsYou":
      return (
        <>
          <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="36">
            <rect width="36" height="36" fill="#fff" />
            <circle cx="29" cy="7" r="9" fill="#000" />
          </mask>
          <path d={GEM} fill="currentColor" mask={`url(#${id})`} />
          <circle className="gem-dot" cx="29" cy="7" r="6" fill="currentColor" />
        </>
      );
    case "done":
      return (
        <>
          <path className="gem-core" d={GEM} fill="currentColor" />
          <circle className="gem-ring" cx="18" cy="18" r="16.5" fill="none" stroke="currentColor" strokeWidth="2.4" pathLength={1} />
        </>
      );
    case "failed":
      return (
        <>
          <clipPath id={`${id}l`}><path d="M0 0H20.5L15 15L21 20L14.5 36H0Z" /></clipPath>
          <clipPath id={`${id}r`}><path d="M36 0H20.5L15 15L21 20L14.5 36H36Z" /></clipPath>
          <g className="gem-left"><path d={GEM} fill="currentColor" clipPath={`url(#${id}l)`} /></g>
          <g className="gem-right"><path d={GEM} fill="currentColor" clipPath={`url(#${id}r)`} /></g>
        </>
      );
    case "limitReached":
    case "noSessions":
      return (
        <>
          {state === "limitReached" && (
            <>
              <clipPath id={id}><rect className="gem-level" x="0" y="19" width="36" height="17" /></clipPath>
              <path d={GEM} fill="currentColor" clipPath={`url(#${id})`} />
            </>
          )}
          <path d={GEM} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" transform="translate(1.3 1.3) scale(.93)" />
        </>
      );
    default:
      return <path className="gem-core" d={GEM} fill="currentColor" />;
  }
}

/** The app's small line icons, 16 to a side. */
const ICONS = {
  search: "M11.5 7a4.5 4.5 0 1 1-9 0a4.5 4.5 0 0 1 9 0M10.5 10.5L14 14",
  usage: "M3 13.5V8M8 13.5V2.5M13 13.5V6",
  settings: "M2 5h6M12.5 5H14M2 11h1.5M8 11h6M12.2 5a2 2 0 1 1-4 0a2 2 0 0 1 4 0M7.8 11a2 2 0 1 1-4 0a2 2 0 0 1 4 0",
  branch: "M6.3 3.5a1.8 1.8 0 1 1-3.6 0a1.8 1.8 0 0 1 3.6 0M6.3 12.5a1.8 1.8 0 1 1-3.6 0a1.8 1.8 0 0 1 3.6 0M13.3 5a1.8 1.8 0 1 1-3.6 0a1.8 1.8 0 0 1 3.6 0M4.5 5.3V10.7M11.5 6.8C11.5 9.5 4.5 8 4.5 10.7",
  folder: "M1.8 4.2a1 1 0 0 1 1-1h3l1.4 1.6h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H2.8a1 1 0 0 1-1-1ZM1.8 6.8h12.4",
  terminal: "M4.2 2.5h7.6a2.4 2.4 0 0 1 2.4 2.4v6.2a2.4 2.4 0 0 1-2.4 2.4H4.2a2.4 2.4 0 0 1-2.4-2.4V4.9a2.4 2.4 0 0 1 2.4-2.4M4.8 6L7 8L4.8 10M8.5 10.3H11",
  warning: "M8 2.2L14.5 13.5H1.5ZM8 6.5V9.5M8 11.6V11.7",
  check: "M14.3 8a6.3 6.3 0 1 1-12.6 0a6.3 6.3 0 0 1 12.6 0M5.3 8.2L7.2 10.1L10.8 6.2",
  todo: "M14.3 8a6.3 6.3 0 1 1-12.6 0a6.3 6.3 0 0 1 12.6 0",
  arrow: "M4.5 11.5L11.5 4.5M5.8 4.5H11.5V10.2",
  back: "M10 3L5 8L10 13",
  next: "M6 3L11 8L6 13",
  bell: "M4 11.2V7a4 4 0 0 1 8 0v4.2l1.2 1.4H2.8ZM6.8 14.4h2.4",
  reset: "M12.9 8.6A5 5 0 1 1 11.6 4.6M12 2.2V5H9.2",
  up: "M8 13V3.5M3.8 7.5L8 3.3L12.2 7.5",
  mic: "M8 1.8a2 2 0 0 1 2 2v4a2 2 0 0 1-4 0v-4a2 2 0 0 1 2-2M3.8 7.5a4.2 4.2 0 0 0 8.4 0M8 11.8V14.2",
  speaker: "M2 6.2h2.4L8 3.2v9.6L4.4 9.8H2ZM10.4 5.8a3 3 0 0 1 0 4.4M12.2 3.8a6 6 0 0 1 0 8.4",
  mute: "M2 6.2h2.4L8 3.2v9.6L4.4 9.8H2ZM10.8 6l4 4M14.8 6l-4 4",
  face: "M1.8 5V3.8a2 2 0 0 1 2-2H5M11 1.8h1.2a2 2 0 0 1 2 2V5M14.2 11v1.2a2 2 0 0 1-2 2H11M5 14.2H3.8a2 2 0 0 1-2-2V11M5.6 5.8v1M10.4 5.8v1M8.2 5.8v2.6H7.4M5.8 10.4a3.2 3.2 0 0 0 4.4 0",
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 14, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d={ICONS[name]} />
    </svg>
  );
}

/** How full something is, as a ring. */
export function Ring({ percent, size = 12, width = 2.5, color = "var(--app-fill)" }: { percent: number; size?: number; width?: number; color?: string }) {
  const r = (size - width) / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={width} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={100} strokeDasharray={`${Math.min(100, percent)} 100`} style={{ transition: "stroke 200ms" }} />
    </svg>
  );
}
