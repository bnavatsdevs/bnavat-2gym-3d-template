# IRON & VOLT — BNAVAT Gym Experience

A zero-build, static gym landing page with a procedural Three.js r169 arena. Deploy directly to Vercel; no install, bundler, transpiler, or build command is required.

## Deploy

Import this repository into Vercel and use the project root. Framework preset: **Other**. Build command: **leave empty**. Output directory: **.**. The site is served directly from `index.html`.

## Rebrand in one file

Edit only `config.js` to change the brand, contact details, hours, programs, membership tiers, reviews, FAQs, camera presets, hotspot content, and map destination. All page content is hydrated from this configuration.

## Architecture

- `index.html`: semantic page shell, metadata, font hints, Three.js import map.
- `styles/`: design tokens, global foundation, responsive sections.
- `src/scene/`: device profile, procedural materials and arena, camera rig, lifecycle manager.
- `src/ui/`: WhatsApp URL helpers, content hydration, accessible interactions.
- `src/main.js`: application bootstrap.

Three.js and its addons are loaded as browser ES modules from the pinned r169 CDN import map. All arena assets are generated procedurally; there are no model or environment files.

## Quality notes

The renderer adapts pixel ratio and shadow quality to device capability, pauses while the tab is hidden, handles WebGL context loss, and disposes scene resources on teardown. If WebGL is unavailable, the rest of the site and all conversion flows remain usable.

© BNAVAT — Digital Architecture.
