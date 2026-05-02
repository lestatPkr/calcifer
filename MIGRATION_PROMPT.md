# Migration Prompt — Stark Systems → Next.js

> Drop this prompt into a fresh Claude / agent session that has access to this repository. It is self-contained: do not expect the user to clarify anything.

---

## 1. Role & Objective

You are a senior Next.js engineer. Migrate the static site in this repository to a **Next.js 15 + TypeScript** project. The migration must be **behaviorally 1:1** with the current page — no new features, no removed features, no scope drift. If a behavior in the current site is not reproduced in the migrated app, the migration is not done.

Visual parity is also non-negotiable: the existing CSS uses ID and class selectors that the React markup must continue to expose.

## 2. Source Inventory

The repository today contains exactly four source files (plus an empty assets directory). You do not need to re-explore — the layout is small and fully described below.

| File | Lines | Purpose |
|---|---|---|
| `index.html` | 94 | Single-page shell: boot overlay, animated background, failure overlay, branding, theme toggle, arc reactor, 4 HUD panels, engage button, live-data footer. One `<script src="js/script.js">` at the end. |
| `css/style.css` | 605 | All styling. CSS custom properties for theming (`:root`), 7 `@keyframes` (`bgShift`, `typeLine`, `blinkCaret`, `brandLine`, `pulse`, `glitch`, `failFlash`), theme override classes (`body.theme-mark3`, `body.theme-warmachine`, `body.breach-mode`, `body.failure`), responsive `@media (max-width: 768px)`. |
| `js/script.js` | 547 | All behavior, wrapped in a single IIFE. Logical sections (use these line ranges as the source of truth when porting): `8–25` DOM cache; `55–195` Web Audio synthesis (4 sounds); `201–250` Web Speech (TTS); `255–292` boot sequence; `297–311` interface reveal; `316–325` reactor rotation (rAF); `330–340` clock; `345–360` rotating system messages; `365–373` energy animation; `378–397` engage button; `402–415` theme cycle; `423–509` reactor breach mode; `513–542` F-F-F failure easter egg. |
| `README.md` | 78 | Feature list — useful as a parity checklist. |
| `assets/` | — | Empty (`.gitkeep` only). **All sounds are synthesized at runtime via Web Audio API — do not introduce audio files.** |

There is **no** `package.json`, no bundler, no transpiler. The entire current app is HTML + CSS + vanilla JS.

## 3. Target Stack (Locked — Do Not Substitute)

- **Next.js 15** (latest stable), **App Router**
- **React 19**
- **TypeScript** with `"strict": true`
- **Plain CSS** — copy `css/style.css` verbatim into `app/globals.css`. Do **not** convert to Tailwind, CSS Modules, styled-components, or anything else. Preserve every selector, custom property, and `@keyframes` rule unchanged.
- **No state-management library.** Local `useState` plus a single `ThemeContext` is sufficient.
- **Jest + React Testing Library** for tests (configured via `next/jest`), with `@testing-library/jest-dom` and `jest-environment-jsdom`.
- **Node 20+**.
- **ESLint** via `next lint` (default config).

## 4. Target File Tree

Produce exactly this layout. Keep names and paths as written.

```
app/
  layout.tsx                 # <html><body> shell, imports globals.css, renders ThemeProvider + children
  page.tsx                   # Top-level orchestration: BootSequence → MainInterface
  globals.css                # css/style.css verbatim (no edits)
components/
  BootSequence.tsx           # Boot overlay: typing lines + progress bar, calls onComplete
  MainInterface.tsx          # Wrapper that mounts after boot; hosts panels, reactor, button, live-data
  ArcReactor.tsx             # .reactor-container + .outer-ring + .inner-core + .reactor-glow; click → breach
  HUDPanels.tsx              # Renders 4 panels; internal subcomponents StatusPanel / ThreatPanel / EnergyPanel / LocationPanel
  EngageButton.tsx           # #engage-btn; toggles engaged state, plays beep + speech
  ThemeToggle.tsx            # .theme-toggle; cycles ARC BLUE → MARK III → WAR MACHINE
  LiveData.tsx               # .live-data: #clock + rotating #system-message
  FailureOverlay.tsx         # .failure-overlay; visible when body.failure is set
hooks/
  useAudioSynthesis.ts       # { playAwakening, playEngage, playBreach, playAlarm }
  useSpeechSynthesis.ts      # { speak(text) }
  useKeyChord.ts             # Generic chord detector — used for F-F-F
  useAnimationFrame.ts       # rAF loop with cleanup
providers/
  ThemeProvider.tsx          # Context: { theme, cycleTheme, breach, setBreach, failure, setFailure }
lib/
  constants.ts               # BOOT_LINES, SYSTEM_MESSAGES, THEMES
__tests__/
  BootSequence.test.tsx
  ArcReactor.test.tsx
  HUDPanels.test.tsx
  EngageButton.test.tsx
  ThemeToggle.test.tsx
  LiveData.test.tsx
  FailureOverlay.test.tsx
  useKeyChord.test.ts
jest.config.ts
jest.setup.ts
tsconfig.json
next.config.ts
package.json
```

