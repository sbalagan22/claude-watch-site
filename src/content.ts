/**
 * Every word on the site. Nothing here describes a feature the app does not
 * have: each claim maps to code in macapp/ClaudeWatch.
 */

import type { GemState } from "@/components/app/Gem";
import type { SoundName } from "@/sounds";

type StateItem = { state: GemState; name: string; line: string; bar: string; sound?: SoundName };
type Request = { session: string; prompt: string; command: string; folder: string; branch: string; output: string[]; warnings: { title: string; detail: string }[] };

export const GITHUB_URL = "https://github.com/sbalagan22/claude-watch";
export const GITHUB_RELEASES_URL = `${GITHUB_URL}/releases/latest`;
// The release and its .dmg have to be on GitHub before this goes live, or the
// download 404s.
const RELEASED = "2.0";
export const GITHUB_LATEST_DMG_URL = `${GITHUB_URL}/releases/download/v${RELEASED}/ClaudeWatch-${RELEASED}.dmg`;

export const siteContent = {
  meta: {
    title: "Claude Watch",
    description:
      "See every Claude Code session in your menu bar, hear when one needs you, and answer it from your Mac or iPhone. Free and open source.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://claude-watch-site.vercel.app",
    ogImage: "/brand/og-image.png",
  },

  price: {
    label: "Free",
    terms: "and open source",
  },

  hero: {
    headline: ["Is Claude done yet?"],
    subline:
      "Claude Watch puts every Claude Code session in your menu bar. See it, hear it, and answer without switching windows.",
    cta: "Download for macOS",
    githubCta: "View on GitHub",
    requirements: "macOS 14 or later · Apple silicon and Intel · Free",
    downloadUrl: process.env.NEXT_PUBLIC_DOWNLOAD_URL || GITHUB_LATEST_DMG_URL,
    starPrompt: "Like it? A star on GitHub helps other people find it.",
  },

  states: {
    title: "Ten states. Seven sounds.",
    lede: "This is what the gem in your menu bar looks like, and what you hear. Click one to play it.",
    note: "These are the app’s own sound files. Each has its own switch.",
    items: [
      { state: "working", name: "Working", line: "Claude is working. The gem turns.", bar: "3 Working" },
      { state: "waiting", name: "Waiting", line: "The turn ended, but background work is still running.", bar: "Waiting", sound: "waiting" },
      { state: "needsYou", name: "Needs you", line: "Claude is waiting for your answer or permission.", bar: "2 Needs you", sound: "needs-you" },
      { state: "done", name: "Done", line: "A session finished and you haven’t looked yet.", bar: "Done", sound: "done" },
      { state: "failed", name: "Failed", line: "A turn stopped on an error.", bar: "Failed", sound: "failed" },
      { state: "limitNear", name: "90% used", line: "You’ve used 90% of your 5 hour or weekly limit.", bar: "3 Working · 92%", sound: "limit-near" },
      { state: "limitReached", name: "Limit", line: "You hit a limit. The menu bar counts down to the reset.", bar: "1h 59m", sound: "limit-reached" },
      { state: "limitReset", name: "Reset", line: "Your limit has reset and Claude is back.", bar: "", sound: "limit-reset" },
      { state: "idle", name: "Idle", line: "Sessions are open, but nothing is running.", bar: "" },
      { state: "noSessions", name: "No sessions", line: "Claude Code isn’t running.", bar: "" },
    ] as StateItem[],
  },

  answer: {
    title: "Answer it right there.",
    lede: "When Claude asks for permission, the request shows up in the panel. Try it: whatever you press here, the terminal hears.",
    requests: [
      {
        session: "Clean old builds", prompt: "clear out the old builds", command: "rm -rf ./dist ../shared/.cache", folder: "~/code/webapp", branch: "chore/cleanup",
        output: ["(No output)", "Removed the old builds and the shared cache."],
        warnings: [
          { title: "Deletes files", detail: "Deleted files do not go to the Trash." },
          { title: "Reaches outside this project", detail: "It names a path that may not be inside webapp." },
        ],
      },
      {
        session: "Add the migration", prompt: "add the billing migration", command: "pnpm prisma migrate dev", folder: "~/code/webapp", branch: "feat/billing-v2",
        output: ["Applying migration `add_billing`", "Your database is now in sync with your schema."],
        warnings: [],
      },
      {
        session: "Tidy the history", prompt: "squash and push the branch", command: "git push --force origin main", folder: "~/code/api", branch: "main",
        output: ["+ 9f31c02...e4a77b1 main -> main (forced update)"],
        warnings: [{ title: "Overwrites or deletes remote history", detail: "Others may lose commits." }],
      },
    ] as Request[],
    points: [
      { title: "The whole command, or the whole diff", line: "You see everything before you allow it. If it doesn’t fit in the list, it opens in full." },
      { title: "Risky ones take two clicks", line: "Deleting files, force pushing, or touching secrets is flagged, and Allow asks again." },
      { title: "The terminal still works", line: "The prompt stays open there too. Whichever you answer first counts." },
    ],
  },

  phone: {
    title: "Now on your iPhone.",
    lede: "Get up from your desk. Your sessions, chats and permission requests come along.",
    steps: [
      { title: "See every session", line: "The same list as on your Mac, live. Several Macs? Pick the one you want.", alt: "iPhone showing three Claude Code sessions: one needs you, one is working, one is done." },
      { title: "Talk to Claude", line: "Read what Claude did, then type or dictate what comes next.", alt: "iPhone showing a chat with Claude, where a dictated message arrives in the session on the Mac." },
      { title: "Allow with your face", line: "Read the full command before you answer. A risky one asks for Face ID.", alt: "iPhone showing a risky command with two warnings, allowed with Face ID." },
      { title: "Glance at the Dynamic Island", line: "The gem turns while Claude works, next to a running clock. Hold it for more, tap it for the chat.", alt: "iPhone with a session in the Dynamic Island: a turning gem and a running clock. Held down, it opens to show the session’s name, state and limits." },
      { title: "Hear when you’re needed", line: "Needs you, done, failed or limit reached, each with its own sound. One bell turns them all off.", alt: "iPhone lock screen with two alerts, Claude Watch needs you and Claude Watch done, above a live card for the session that matters most." },
      { title: "Check your limits", line: "What’s left of the 5 hour and weekly limit, and where the tokens went.", alt: "iPhone showing tokens used today, the last seven days, projects, and the 5 hour and weekly limits." },
    ],
    link: {
      title: "Your Mac and your iPhone. Nobody else.",
      line: "Hold them near each other, check that both show the same code, and they’re paired. They talk directly and encrypted, on the same Wi‑Fi or over Tailscale. There is no server and no account, and iPhone access stays off until you turn it on.",
    },
    preview: {
      title: "The iPhone app is a preview.",
      line: "It isn’t on the App Store yet: you build it from source with Xcode, for iOS 26 or later. Alerts reach a locked iPhone over Bluetooth, so it has to be near your Mac. Without a Dynamic Island, the live card is on the lock screen.",
    },
  },

  usage: {
    title: "Know what it’s using.",
    lede: "Tokens, cost, projects and models, by day, week and month. Claude Watch reads them from files already on your Mac.",
    limit: {
      title: "See the limit coming",
      line: "Put the 5 hour limit in the menu bar as a ring. At 90% the gem turns amber and you hear it once. At 100% it counts down to the reset. Drag to try.",
    },
  },

  more: {
    title: "Everything else it does.",
    items: [
      { title: "Jump to the right window", line: "One click on a session’s arrow brings its tab, pane or editor window forward." },
      { title: "What happened, in words", line: "Open a session for its tasks, subagents, changed files and how full the context is." },
      { title: "The screen stays on", line: "Your Mac doesn’t drift off while Claude works. Closing the lid still puts it to sleep." },
      { title: "Roomy or compact", line: "Three lines for each session, or two while it runs and one at rest." },
      { title: "From the keyboard", line: "Open the panel or go to whoever needs you from any app. Change the keys if you like." },
      { title: "Quiet and private", line: "It listens for Claude Code’s own events, so there is little for it to do in between." },
    ],
    private: ["About 0.3% CPU with one session working", "No account and no telemetry", "Your Claude Code settings are merged, never replaced", "Still pictures under Reduce Motion"],
  },

  download: {
    title: "Free. Open source.",
    lede: "No account, no license key, no telemetry. Every Mac you own, free forever.",
    includes: [
      "Every Mac you use, no seat count",
      "Free updates, forever",
      "No account, no license key, no telemetry",
      "Source on GitHub — read it, fork it, audit it",
    ],
    requirements: [
      "macOS 14 Sonoma or later",
      "Apple silicon or Intel",
      "Claude Code installed",
    ],
    cta: "Download for macOS",
    githubCta: "View source on GitHub",
    setupNote:
      "Apple hasn’t checked this app, so macOS stops it the first time. Open System Settings, Privacy & Security, scroll down and click Open Anyway. After that, setup happens in the app: it installs its Claude Code hooks for you on first launch, merging into your existing settings.",
    starPrompt: "If Claude Watch is useful, a star on GitHub helps other people find it.",
    mobile: {
      title: "This is a Mac app.",
      line: "Send yourself the link and open it on your Mac.",
      copy: "Copy link",
      copied: "Copied",
      email: "Email me the link",
    },
  },

  footer: {
    links: [
      { label: "Changelog", href: "/changelog" },
      { label: "GitHub", href: GITHUB_URL },
    ],
    disclaimer:
      "Not affiliated with Anthropic. Claude and Claude Code are trademarks of Anthropic, PBC.",
    copyright: `© ${new Date().getFullYear()} Claude Watch`,
  },
};
