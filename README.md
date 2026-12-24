# Innings HQ — Live Broadcast Overlay

Self-hosted, transparent `1920×1080` React broadcast overlay powered by `InningsHQ-backend` WebSockets — built for **OBS Studio** (laptop) and **PRISM Live Studio / CameraFi Live** (phone-only, zero laptop) YouTube Live streams.

## Quick Start

```bash
npm install
npm run dev      # Opens Studio & Live Simulator at http://localhost:5175
npm test         # Vitest unit tests (15 tests)
npm run build    # Strict TypeScript check + production build
npm run verify:e2e  # Playwright multi-viewport resize, scene & live WS verification
```

## Routes

- **`/`** (Studio & Simulator) — Interactive URL generator, live match simulator (`0–6`, `WD`, `NB`, `W`, `FIFTY`, `UNDO`), manual director triggers, theme switcher, viewport resize tester, and copy-paste OBS/PRISM URL.
- **`/overlay/:matchId`** (Pure Broadcast Overlay) — Transparent `1920×1080` stream overlay with zero UI chrome, synced live to `/v1/overlay/matches/:matchId/live`.

## Query Parameters

| Param        | Default             | Options                                                | Purpose                                                    |
| ------------ | ------------------- | ------------------------------------------------------ | ---------------------------------------------------------- |
| `api`        | `VITE_API_BASE_URL` | URL                                                    | Optional backend REST base URL override                    |
| `ws`         | derived from `api`  | `ws://`/`wss://`                                       | Backend WebSocket base URL override                        |
| `theme`      | `innings-hq`        | `innings-hq`, `pro-dark`, `royal-blue`, `emerald-gold` | Broadcast color palette                                    |
| `fit`        | `contain`           | `contain`, `cover`, `stretch`                          | Viewport scaling mode (`contain` guarantees zero clipping) |
| `bg`         | `transparent`       | `transparent`, `demo`                                  | Use `transparent` for OBS/PRISM, `demo` for preview        |
| `weather`    | `1`                 | `0`, `1`                                               | Top-right Open-Meteo weather & time pill                   |
| `lat`, `lon` | auto-geocode        | number                                                 | Exact venue coordinates for weather                        |
| `popups`     | `1`                 | `0`, `1`                                               | Auto-triggered Boundary / FOW / Over Summary popups        |
| `audio`      | `0`                 | `0`, `1`                                               | Browser TTS commentary (enable "Control audio via OBS")    |
| `sfx`        | `0`                 | `0`, `1`                                               | Web Audio API broadcast stingers (4/6/W/50/Over)           |
| `ticker`     | none                | text                                                   | Custom announcement appended to bottom marquee             |

## Hosting & YouTube Live Setup

1. Deploy `dist/` to **Vercel** (`vercel.json` included) or **Netlify / Cloudflare Pages** (`public/_redirects` included).
2. Copy the generated `/overlay/{matchId}?api=https://your-backend.com` URL from the Studio page.
3. **Desktop (OBS Studio):** Add **Browser Source** above your camera feed → paste URL → Width `1920`, Height `1080`.
4. **Phone-Only (PRISM Live Studio / CameraFi Live):** Add **Web Overlay / Web Widget** over your camera feed → paste the exact same URL → go live on YouTube!
