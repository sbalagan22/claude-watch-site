"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Gem, Icon, Ring, type GemState } from "@/components/app/Gem";
import { clock, useLive, useReport, useSeconds } from "@/components/app/live";
import { siteContent } from "@/content";

/** How far the phone turns at each step. */
const TURNS = [-16, 14, -11, 12, -13, 11];
const EASE = [0.16, 0.77, 0.3, 1] as const;

/** How long each screen stays, enough for what happens on it. */
const STAYS = [4600, 7600, 5400, 7600, 6800, 4800];
const ISLAND = 3;
const LOCK = 4;

/** The iPhone app, part by part, drawn after its real screens. It goes through them by itself until one is picked. */
export function Phone() {
  const { phone } = siteContent;
  const ref = useRef<HTMLElement>(null);
  const device = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(false);
  const visible = useInView(device, { amount: 0.5 });
  const seen = useInView(device, { amount: 0.3, once: true });
  const reduced = useReducedMotion();
  const running = visible && !picked && !reduced;
  const needsYou = step === 2 || step === LOCK;
  useReport(ref, needsYou ? "needsYou" : "working", needsYou ? "1 Needs you" : "2 Working");
  const Screen = SCREENS[step];

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % STAYS.length), STAYS[step]);
    return () => clearTimeout(id);
  }, [running, step]);

  function pick(i: number) {
    setPicked(true);
    setStep(i);
    // On a small window the phone is above the list, often out of sight.
    device.current?.scrollIntoView({ block: "nearest" });
  }

  return (
    <section id="iphone" ref={ref} className="section" aria-labelledby="iphone-title">
      <div className="shell phone-grid">
        <div className="phone-title">
          <h2 id="iphone-title">{phone.title}</h2>
          <p className="lede">{phone.lede}</p>
        </div>
        <ol className="steps">
          {phone.steps.map((s, i) => (
            <li key={s.title}>
              <button type="button" aria-pressed={i === step} onClick={() => pick(i)}>
                <b>{s.title}</b>
                <span>{s.line}</span>
                {i === step && running && <i style={{ animationDuration: `${STAYS[i]}ms` }} />}
              </button>
            </li>
          ))}
        </ol>
        <div className="phone-side">
          <motion.div
            className="phone-turn"
            initial={reduced ? false : { rotateY: 34, rotateX: 6, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : seen ? { rotateY: TURNS[step], rotateX: step % 2 ? -3 : 4, opacity: 1 } : undefined}
            transition={{ type: "spring", stiffness: 60, damping: 15 }}
          >
            <div ref={device} className="app device" role="img" aria-label={phone.steps[step].alt}>
              {seen && step === ISLAND && <Island />}
              <div className="device-status" data-lock={step === LOCK}><span>9:41</span><i /><span className="device-bars"><b /><b /><b /><b /></span></div>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={step}
                  className="device-screen"
                  initial={{ opacity: 0, x: reduced ? 0 : 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: reduced ? 0 : -40 }}
                  transition={{ duration: 0.36, ease: EASE }}
                >
                  {seen && <Screen />}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
        <div className="phone-facts">
          <p><b>{phone.link.title}</b> {phone.link.line}</p>
          <p><b>{phone.preview.title}</b> {phone.preview.line}</p>
        </div>
      </div>
    </section>
  );
}

/** Counts up through the moments of a screen, then stays at the last. */
function useMoments(delays: number[]) {
  const reduced = useReducedMotion();
  const [moment, setMoment] = useState(0);
  useEffect(() => {
    if (reduced) return setMoment(delays.length);
    if (moment >= delays.length) return;
    const id = setTimeout(() => setMoment((m) => m + 1), delays[moment]);
    return () => clearTimeout(id);
  }, [moment, reduced, delays]);
  return moment;
}

function Pop({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div layout="position" className={className} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: EASE }}>
      {children}
    </motion.div>
  );
}

