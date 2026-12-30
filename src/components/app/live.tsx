"use client";

/**
 * What the whole page shares: the state in the menu bar at the top, and sound.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { useInView } from "motion/react";
import { SOUNDS, type SoundName } from "@/sounds";
import type { GemState } from "./Gem";

export type Status = { state: GemState; text: string };

type Live = {
  status: Status;
  report: (s: Status) => void;
  muted: boolean;
  toggleSound: () => void;
  /** For what the visitor presses; the page never makes a sound by itself. False when muted. */
  play: (name: SoundName) => boolean;
};

const Context = createContext<Live | null>(null);

export function LiveProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>({ state: "idle", text: "" });
  const [muted, setMuted] = useState(false);
  const current = useRef<HTMLAudioElement | null>(null);
  const loaded = useRef(new Map<SoundName, HTMLAudioElement>());

  const start = useCallback((name: SoundName) => {
    let audio = loaded.current.get(name);
    if (!audio) {
      audio = new Audio(`/sounds/${name}.wav`);
      loaded.current.set(name, audio);
    }
    current.current?.pause();
    current.current = audio;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }, []);

  const play = useCallback((name: SoundName) => {
    if (!muted) start(name);
    return !muted;
  }, [muted, start]);

  const toggleSound = useCallback(() => {
    current.current?.pause();
    setMuted(!muted);
  }, [muted]);

  const report = useCallback((s: Status) => {
    setStatus((old) => (old.state === s.state && old.text === s.text ? old : s));
  }, []);

  const live = useMemo(() => ({ status, report, muted, toggleSound, play }), [status, report, muted, toggleSound, play]);
  return <Context.Provider value={live}>{children}</Context.Provider>;
}

export function useLive() {
  const live = useContext(Context);
  if (!live) throw new Error("useLive needs a LiveProvider above it");
  return live;
}

/** While this section crosses the middle of the window, the menu bar shows its state. */
export function useReport(ref: RefObject<Element | null>, state: GemState, text: string) {
  const { report } = useLive();
  const here = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (here) report({ state, text });
  }, [here, state, text, report]);
}

/** The outline of a sound, with a playhead that runs for as long as it lasts. */
export function Wave({ name, run, height = 44 }: { name: SoundName; run: number; height?: number }) {
  const { peaks, seconds } = SOUNDS[name];
  return (
    <span key={`${name}-${run}`} className={`wave ${run ? "wave-run" : ""}`} style={{ height }} aria-hidden="true">
      {peaks.map((p, i) => (
        <i key={i} style={{ height: `${Math.max(5, p * 100)}%`, animationDelay: `${(i / peaks.length) * seconds}s` }} />
      ))}
    </span>
  );
}

export function useSeconds(active = true) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
  return seconds;
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
