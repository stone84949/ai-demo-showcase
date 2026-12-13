# AI Demo Showcase

Curated, phone-friendly public gallery of playable AI-built demos, source videos, creator style patterns, and future video ideas.

## Adding a new demo (for agents or Josh)

1. Add an entry to `data/demos.json` (in `demos`, `videoOnly`, `stylePatterns`, `videoIdeas`, or `directories`).
2. Optional: place a `1280x800` capture in `assets/screens/<id>.png` and set `"image"` and `"imageAlt"`.
3. Run `node scripts/build.mjs` to regenerate `index.html`.
4. Commit and push to `main` (GitHub Pages auto-rebuilds on push; the static root also deploys directly to Cloudflare Pages).
