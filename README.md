# Comic Fit

Personal Push / Pull / Legs workout tracker. Mobile-first, single-user, local-only data. Runs as a PWA in the browser **and** as a native iOS app via Capacitor.

## Demo

<p align="center">
  <img src="docs/demo.gif" alt="Comic Fit demo: home, a Push workout, history, and the Comic theme" width="260">
</p>

<p align="center">
  <img src="docs/screenshots/home.png" alt="Home" width="150">
  <img src="docs/screenshots/workout.png" alt="Push workout" width="150">
  <img src="docs/screenshots/history.png" alt="History" width="150">
  <img src="docs/screenshots/comic-theme.png" alt="Comic theme" width="150">
</p>

Also available as an [MP4](docs/demo.mp4).

## Stack

- **Vite + React 18 + TypeScript** (strict)
- **Tailwind CSS** — design tokens in `tailwind.config.js`
- **Capacitor** — native iOS wrapper (`com.example.pplfit`)
- **`@capacitor/haptics`** — native Taptic Engine feedback on iPhone
- **`vite-plugin-pwa`** + Workbox — offline PWA with 1-year exercise image cache
- No router, no state library — `useState` + `localStorage` only

---

## Prerequisites

| Tool | Install |
|---|---|
| Node ≥ 18 | `brew install node` |
| Xcode 16+ | App Store (already installed) |
| CocoaPods | `brew install cocoapods` (already installed) |
| Xcode CLI tools pointing at Xcode | `sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer` |

---

## Web / PWA dev server

```bash
# Install dependencies (first time only)
npm install

# Start LAN-accessible dev server (open this URL on iPhone Safari too)
npm run dev
# → http://localhost:5173  or  http://<your-mac-ip>:5173
```

```bash
# Build production bundle
npm run build

# Preview the production build locally over LAN
npm run preview
```

---

## iOS (Capacitor — native iPhone app)

### First-time setup (already done — skip if `ios/` folder exists)

```bash
npm run build
npx cap add ios
```

### Day-to-day: build → sync → open Xcode

```bash
# Full workflow: builds the web app, syncs to iOS project, opens Xcode
npm run ios
# Then hit ▶ Play in Xcode to install on your iPhone
```

```bash
# If Xcode is already open: just rebuild and sync, then hit Play manually
npm run ios:sync
```

```bash
# Fastest update (skip the TypeScript build, just copy existing dist/)
npx cap copy ios
# Use this only if you already ran `npm run build` and just changed a CSS/index.css file
```

### What each iOS command does

| Command | tsc + vite build | cap sync (plugins) | cap copy (web assets) | Opens Xcode |
|---|---|---|---|---|
| `npm run ios` | ✅ | ✅ | ✅ | ✅ |
| `npm run ios:sync` | ✅ | ✅ | ✅ | ❌ |
| `npx cap copy ios` | ❌ | ❌ | ✅ | ❌ |
| `npx cap sync ios` | ❌ | ✅ | ✅ | ❌ |
| `npx cap open ios` | ❌ | ❌ | ❌ | ✅ |

---

## Xcode setup (one-time, per machine)

1. Run `npm run ios` — Xcode opens automatically.
2. **Xcode → Settings → Accounts → `+` → Apple ID** — sign in with your Apple ID.
3. In the left sidebar click the blue **`App`** project → **Signing & Capabilities** tab.
4. Check **"Automatically manage signing"** → pick **Personal Team**.
5. Bundle ID is the placeholder `com.example.pplfit` — change it to your own reverse-DNS ID (also in `capacitor.config.ts` and the Xcode project), and pick your own team under Signing & Capabilities.
6. Top-center dropdown → pick your iPhone (must be plugged in, unlocked, "Trust" tapped).
7. Hit **▶ Play** (`⌘R`).
8. First run: iPhone will show "Untrusted Developer" → **Settings → General → VPN & Device Management → [your Apple ID] → Trust**.
9. Hit Play again — app installs and opens. ✅

> **Free Apple ID**: app certificate expires every 7 days. Re-run from Xcode to refresh.  
> **$99/yr Apple Developer Program**: removes the 7-day limit and enables App Store distribution.

---

## Project structure

```
src/
  App.tsx                  # Root — route state (discriminated union), no router lib
  index.css                # Tailwind base + all CSS vars + comic animations
  main.tsx
  components/
    AnimatedExerciseImage.tsx
    ComicBurst.tsx          # "POW! BAM!" SFX starburst overlay
    RestTimer.tsx           # Countdown ring with haptic ticks
  data/
    catalog.ts              # Full exercise library
    workouts.ts             # PPL plan — single source of truth
  lib/
    haptics.ts              # @capacitor/haptics wrapper (no-ops on web)
    storage.ts              # localStorage helpers (key: ppl-fit:v1)
    theme.ts                # 'default' | 'comic' theme switcher
  screens/
    ExercisePicker.tsx
    HistoryScreen.tsx
    HomeScreen.tsx
    RoutineEditor.tsx
    WorkoutScreen.tsx
ios/                        # Capacitor iOS project (Xcode workspace here)
  App/App.xcworkspace       # ← always open THIS, not .xcodeproj
public/                     # Static assets + PWA icons
scripts/
  generate-icons.sh         # Regenerates PWA PNG icons from public/favicon.svg
```

---

## Data model

All data lives in one `localStorage` key:

```
ppl-fit:v1  →  { sessions: WorkoutSession[], lastWeight: Record<exerciseId, number> }
```

If you add fields to this shape, bump the key to `ppl-fit:v2` and write a one-time migration in `src/lib/storage.ts`.

---

## Themes

Toggle via the 🟢 / 💥 button on the home screen.

| Theme | Description |
|---|---|
| **Classic** `🟢` | Duolingo-inspired light green, soft shadows, rounded corners |
| **Comic** `💥` | Marvel-style: cream paper, halftone dots, ink-black borders, Bangers font, POW/BAM SFX bursts, speed-lines on hero card, ink stamp on workout completion |

---

## Regenerate PWA icons

```bash
bash scripts/generate-icons.sh
```

Requires `sharp-cli` or `rsvg-convert`. Reads `public/favicon.svg`, writes `pwa-192x192.png`, `pwa-512x512.png`, `apple-touch-icon.png`.

---

## Notes & gotchas

- **`position: fixed` + CSS animation gotcha**: never add `transform`, `filter`, `clip-path`, `backdrop-filter`, or `will-change: transform` to a wrapper that contains a `fixed` child — it traps the fixed element to the wrapper. See the comment in `src/index.css`.
- **iOS safe areas**: use `safe-top` / `safe-bottom` utilities on all top-level screen containers — never raw `pt-*`/`pb-*`.
- **Haptics**: only fire on a real iPhone (Capacitor native). Silently no-op in browser and iOS Simulator.
- **Exercise images**: served from jsDelivr CDN, cached 1 year via Workbox `CacheFirst`. If you change the CDN host, update the `urlPattern` regex in `vite.config.ts`.
- **No vibration API on iOS PWA**: the Capacitor app uses `@capacitor/haptics` instead — `navigator.vibrate` is not used anywhere.