The original `index.html`, `css/`, `js/`, and `assets/` directories should be **deleted** in the final commit. The README stays.

## 5. Component-by-Component Contract

> **Hard constraint:** every `id` and `class` referenced by `css/style.css` must appear on the rendered React markup with the same name. Do not rename, do not BEM-ify, do not prefix. The CSS is moving over verbatim.

### `app/layout.tsx`
- `<html lang="en">`, `<body>` with default `className=""` — `ThemeProvider` mutates `document.body.className` for theme classes (`theme-mark3`, `theme-warmachine`), `breach-mode`, and `failure`. Mark `'use client'` on the provider, **not** on the layout.
- Imports `./globals.css`.
- Sets `<title>Stark Systems</title>` and the same viewport meta as the current `index.html`.
- Renders `<ThemeProvider>{children}</ThemeProvider>`.

### `app/page.tsx`
- `'use client'`.
- Local state `booted: boolean`. Initially `false`.
- Renders `<BootSequence onComplete={() => setBooted(true)} />` and, when `booted`, `<MainInterface />`.
- Also renders `<FailureOverlay />` (always mounted; visibility driven by CSS class on `body`).
- Mounts the `.bg-grid` div from the original markup so `bgShift` animation still runs.

### `components/BootSequence.tsx`
- Replaces `js/script.js:255–292`.
- `'use client'`. Props: `{ onComplete: () => void }`.
- DOM contract:
  ```tsx
  <div id="boot-overlay" className={fading ? "fade-out" : ""}>
    <div id="boot-text">{lines.map(...)}</div>
    <div className="boot-progress"><div id="boot-progress-fill" style={{ width: pct + "%" }} /></div>
    <div id="boot-percent">{pct}%</div>
  </div>
  ```
- Iterate `BOOT_LINES` (4 lines from `lib/constants.ts`), append a `<div className="line">{text}</div>` for each, advancing progress 0 → 25 → 50 → 75 → 100. Each line types for ~0.8s (CSS `typeLine` animation handles the visual), then waits ~1s before the next.
- After the final line: 600ms delay, call `useAudioSynthesis().playAwakening()`, then add `fade-out` class, wait 1s, call `onComplete()`.

### `components/MainInterface.tsx`
- Replaces `js/script.js:297–311` (interface reveal).
- `'use client'`. No props.
- Adds `.visible` class to itself after mount on next animation frame so panel slide-in animations trigger.
- Lays out: `.branding`, `<ThemeToggle />`, `<ArcReactor />`, `<HUDPanels />`, `<EngageButton />`, `<LiveData />` — same order and class names as the current `index.html` lines 27–90.

### `components/ArcReactor.tsx`
- Replaces `js/script.js:316–325` (rotation) and `423–509` (breach mode).
- `'use client'`. Reads/writes breach state from `ThemeProvider`.
- DOM:
  ```tsx
  <div className={`reactor-container${engaged ? " engaged" : ""}`} onClick={handleClick}>
    <div id="outer-ring" style={{ transform: `rotate(${angle}deg)` }} />
    <div className="inner-core" />
    <div className="reactor-glow" />
  </div>
  ```
