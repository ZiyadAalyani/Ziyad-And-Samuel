# Cinevo — Interactive 3D Cinema Ticketing Platform

**Created by Ziyad and Samuel**

An interactive 3D cinema reservation web application built with **React**, **Vite**, **TypeScript**, **Three.js**, **React Three Fiber**, **Drei**, **Tailwind CSS**, and **Framer Motion**.

> **Demo Notice:** All bookings, authentication, QR passes, and checkout transactions are simulated locally in browser `localStorage`. No paid APIs or real payment gateways are used.

## Key Features

- **Opening Iris Reveal Animation**: Replicates the top-left emblem pulse + expanding circular `clip-path` iris wipe revealing the live homepage, paired with a left-to-right blur-to-sharp cascade, live count-up metrics, rising mini bar chart, and sweeping ring gauge.
- **Safety / Blaze Orange & Charcoal Theme**: `#FF6A00` / `#FF7800` accents over charcoal grey (`#111113` / `#141417`) with darker burnt-orange grid lines, glassmorphic spotlight dock navigation bar, interactive **cursor-tracking spotlight glow**, and classic **`Instrument Serif`** + **`Playfair Display`** + **`Inter`** + **`JetBrains Mono`** typography.
- **5 Hollywood Films with Official Theatrical Posters**: Unique, non-repeating posters stored locally in `public/posters/` paired with direct brand-free HTML5 `<video>` trailer streams (no YouTube UI or branding, plus Mute/Unmute toggle):
  - **Interstellar**
  - **Dune: Part Two**
  - **Oppenheimer**
  - **The Dark Knight**
  - **Inception**
- **Interactive 3D Cinema Auditorium (90–120 FPS Target)**:
  - 84 curved stadium-raked **3-tier pillow leather recliners** with side bolsters, armrests, and dual recessed cup holders.
  - Symmetrical matte acoustic walls framed by **5 scalloped wall-wash spotlights** per side and clean non-overlapping stepped aisles.
  - **Single Bulb Toggle**: **`Lights On`** reveals a completely **blank matte-white woven projector screen**; **`Lights Off`** dims the hall, activates the volumetric projector beam, and plays **only the real video clip** (zero static picture fallback).
  - Strictly clamped interior camera (no wall clipping), smooth curved `Seat POV` transitions, drag-vs-click protection, and native non-passive scroll wheel control.
  - **4 Tiered INR (`₹`) Seating Segments**: Classic (₹280), Silver (₹420), Gold (₹650), Royal (₹990) + responsive **2D Seating Map** fallback for mobile/low-power devices.
- **Fully Responsive**: Tuned for mobile (`390×844`), tablet (`768×1024`), and desktop (`1280×800+`).

> **Local Clips Note:** Trailer streams load directly from Archive.org MP4 URLs and require internet access. To run completely offline, place local `.mp4` files inside `public/clips/` and update `trailerMp4` paths in `src/data/movies.ts`.

## Local Setup

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run typecheck
npm run build
npm run preview
```

## Deploy to GitHub & Vercel

```bash
git init
git add .
git commit -m "Initial commit: Cinevo 3D cinema ticketing"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Vercel auto-detects **Vite** using `vercel.json`:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Click **Deploy**.

Alternatively, deploy directly from the CLI:

```bash
npx vercel --prod
```

## Demo Promo Codes

- `CINEVO20` — 20% off
- `CINEVO10` — 10% off

## Credits

Created by **Ziyad** and **Samuel**.
