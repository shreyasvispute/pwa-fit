# AGENTS.md

PPL Fit — a personal Push / Pull / Legs workout PWA. Single-user, mobile-first, installable on iPhone via "Add to Home Screen". No backend, no auth, local-only data.

## Stack

- **Vite + React 18 + TypeScript** (strict).
- **Tailwind CSS** for styling — design tokens live in [tailwind.config.js](tailwind.config.js). Use these tokens, do not hand-roll hex values.
- **`vite-plugin-pwa`** with Workbox — runtime cache for exercise images (1-year `CacheFirst`). Config in [vite.config.ts](vite.config.ts).
- **No router library.** App-level navigation is a `useState` discriminated union in [src/App.tsx](src/App.tsx). Add a new screen by extending the `Route` union — do not add `react-router-dom`.
- **No state library.** Local component state + helpers in [src/lib/storage.ts](src/lib/storage.ts) is enough. Don't reach for Redux / Zustand.

## Commands

```bash
npm install
npm run dev -- --host        # LAN-accessible dev server (needed to test on iPhone Safari)
npm run build                # tsc -b && vite build
npm run preview -- --host    # serve the production build over LAN
bash scripts/generate-icons.sh   # one-time, regenerates PWA PNG icons from public/favicon.svg
```

## Design system

Light, airy, **Duolingo-inspired**: rounded `2xl/3xl` corners, soft `shadow-card`, friendly green primary (`brand` = #22c55e), `shadow-edge` "pressable" buttons that translate down on tap, generous spacing.

Reference these tokens (see [tailwind.config.js](tailwind.config.js)):

- Text: `text-ink`, `text-ink-soft`, `text-ink-muted`
- Surfaces: `bg-surface`, `bg-surface-alt`, `bg-surface-sunken`
- Brand: `bg-brand`, `text-brand-deep`, `bg-brand-soft`
- Per-day accents: `accent-orange` (Push), `accent-purple` (Legs), `accent-blue` (Pull)
- Animations: `animate-pop`, `animate-slideUp`, `animate-ringPulse`
- Tap feedback utility: `tap` class (defined in [src/index.css](src/index.css))

Always wrap interactive non-text elements in `tap no-select` for the right press feel.

## Data model

All persistence goes through [src/lib/storage.ts](src/lib/storage.ts) — a single `localStorage` key `ppl-fit:v1` holding a JSON blob:

```ts
{ sessions: WorkoutSession[], lastWeight: Record<exerciseId, number> }
```

If you add fields, **bump the storage key** (e.g. `ppl-fit:v2`) and write a one-time migration. Don't silently change the shape.

## Workout content

The PPL plan + exercise library is the single source of truth in [src/data/workouts.ts](src/data/workouts.ts). When editing:

- Each exercise needs an `imageSlug` matching a folder in [yuhonas/free-exercise-db `exercises/`](https://github.com/yuhonas/free-exercise-db/tree/main/exercises). Verify the slug exists before adding — broken slugs fall back to 🏋️ silently in the UI.


## PWA / iOS gotchas

- All screens use `safe-top` / `safe-bottom` utilities for notch + home-indicator insets. Don't use raw `pt-*`/`pb-*` on top-level screen containers.
- Image URLs from jsDelivr are cached for 1 year — if you change the CDN host, **update the `urlPattern` regex** in [vite.config.ts](vite.config.ts) or runtime caching will silently miss.
- iOS PWA has **no Vibration API / Taptic feedback**. Use CSS animations (`animate-pop`, scale on `:active`) instead — never rely on `navigator.vibrate`.
- Service worker uses `registerType: 'autoUpdate'` — users get the new version after one online reload, no banner.

## Conventions

- **Conventional Commits** for all commit messages (per user's global instructions).
- TypeScript `strict` is on, including `noUnusedLocals` / `noUnusedParameters`. Don't disable.
- Keep new dependencies to a minimum — every dep is a tax on the PWA bundle. Prefer a 30-line helper over a library.

## What's intentionally NOT here

If a future task requests these, push back unless explicitly asked:

- ❌ Auth / cloud sync (single-user, local-only by design)
- ❌ Native iOS / React Native (PWA was the chosen path)
- ❌ Charts library (deferred to v2; reuse Tailwind for any simple bars)
- ❌ Push notifications (iOS PWA support is poor)