type Row = { group: string; gem: GemState; name: string; place: string; branch: string; model: string; mode: string; base: number | string; tokens: string; context: number; line?: string };
const SESSIONS: Row[] = [
  { group: "Needs you", gem: "needsYou", name: "Clean old builds", place: "infra", branch: "chore/cleanup", model: "Sonnet 5.6", mode: "Ask", base: 47, tokens: "212k", context: 31, line: "rm -rf ./dist ../shared/.cache" },
  { group: "Working", gem: "working", name: "Fix flaky auth test", place: "api", branch: "main", model: "Opus 5.6", mode: "Accept edits", base: 1455, tokens: "519k", context: 81 },
  { group: "Done", gem: "done", name: "Write the README", place: "scratch", branch: "main", model: "Haiku 5.5", mode: "Accept edits", base: "3m ago", tokens: "88k", context: 12 },
];

function Sessions() {
  const seconds = useSeconds();
  return (
    <div className="ph ph-home">
      <div className="ph-top">
        <span className="panel-search"><Icon name="search" /> Search sessions</span>
        <Icon name="bell" size={16} /><Icon name="usage" size={16} /><Icon name="settings" size={16} />
      </div>
      <div className="ph-hero">
        <Gem state="needsYou" size={44} />
        <div><b>Claude needs you</b><span className="app-muted"><i /> Live from MacBook Pro</span></div>
      </div>
      {SESSIONS.map((s, i) => (
        <motion.div key={s.name} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.09, duration: 0.36, ease: EASE }}>
          <p className="ph-head">{s.group} <span>1</span></p>
          <div className={`ph-session ${s.line ? "ph-needs" : ""}`}>
            <Gem state={s.gem} size={29} />
            <div>
              <div className="ph-row">
                <div>
                  <b className="cut">{s.name}</b>
                  <span className="app-muted"><Icon name="folder" size={10} />{s.place}<Icon name="branch" size={10} />{s.branch}</span>
                </div>
                <b className={typeof s.base === "number" ? "ph-clock" : "app-muted"}>{typeof s.base === "number" ? clock(s.base + seconds) : s.base}</b>
              </div>
              <div className="ph-meta"><span>{s.model} <em>{s.mode}</em></span><span className="row-figures">{s.tokens}<Ring percent={s.context} />{s.context}%</span></div>
              {s.line && <><code className="cmd">{s.line}</code><p className="ph-buttons"><span className="kit kit-primary">Review</span><span className="kit">Deny</span></p></>}
            </div>
          </div>
        </motion.div>
      ))}
      <div className="ph-today">
        <span><small>Today</small><b>3.1M</b></span>
        <Limits resets={["1h 7m", "2d 4h"]} />
      </div>
    </div>
  );
}

/** The two limits as they are under the sessions, on the lock screen and in the island. */
function Limits({ resets }: { resets?: string[] }) {
  return ([["5h", 64], ["Week", 38]] as const).map(([name, percent], i) => (
    <span key={name} className="ph-two">
      <small>{name} <b>{percent}%</b>{resets && <em>{resets[i]}</em>}</small>
      <span className="bar"><i style={{ width: `${percent}%` }} /></span>
    </span>
  ));
}

const CHAT = [900, 1700, 700, 900, 1300];
const SAID = "Also freeze the clock in the session tests";

function Tool({ name, file }: { name: string; file: string }) {
  return <p className="ph-tool"><Icon name="check" size={12} /><b>{name}</b><span className="cut">{file}</span><Icon name="next" size={11} /></p>;
}

