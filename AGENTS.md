# Bloom Sanctuary — Agent Instructions

## Project Overview
Bloom is a mobile-first mental health companion app. A fluffy cat avatar guides users through mood check-ins, journaling, breathing exercises, and insights.

Built with React 18 + Vite. Deployed on Vercel at https://bloom-preview-gilt.vercel.app

## File Structure
```
src/
  bloom-sanctuary.jsx   ← main app (single file, ~1920 lines)
  main.jsx              ← entry point, mounts <Bloom />
index.html
vite.config.js
package.json
```

## Architecture
Everything lives in `src/bloom-sanctuary.jsx`:
- **Constants** (L1–900): API config, theme `T`, scenes, pet personalities, photo URLs
- **CSS** (L730–777): global styles + animations injected via `<style>`
- **Components** (L900–1300): `CatAvatar`, `CatGuide`, `PetCard`, `TechOverlay`
- **Main App** (L1300–1922): `Bloom` component with tab state (`home/chat/journal/methods/insights`)

## Key Components
- `CatAvatar` — realistic cat photo avatar with float/talk CSS animations; `size`, `mood`, `talking` props
- `CatGuide` — header bar with cat + typewriter speech bubble; used on every non-home tab
- `SCREEN_CAT_MSG` — contextual messages per screen
- `CAT_GUIDE_MSGS` — home screen guide messages with actions

## State & Storage
- `window.storage.get/set` async API wraps localStorage
- Mood logs stored as `bloom_logs` (JSON array)
- Current tab: `bloom_tab`

## AI Backend
```js
const API_URL = "https://bloom-backend-alpha.vercel.app/api/ai";
const LICENSE_KEY = "bloom-secret-2024-aki";
```
Chat calls `callAI({ messages, system, model })`.

## Dev
```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # output to dist/
```

## Design System
Colors defined in `T` object. Fonts: Fraunces (serif), Instrument Sans (sans).
Background: `#F8F5F0`. All UI in Japanese or English.

## Editing Guidelines
- This is a single-file React app — keep everything in `bloom-sanctuary.jsx`
- Mobile-first (max-width 480px)
- Do not add new dependencies without strong reason
- Animations use CSS keyframes defined in the globalCSS template string
- Cat photos come from Unsplash CDN (`CAT_REAL_PHOTOS` array)
