# pack-tear

Live interactive demo: https://uinice.com/skills?skill=pack-tear&utm_source=github&utm_medium=readme&utm_campaign=pack-tear

Zero-dependency **WebGL + Canvas 2D foil booster-pack tearing reveal** skill by [UINice](https://uinice.com/skills?utm_source=github&utm_medium=readme&utm_campaign=pack-tear) for Claude Code, Codex, Cursor, and any Agent Skills–compatible AI agent.

Users press and drag horizontally across the top seal (or tap to auto-tear) to curl the metallic foil strip open, trigger directional light rays, and flip out an interactive 3D holographic card that tilts on pointer move and flips on click.

![pack-tear preview](../../docs/pack-tear-preview.gif)

## Install

```bash
npx skills add kehaoran-ai/uinice-skills --skill pack-tear
```

## What's Inside

- `SKILL.md` — Agent workflow, integration guide, and customization checklist.
- `assets/` — Scoped stylesheet (`pack-tear.css`), zero-build `<script>` bundle (`pack-tear.js`), and ES module (`pack-tear.mjs`).
- `examples/` — Two runnable HTML demos (`index.html` and `custom.html`).
- `reference/api.md` — Full options, callbacks, palette tokens, and card layout API.

## License

[MIT](../../LICENSE)