function Chat() {
  const moment = useMoments(CHAT);
  const seconds = useSeconds(moment < 5);
  return (
    <div className="ph ph-chat">
      <div className="ph-title">
        <span className="ph-pill"><Icon name="back" size={14} /></span>
        <Gem state={moment < 5 ? "working" : "done"} size={18} />
        <div><b>Fix flaky auth test</b><small>{moment < 5 ? "Working" : "Done"} · api</small></div>
        <span className="ph-pill">{moment < 5 ? clock(1455 + seconds) : "now"}</span>
      </div>
      <div className="ph-log">
        <Tool name="Read" file="src/auth/token.ts" />
        <p>The test fails at midnight because the token’s expiry is compared with the <b>real</b> time.</p>
        <Tool name="Edit" file="src/auth/clock.ts" />
        {moment >= 2 && <Pop className="ph-mine"><span>{SAID}</span><small>{moment >= 3 ? "Received" : "Sent"}</small></Pop>}
        {moment >= 4 && <Pop><Tool name="Edit" file="session.test.ts" /></Pop>}
        {moment >= 5 && <Pop><p>Done. Both suites now use the frozen clock, and they pass.</p></Pop>}
      </div>
      <div className="ph-composer">
        <span className={moment === 1 ? "ph-listening" : "app-muted"}>
          {moment === 1 ? SAID.split(" ").map((w, i) => (
            <motion.i key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.17, duration: 0.1 }}>{w} </motion.i>
          )) : "Message Claude"}
        </span>
        <span className={`ph-round ${moment === 1 ? "ph-on" : ""}`}><Icon name="mic" size={16} /></span>
        <span className={`ph-round ${moment === 1 ? "ph-on" : ""}`}><Icon name="up" size={16} /></span>
      </div>
    </div>
  );
}

const ASK = [2000, 1300];

function Ask() {
  const moment = useMoments(ASK);
  return (
    <div className="ph ph-ask">
      <div className="ph-title"><span className="ph-pill">Close</span><div><b>Run a command</b></div></div>
      <div className="warn"><Icon name="warning" size={16} /><p><b>Deletes files</b>Deleted files do not go to the Trash.</p></div>
      <div className="warn"><Icon name="warning" size={16} /><p><b>Reaches outside this project</b>It names a path that may not be inside infra.</p></div>
      <code className="cmd">rm -rf ./dist ../shared/.cache</code>
      <dl className="facts"><dt>Tool</dt><dd>Bash</dd><dt>Runs in</dt><dd>~/code/infra</dd><dt>Session</dt><dd>Clean old builds</dd></dl>
      <AnimatePresence>
        {moment >= 1 && (
          <motion.div className="ph-face" data-done={moment >= 2} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.24, ease: EASE }}>
            <Icon name={moment >= 2 ? "check" : "face"} size={54} />
            <span>{moment >= 2 ? "Allowed" : "Face ID"}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="ph-foot">
        <p className="app-muted">This is risky, so it asks for Face ID.</p>
        <span className="kit">Deny</span><span className={`kit kit-primary ${moment === 1 ? "kit-down" : ""}`}>Allow once</span>
      </div>
    </div>
  );
}

/** A finger comes down, the island opens, closes, and then someone is needed. */
const PRESS = [1300, 500, 3000, 1300];
const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

function Island() {
  const moment = useMoments(PRESS);
  const reduced = useReducedMotion();
  const seconds = useSeconds();
  const open = moment === 2;
  const needs = moment >= 4;
  const time = clock(needs ? seconds % 60 : 1455 + seconds);
  return (
    <>
      <motion.div
        className="isl"
        data-needs={needs}
        initial={reduced ? false : { width: 88, height: 26 }}
        animate={open ? { width: 292, height: 124, borderRadius: 34 } : { width: moment === 1 ? 172 : 162, height: moment === 1 ? 31 : 28, borderRadius: 17 }}
        transition={reduced ? { duration: 0 } : SPRING}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            <motion.div key="open" className="isl-open" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.2 }}>
              <div className="live-line"><Gem state="working" size={34} /><p><b className="cut">Fix flaky auth test</b><small>Working · api</small></p><b className="live-clock">{time}</b></div>
              <div className="live-limits"><Limits /></div>
            </motion.div>
          ) : (
            <motion.div key="small" className="isl-small" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
              <Gem state={needs ? "needsYou" : "working"} size={17} /><b>{time}</b>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <AnimatePresence>
        {moment === 1 && <motion.i className="finger" initial={{ opacity: 0, scale: 1.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.4 }} transition={{ duration: 0.25 }} />}
      </AnimatePresence>
    </>
  );
}