- Use `useAnimationFrame` to advance `angle` by `0.3` per frame.
- Click handler: if breach is active, clear it (remove `breach-mode` from body, restore threat panel via shared state, restore default system message). Otherwise: immediately set `engaged=true`, then after **2500ms** set `breach=true` (provider applies `body.breach-mode`), update threat panel (via context: `threat: { status: "HIGH", perimeter: "COMPROMISED", alerts: 3 }`), set system message override `"⚠ BREACH DETECTED — THREAT LEVEL ELEVATED"`, and call `playBreach()`.

### `components/HUDPanels.tsx`
- Replaces structure of `index.html` lines for the 4 panels and the energy animation `js/script.js:365–373`.
- `'use client'`. Reads threat overrides + system message from context.
- DOM contract — preserve these classes/ids exactly:
  - `<article className="panel panel--status">` with h2 "STATUS" + 3 `.metric` rows (Core / Uptime / Integrity)
  - `<article className="panel panel--threat">` with h2 "THREAT" + 3 metrics; the value spans must reflect breach overrides when active. Threat field IDs (or refs) used in current code: status text, perimeter text, alerts text.
  - `<article className="panel panel--energy">` with h2 "ENERGY", a value `<span id="energy-value">88%</span>`, and `<div className="energy-bar"><div id="energy-fill" style={{ width: ... }} /></div>`. Update every 2000ms to a random integer in [72, 100].
  - `<article className="panel panel--location">` with h2 "LOCATION" + 3 metrics
- Apply `.bright` class to all panels for ~600ms when engage state is `true` (read from `EngageButton` via context).

### `components/EngageButton.tsx`
- Replaces `js/script.js:378–397`.
- `'use client'`. DOM:
  ```tsx
  <button id="engage-btn" className={engaged ? "engaged" : ""} onClick={...}>
    {engaged ? "Awaiting your command, Sir." : "Engage AI"}
  </button>
  ```
- On click: toggle `engaged`. On engage → `playEngage()` and after 250ms `speak("Awaiting your command, Sir.")`. On disengage → `window.speechSynthesis.cancel()` (via the hook).

### `components/ThemeToggle.tsx`
- Replaces `js/script.js:402–415`.
- `'use client'`. DOM:
  ```tsx
  <button className="theme-toggle" onClick={cycleTheme}>THEME: {THEMES[index].label}</button>
  ```
- Themes (in cycle order): `[{ key: "arc-blue", label: "ARC BLUE", className: "" }, { key: "mark3", label: "MARK III", className: "theme-mark3" }, { key: "warmachine", label: "WAR MACHINE", className: "theme-warmachine" }]`.
- `cycleTheme` (in `ThemeProvider`) updates `document.body.className`, replacing the previous theme class. Cycling also clears `breach-mode`.

### `components/LiveData.tsx`
- Replaces `js/script.js:330–340` (clock) and `345–360` (messages).
- `'use client'`. DOM:
  ```tsx
  <div className="live-data">
    <div id="clock">{HH:MM:SS}</div>
    <div id="system-message" style={{ opacity }}>{message}</div>
  </div>
  ```
- Clock: `setInterval` every 1000ms, format `HH:MM:SS` zero-padded.
- Messages: cycle `SYSTEM_MESSAGES` (10 strings) every 5000ms; fade out (opacity 0) for 300ms before swapping text and fading back in. If a context override is set (by breach or failure), display it instead.

