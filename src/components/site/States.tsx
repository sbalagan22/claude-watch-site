"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Gem } from "@/components/app/Gem";
import { useLive, useReport, Wave } from "@/components/app/live";
import { SOUNDS } from "@/sounds";
import { siteContent } from "@/content";

/** Every state with what it means. Click one to hear it and see it in the menu bar. */
export function States() {
  const { states } = siteContent;
  const { play } = useLive();
  const ref = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const item = states.items[index];
  useReport(ref, item.state, item.bar);

  // The gem moves with the loudness of the sound itself.
  useEffect(() => {
    if (!run || !item.sound || reduced) return;
    const { peaks, seconds } = SOUNDS[item.sound];
    const beat = list.current?.querySelector("[aria-pressed=true] .state-gem")?.animate(
      peaks.map((p) => ({ transform: `scale(${1 + p * 0.35})` })),
      { duration: seconds * 1000, easing: "ease-out" },
    );
    return () => beat?.cancel();
  }, [run, item.sound, reduced]);

  function pick(i: number) {
    const sound = states.items[i].sound;
    setIndex(i);
    setRun((n) => (sound && play(sound) ? n + 1 : 0));
  }

  return (
    <section id="states" ref={ref} className="section" aria-labelledby="states-title">
      <div className="shell">
        <div className="intro">
          <h2 id="states-title">{states.title}</h2>
          <p className="lede">{states.lede}</p>
        </div>
        <ul ref={list} className="app states">
          {states.items.map((s, i) => (
            <li key={s.state}>
              <button type="button" data-state={s.state} aria-pressed={i === index} onClick={() => pick(i)}>
                <span className="state-gem"><Gem state={s.state} size={34} /></span>
                <span className="state-words"><b>{s.name}</b><span className="app-muted">{s.line}</span></span>
                {s.sound ? <Wave name={s.sound} run={i === index ? run : 0} height={30} /> : <span className="state-silent">No sound</span>}
              </button>
            </li>
          ))}
        </ul>
        <p className="note">{states.note}</p>
      </div>
    </section>
  );
}