/** Any other app. The island is drawn over it. */
function Elsewhere() {
  return (
    <div className="ph wall">
      <div className="wall-apps">{Array.from({ length: 16 }, (_, i) => <i key={i} />)}</div>
      <div className="wall-dock">{Array.from({ length: 4 }, (_, i) => <i key={i} />)}</div>
    </div>
  );
}

const ALERTS = [1500, 2200];

function Alert({ title, name, line, age }: { title: string; name: string; line: string; age: string }) {
  return (
    <motion.div layout className="ph-note" initial={{ opacity: 0, y: -26, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={SPRING}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/icon-192.png" alt="" width={32} height={32} />
      <p><b>Claude Watch · {title}</b><b>{name}</b><span>{line}</span></p>
      <small>{age}</small>
    </motion.div>
  );
}

function Lock() {
  const moment = useMoments(ALERTS);
  const seconds = useSeconds();
  const needs = moment >= 1;
  return (
    <div className="ph wall lock">
      <p className="lock-time"><span>Tuesday, December 29</span><b>9:41</b></p>
      <div className="lock-list">
        {moment >= 2 && <Alert key="done" title="Done" name="Write the README" line="Finished in scratch" age="now" />}
        {moment >= 1 && <Alert key="needs" title="Needs you" name="Clean old builds" line="Waiting for your permission" age="now" />}
        <motion.div layout className="live" data-needs={needs} transition={SPRING}>
          <div className="live-line">
            <Gem state={needs ? "needsYou" : "working"} size={34} />
            <p><b className="cut">{needs ? "Clean old builds" : "Fix flaky auth test"}</b><small>{needs ? "Needs you · infra" : "Working · api"}</small></p>
            <b className="live-clock">{clock(needs ? Math.max(0, seconds - 1) : 1455 + seconds)}</b>
          </div>
          <div className="live-limits"><Limits /></div>
        </motion.div>
      </div>
    </div>
  );
}

const WEEK = [["Wed", 42], ["Thu", 71], ["Fri", 30], ["Sat", 88], ["Sun", 64], ["Mon", 22], ["Tue", 57]] as const;

function PhoneUsage() {
  return (
    <div className="ph ph-usage">
      <div className="ph-title"><span className="ph-pill"><Icon name="back" size={14} /></span><div><b>Usage</b></div></div>
      <div className="ph-range"><b>Day</b><span>Week</span><span>Month</span></div>
      <div>
        <small className="app-muted">Today</small>
        <p><b className="ph-big">3.1M</b> <span className="app-muted">tokens</span></p>
        <p className="ph-change"><b>↑ 18% from yesterday</b> · $7.42 API cost</p>
      </div>
      <div className="ph-bars">
        {WEEK.map(([day, h], i) => (
          <div key={day}><span><motion.i data-now={i === 6} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ duration: 0.6, delay: 0.2 + i * 0.05, ease: EASE }} /></span><small>{day}</small></div>
        ))}
      </div>
      <div className="ph-share">
        <b>Projects</b>
        {([["webapp", "$4.90", "2.0M", 65], ["api", "$2.52", "1.1M", 35]] as const).map(([name, cost, tokens, part]) => (
          <div key={name}><p><span>{name}</span><span className="app-muted">{cost}</span><b>{tokens}</b></p><span className="bar bar-accent"><i style={{ width: `${part}%` }} /></span></div>
        ))}
      </div>
      <div className="ph-pair">
        {([["5 hour limit", 64, "Resets 4:24 PM"], ["Weekly limit", 38, "Resets Thu 9:59 PM"]] as const).map(([name, percent, reset]) => (
          <div key={name}>
            <p><small className="app-muted">{name}</small><b>{percent}%</b></p>
            <span className="bar"><motion.i initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 0.8, delay: 0.15, ease: EASE }} /></span>
            <small className="app-muted">{reset}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

const SCREENS = [Sessions, Chat, Ask, Elsewhere, Lock, PhoneUsage];