### `components/FailureOverlay.tsx`
- Replaces `js/script.js:513–542` rendering side.
- `'use client'`. DOM: `<div className="failure-overlay" />`.
- Visibility entirely driven by `body.failure` class which `ThemeProvider` sets when `useKeyChord(['f','f','f'], 800, () => toggleFailure())` fires. While failure is on: trigger `playAlarm()` (single-shot, the original re-fires on each F press; preserve that exact behavior — call `playAlarm()` from inside `useKeyChord`'s callback path).

## 6. Custom Hooks Contract

### `hooks/useAudioSynthesis.ts`
```ts
export function useAudioSynthesis(): {
  playAwakening: () => void;
  playEngage: () => void;
  playBreach: () => void;
  playAlarm: () => void;
};
```
- Lazily create one `AudioContext` (singleton across the hook's lifetime — use a module-level ref or `useRef`). On every call, if `ctx.state === "suspended"`, `await ctx.resume()`. Wrap each function body in `try/catch` and silently swallow errors (browsers without Web Audio).
- Port the **exact** oscillator types, frequency curves, gain envelopes, and durations from `js/script.js:71–195`:
  - `playAwakening` (`js/script.js:71–118`): rising shimmer (sine 200→1200→800Hz), harmonic overtone (triangle 400→2400→1600Hz), confirmation chime at C6 (1047Hz). ~2s total.
  - `playEngage` (`js/script.js:123–138`): sine 660→880Hz, 0.2s.
  - `playBreach` (`js/script.js:143–176`): pulsing siren (sawtooth 220↔440Hz alternating) + impact thud (sine 60Hz, 0.4s). ~1.8s.
  - `playAlarm` (`js/script.js:181–195`): sawtooth 440Hz glitch beep, 0.3s.

### `hooks/useSpeechSynthesis.ts`
```ts
export function useSpeechSynthesis(): { speak: (text: string) => void };
```
- Maintain an internal voices list. On mount, populate from `window.speechSynthesis.getVoices()`. Also subscribe to `voiceschanged` (Chrome populates async). Clean up the listener on unmount.
- Voice ranking (higher wins):
  1. Voice whose `name === "Google UK English Male"`
  2. Voice with `lang === "en-GB"` and `name` containing `"male"` (case-insensitive)
  3. Any `lang.startsWith("en-")`
  4. Any voice (fallback)
- `speak(text)`: `window.speechSynthesis.cancel()`, then create `SpeechSynthesisUtterance`, set `voice` to the top-ranked, `rate=0.92`, `pitch=0.85`, `volume=0.85`, then `speak(utterance)`.

### `hooks/useKeyChord.ts`
```ts
export function useKeyChord(keys: string[], windowMs: number, onTrigger: () => void): void;
```
- Listens to `keydown` on `window`. Tracks recent presses (timestamp + key, lowercased). When the most recent `keys.length` presses match `keys` in order and span ≤ `windowMs`, fire `onTrigger()` and reset the buffer.
- Cleanup listener on unmount.

### `hooks/useAnimationFrame.ts`
```ts
export function useAnimationFrame(callback: (delta: number) => void): void;
```
- `useRef` to hold the latest callback (prevents stale closures). On mount, start a `requestAnimationFrame` loop. On unmount, `cancelAnimationFrame`.

## 7. State / Context Shape

`providers/ThemeProvider.tsx` exposes:

```ts
interface ThemeContextValue {
  themeIndex: 0 | 1 | 2;
  cycleTheme: () => void;          // also clears breach
  breach: boolean;
  triggerBreach: () => void;       // 2500ms delayed; sets body.breach-mode
  clearBreach: () => void;
  failure: boolean;
  toggleFailure: () => void;       // sets/clears body.failure
  threatOverride: { status: string; perimeter: string; alerts: number } | null;
  systemMessageOverride: string | null;
  engaged: boolean;                // engage button mirrors here so panels can react
  setEngaged: (v: boolean) => void;
}
```

The provider is the only place that mutates `document.body.className`. It computes the class string from `themeIndex`, `breach`, `failure` and sets it on every change.

## 8. Constants

`lib/constants.ts`:

```ts
export const BOOT_LINES = [
  "Booting Stark Systems...",
  "Loading neural interface...",
  "Calibrating arc reactor...",
  "System online.",
] as const;

export const SYSTEM_MESSAGES = [
  // 10 messages — copy exactly from js/script.js:345–360
] as const;

export const THEMES = [
  { key: "arc-blue", label: "ARC BLUE", className: "" },
  { key: "mark3", label: "MARK III", className: "theme-mark3" },
  { key: "warmachine", label: "WAR MACHINE", className: "theme-warmachine" },
] as const;
```

You **must** copy `SYSTEM_MESSAGES` verbatim from `js/script.js` — read the file, do not paraphrase.

## 9. Behavioral Parity Checklist

Tick each one off manually before reporting done:

- [ ] Boot animation: 4 lines type in sequence, progress bar 0 → 100%, total ~4s
- [ ] At boot end: AI awakening sound plays, overlay fades, main interface appears
- [ ] Arc reactor: outer ring rotates continuously, inner core pulses (CSS), glow visible
- [ ] HUD panels: 4 panels slide in with stagger; visible classes preserved
- [ ] Live clock: ticks every 1s in HH:MM:SS
- [ ] System messages: rotate every 5s with fade transition; 10 messages from constants
- [ ] Energy panel: random value in [72, 100] every 2s, bar width matches
- [ ] Engage button: "Engage AI" → click → "Awaiting your command, Sir.", `.engaged` class on button + reactor, panels brighten, beep + speech
- [ ] Engage button: click again → reverts text/classes, cancels speech
- [ ] Theme toggle: button cycles ARC BLUE → MARK III → WAR MACHINE → ARC BLUE; CSS variables flip; cycling clears breach if active
- [ ] Reactor breach: click reactor → reactor `.engaged` immediately → 2.5s later `body.breach-mode`, threat panel turns red with HIGH/COMPROMISED/3 alerts, breach alarm sound, system message override
- [ ] Reactor breach clear: click reactor again → all reverted
- [ ] F-F-F (within 800ms): toggles failure mode → glitch animation, red flash, alarm sound; press F-F-F again to clear
- [ ] Responsive: at width ≤ 768px, layout reflows per the existing CSS media query (no JS changes needed)
- [ ] No `id` or `class` from `css/style.css` is missing on the React markup

## 10. Test Scaffolding

- Configure Jest using `next/jest` (creates a Jest config preconfigured for Next/SWC).
- `jest.setup.ts` imports `@testing-library/jest-dom`.
- `package.json` script: `"test": "jest"`.

Per-component smoke tests (`__tests__/<Component>.test.tsx`) — each renders the component (wrapped in `ThemeProvider` where needed) and asserts:
1. It renders without throwing.
2. The required `id`s and `class`es from §5 are present on the rendered DOM.

Hook test:
- `__tests__/useKeyChord.test.ts` — uses `renderHook` from `@testing-library/react`; dispatches three `keydown` events for `"f"` within 800ms and asserts the callback fires once. Also dispatches three `"f"` events spaced > 800ms apart and asserts the callback does **not** fire.

**Web Audio and Speech Synthesis tests:** mock `window.AudioContext` and `window.speechSynthesis` to no-op stubs in `jest.setup.ts`. Do not write behavioral tests for these hooks — JSDOM does not implement them and faithful mocks add more risk than value. A stub that lets the modules load and methods be called is sufficient.

## 11. Non-Goals (Explicit — Do Not Do)

- ❌ No localStorage for theme persistence
- ❌ No PWA / service worker / manifest beyond what Next gives by default
- ❌ No analytics, no telemetry, no error boundaries beyond defaults
- ❌ No Tailwind, CSS Modules, or any CSS-in-JS
- ❌ No new audio assets — keep synthesis
- ❌ No new visual features, no "improvements," no refactors of behavior
- ❌ No SSR-specific features. Components touching `window`, `AudioContext`, or `speechSynthesis` must be `'use client'`.

## 12. Verification Commands (Run Before Reporting Done)

```bash
npm install
npm run lint              # must pass
npm run build             # must succeed with zero TS errors
npm test                  # must pass
npm run dev               # then walk through §9 checklist in the browser
```

If `npm run build` fails for a Web API reason (e.g., `AudioContext is not defined`), the offending module is not properly client-scoped — fix the `'use client'` boundary, do not mock the API at build time.

## 13. Output & Process Expectations

- Make incremental commits, roughly one per top-level component or hook (e.g., `feat: port BootSequence`, `feat: useAudioSynthesis hook`). Use the existing repo's commit style (see `git log`).
- After each commit, run `npm run build && npm test` to keep main green.
- The final commit must delete `index.html`, `css/`, `js/`, and `assets/` — they are replaced by `app/`, `components/`, `hooks/`, etc.
- After all commits, post a short summary: list every file in §4 with ✅ done or ⚠️ deviation (and why). If any §9 checklist item could not be verified end-to-end, say so explicitly — do not claim parity you have not observed.

## 14. Allowed Clarifications

You may not ask the user for clarification on any of the locked decisions in §3, the file tree in §4, or the non-goals in §11. If you encounter genuine ambiguity in the source code (e.g., a comment in `js/script.js` that contradicts the behavior), prefer the observed runtime behavior and note the discrepancy in your final summary.

Begin.
