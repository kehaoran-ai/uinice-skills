---
name: pack-tear
free: true
description: Interactive 3D foil booster-pack tearing reveal built with pure WebGL and Canvas 2D with zero dependencies. Use when implementing blind-box openings, gacha or card pulls, reward reveals, or new feature unlocks where users drag across the top seal to rip open a pack, trigger light rays, and flip out a holographic card.
---

# Pack Tear (`pack-tear`)

Zero-dependency WebGL + Canvas 2D foil pack tearing interaction. Users press and drag horizontally across the pack seal (or tap to auto-tear) to curl the foil strip open, emit directional light rays, and reveal an interactive 3D holographic card that tilts on pointer move and flips on click.

## When to Use

- **Blind-box / mystery-box openings**: e-commerce unboxings, seasonal drops, collectible crates.
- **Card pulls & gacha**: trading cards, membership tiers, milestone badges, raffle draws.
- **Reward reveals**: daily streak bonuses, coupon or credit grants, referral prizes.
- **New feature unlocks**: Pro upgrades, early-access invitations, workspace unlocks.

## Workflow

1. **Include the stylesheet and script** from `assets/`:
   - Stylesheet: `assets/pack-tear.css` (all selectors are scoped under `.pack-tear`).
   - Plain `<script>` (works directly over `file://` with zero build step): `assets/pack-tear.js` exposes `PackTear.createPackTear` on `globalThis`.
   - ES module (for bundlers like Vite/Webpack or HTTP dev servers): `assets/pack-tear.mjs` exports `{ createPackTear }`.
2. **Mount into a sized container** and pass pack copy, palette, and card content:

   Plain `<script>` (direct HTML / `file://`):
   ```html
   <link rel="stylesheet" href="./assets/pack-tear.css" />
   <div id="stage" style="width: 100%; max-width: 688px; height: 580px; border-radius: 20px; overflow: hidden;"></div>

   <script src="./assets/pack-tear.js"></script>
   <script>
     const tear = PackTear.createPackTear(document.getElementById('stage'), {
       pack: {
         title: 'Emerald Drop',
         subtitle: '3 rewards inside · Season 02',
         serial: 'No. 0042 / 1000',
       },
       palette: {
         primary: '#14b8a6',
         secondary: '#0f766e',
         dark: '#042f2e',
       },
       rarity: 'SSR',
       card: {
         title: 'Tidal Prism',
         description: 'Unlocks the adaptive shader kit and 12 fluid motion presets.',
         rarity: 'EPIC',
         rarityLabel: 'Season 02 Exclusive',
       },
       onOpen: ({ rarity, card, reducedMotion, webgl }) => {
         console.log('Opened:', rarity, card.title, { reducedMotion, webgl });
       },
     });

     // Later: tear.reset() to play again, or tear.destroy() on unmount.
   </script>
   ```

   ES module (bundlers / frameworks):
   ```js
   import './assets/pack-tear.css';
   import { createPackTear } from './assets/pack-tear.mjs';

   const tear = createPackTear(container, options);
   ```
3. **Wire the `onOpen` callback** to record the reveal, grant the reward, update page state, or show a follow-up CTA (such as "Claim" or "Open Another" wired to `tear.reset()`).
4. **Verify on both desktop and mobile**:
   - Desktop (`1440px` or container width): drag across the top seal with mouse, confirm smooth tear curl, light burst, 3D hover glare, card flip on click, and `reset()`.
   - Mobile (`390px` viewport): confirm no horizontal scroll, drag with touch or pointer to tear open, confirm card fits cleanly inside the stage, and test `reset()`.

## Configuration Summary

| Option | Purpose | Default |
|---|---|---|
| `pack` | Foil pack front/back copy (`title`, `subtitle`, `serial`, optional `badge`, `tearHint`, `tags`) | Aurora Purple Booster Pack copy |
| `palette` | Single color family (`primary`, `secondary`, `dark`) driving foil, dim backdrop, tear glow, rays, and card accents | Aurora Purple (`#5a4bc4`, `#3B2F8F`, `#1E1A52`) |
| `rarity` | Reveal pacing & holo intensity preset (`N`, `R`, `SR`, `SSR`, `UR`) | `'SSR'` |
| `card` | Revealed card content (`title`, `description`, `rarity`, optional `image` URL or DOM `node`, `stats`, `quote`, `footer`) | Aurora Sprite SSR card |
| `lang` | Built-in UI copy locale (`'en'`, `'zh'`, `'ja'`). Auto-detects from `<html lang>`: `zh*` → Chinese, `ja*` → Japanese, all others → English | Auto from `document.documentElement.lang` (fallback `'en'`) |
| `text` | Override individual UI strings: `idle`, `opened`, and `rarity: { N, R, SR, SSR, UR }` | Built-in copy for resolved `lang` |
| `onOpen` | Callback fired when the card finishes revealing | `null` |

Example with explicit locale and copy overrides:
```js
const tear = PackTear.createPackTear(container, {
  lang: 'en',
  rarity: 'SSR',
  text: {
    idle: 'Pull to open the Winter Drop',
    opened: 'Tilt for holo · Click to flip',
    rarity: {
      SSR: 'Winter Exclusive · 3%',
    },
  },
});
```

Returned controller: `{ reset(), destroy() }`.

See [reference/api.md](./reference/api.md) for full option schemas, return methods, fallback rules, and common pitfalls. See `examples/index.html` (default Aurora Purple) and `examples/custom.html` (custom Emerald Teal palette) for working demos.

## Design Rules

- **Swap one primary palette only**: pass one coherent `{ primary, secondary, dark }` palette and let the tear seam glow, light beams, radial burst, and card frame derive from it automatically. Do not mix clashing accent hues across pack and rays.
- **Keep the card uncluttered**: the revealed card is `220px × 308px`. Stick to a short title, concise 1–2 line description, optional artwork/node, and at most 3 compact stats so content never overflows or cramps the holographic frame.
- **Respect fallbacks and reduced motion**:
  - When WebGL is unavailable, `createPackTear` automatically degrades to a 2D foil pack image that fades out cleanly while the card fades in, with no console errors.
  - When `prefers-reduced-motion: reduce` is enabled, light beams, spin bursts, and continuous hover wobble are skipped and the card is shown immediately on tear/click.
- **Always size the container**: give the mount element explicit `width` and `height` (recommended `height: 560px–580px`) and clean up with `destroy()` when unmounting from SPA views.
