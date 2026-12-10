# Pack Tear API Reference

Script (classic, works over `file://`): `assets/pack-tear.js` (attaches `globalThis.PackTear = { createPackTear }`)  
ES Module (for bundlers / HTTP): `assets/pack-tear.mjs` (`export const { createPackTear }`)  
Stylesheet: `assets/pack-tear.css` (all rules scoped under `.pack-tear`)

### Loading

- **Plain `<script>` (no build tool, works via `file://` double-click)**:
  ```html
  <link rel="stylesheet" href="./assets/pack-tear.css">
  <script src="./assets/pack-tear.js"></script>
  <script>
    const tear = PackTear.createPackTear(container, options);
  </script>
  ```
- **ES Module (bundlers / HTTP servers)**:
  ```js
  import './assets/pack-tear.css';
  import { createPackTear } from './assets/pack-tear.mjs';
  const tear = createPackTear(container, options);
  ```

## `createPackTear(container, options?)`

Mounts a self-contained pack-tearing stage inside `container` and returns a controller object `{ reset, destroy }`.

- `container` (`HTMLElement`, required): host element with explicit width and height. Throws `TypeError` if omitted or not a DOM element.
- `options` (`object`, optional): configuration object described below.

---

## Options

### `options.pack`

Controls text and badges painted onto the 3D foil pack textures (front and back).

| Property | Type | Default (when `pack` omitted) | Description |
|---|---|---|---|
| `title` | `string` | `'Booster Pack'` | Main front title on the foil pack (auto-fits width if long). |
| `subtitle` | `string` | `'5 cards inside · Series 01'` (`''` when custom `pack` passed) | Secondary line below the title. |
| `serial` | `string` | `'No. 0001 / 5000'` (`''` when custom `pack` passed) | Bottom seal serial pill text. |
| `badge` | `string` | `'NEW'` | Top-right pill badge. Pass `''` to hide. |
| `tearHint` | `string` | `'TEAR HERE ▸'` | Monospace prompt printed below the top seal line. |
| `sideText` | `string` | `'SERIES 01 · DESIGN SKILLS'` (or `serial` / uppercase `title`) | Vertical strip label along the left foil edge. Pass `''` to hide. |
| `ringText` | `string` | `'· DESIGN SKILLS · SERIES 01 · UINICE PACK '` | Circular embossed text around the central medallion. |
| `tags` | `Array<{ label: string, color?: string } \| string>` | 5 rarity pills (`N`, `R`, `SR`, `SSR`, `UR`) when `pack` omitted; `[]` otherwise | Small pills rendered below the subtitle. |
| `backTitle` | `string` | `'UINice Skills'` (or `title`) | Title printed on the reverse side of the pack. |
| `backSubtitle` | `string` | `'Contains 5 cards · Collect all 60'` (or `subtitle`) | Subtitle printed on the reverse side. |
| `backCode` | `string` | `'0 12345 67890 5'` (or `serial`) | Monospace number under the barcode on the reverse side. |

### `options.palette`

Defines the color theme. Pass `{ primary, secondary, dark }` to switch the entire experience cleanly.

When `palette` is omitted (or matches the default Aurora Purple values), the exact Aurora Purple prototype theme is used and ray/frame accents follow `rarity` (`N` / `R` / `SR` / `SSR` / `UR`). When a custom `palette` is passed, the foil gradient, crimp seals, dim backdrop, tear seam glow, light rays, burst glow, card frame, and card back automatically derive from `primary`, `secondary`, and `dark`.

| Property | Type | Default | Description |
|---|---|---|---|
| `primary` | `string` (hex) | `'#5a4bc4'` | Primary highlight color of the pack foil and derived rays/accents. |
| `secondary` | `string` (hex) | `'#3B2F8F'` (or darkened `primary`) | Midtone of the pack foil gradient and backdrop. |
| `dark` | `string` (hex) | `'#1E1A52'` (or darkened `secondary`) | Deep base tone for foil base, shadows, and card interior. |
| `seal` | `string` (hex) | Derived from `dark` (`'#16123d'`) | Top/bottom crimped foil seal color. |
| `back` | `string` (hex) | Derived from `secondary`/`dark` (`'#2a2268'`) | Reverse side of the foil pack and card back face. |
| `ring` | `string` (hex) | Derived tint of `primary` (`'#E9A3C9'`) | Medallion outer ring color. |
| `emblem` | `[string, string, string]` | Derived metallic gradient | 3-stop radial gradient for the central medallion and card-back logo. |
| `dim` | `[string, string, string]` | Derived dark radial gradient | 3-stop radial backdrop that fades in while tearing. |
| `cardSurface` | `[string, string]` | Derived dark vertical gradient | 2-stop gradient inside the card front. |
| `rays` | `string[]` | Derived from `primary` (or rarity table) | Hex colors for tear light beams and floating motes. |
| `glow` | `[number, number, number]` | Derived RGB `0..1` | Inner foil glow RGB (`0..1`) visible inside the opened pack seam. |
| `accent` | `[string, string, string]` | Derived `[light, primary, bright]` | Reveal burst, pill badge, star, and label glow CSS colors (`c1`, `c2`, `c3`). |
| `frame` | `[string, string]` | Derived `[bright, primary]` | 2-stop metallic border gradient around the card front. |

### `options.rarity`

| Property | Type | Default | Description |
|---|---|---|---|
| `rarity` | `'N' \| 'R' \| 'SR' \| 'SSR' \| 'UR'` | `'SSR'` (or inferred from `card.rarity` if matching) | Controls reveal entrance animation (`popin` for `N`/`R`, `spinin` for `SR`, `bloom` + white flash for `SSR`, `nova` + iridescent frame + white flash for `UR`), holographic glare intensity, and default ray palette when using the default Aurora Purple theme. |

### `options.card`

Controls the revealed 3D card (`220px × 308px`).

| Property | Type | Default (when `card` omitted) | Description |
|---|---|---|---|
| `title` | `string` | `'Aurora Sprite'` | Card header title. |
| `description` | `string` | `'Leaves a trail of soft light on every screen it passes.'` (`''` when custom `card` passed) | Main body copy inside the card. |
| `rarity` | `string` | Value of `options.rarity` (`'SSR'`) | Badge text displayed in the card footer pill and below the card. Any custom label (e.g. `'EPIC'`, `'PRO'`) is supported. |
| `rarityLabel` | `string` | Rarity probability copy (`''` when custom `card` passed) | Small caption below the rarity heading. |
| `stars` | `string` | Derived from `rarity` (`'★'` to `'★★★★★'`) | Top-right star indicator. Pass `''` to hide. |
| `quote` | `string` | `'"Good motion is felt, not noticed."'` (`''` when custom `card` passed) | Optional italic flavor line below `description`. |
| `typeLeft` | `string` | `'Design Spirit · Motion'` (`''` when custom `card` passed) | Left text of the metadata bar below artwork. |
| `typeRight` | `string` | `'◆ Light'` (`''` when custom `card` passed) | Right text of the metadata bar below artwork. |
| `stats` | `Array<{ label: string, value: string \| number }>` | `FLOW / GLOW / EASE` when `card` omitted; `[]` otherwise | Up to 3 compact stat tiles near the bottom of the card. |
| `footer` | `string` | `'No. 07 / 60 · Series 01'` (`''` when custom `card` passed) | Bottom-left monospace card number or series label. |
| `image` | `string \| null` | `null` | Optional image URL rendered inside the `142px` artwork frame (`object-fit: cover`). |
| `node` | `Node \| null` | `null` | Optional DOM element mounted inside the artwork frame. If `card.node` is supplied while `title`, `description`, and `stats` are all omitted, `node` fills the entire card interior beneath the holo/spark/glare layers. |
| `backSymbol` | `string` | `'✦'` | Center symbol on the card back face. |
| `backLabel` | `string` | `'UINICE SKILLS'` | Bottom caption on the card back face. |

### `options.lang`

Selects the built-in locale for bottom helper prompts and default rarity probability labels (`'en'`, `'zh'`, or `'ja'`).

- **Default rule**: when `options.lang` is omitted, `createPackTear` inspects `document.documentElement.lang` (case-insensitive):
  - Starts with `zh` (e.g. `zh`, `zh-CN`, `zh-TW`) → built-in Chinese copy
  - Starts with `ja` (e.g. `ja`, `ja-JP`) → built-in Japanese copy
  - Anything else (including empty or unset `lang`) → built-in English copy
- Pass `lang: 'en' | 'zh' | 'ja'` (or a BCP-47 tag like `'zh-CN'` / `'ja-JP'`) to override `<html lang>`.

### `options.text`

Overrides individual built-in UI strings on top of the resolved `lang` locale. Any omitted keys fall back to the resolved locale's defaults.

| Property | Type | Default (`en`) | Description |
|---|---|---|---|
| `idle` | `string` | `'Drag the seal to the right to tear it open'` | Bottom helper prompt shown before tearing. |
| `opened` | `string` | `'Move to see the foil · Click the card to flip'` | Bottom helper prompt shown after the card reveals. |
| `rarity` | `{ N?, R?, SR?, SSR?, UR? }` | `'Common · 60%'`, `'Rare · 27%'`, `'Super Rare · 9%'`, `'Special Rare · 3%'`, `'Legendary · 1%'` | Per-tier rarity caption displayed below the revealed card (used when `card.rarityLabel` is not set). |

Legacy `options.tips` (`{ idle, opened }`) is still accepted as a fallback alias when `options.text` does not define `idle` or `opened`.

Example:
```js
const tear = PackTear.createPackTear(container, {
  lang: 'en',
  rarity: 'UR',
  text: {
    idle: 'Pull to open the Winter Drop',
    rarity: {
      UR: 'Mythic Drop · 1%',
    },
  },
});
```

### `options.onOpen`

| Property | Type | Default | Description |
|---|---|---|---|
| `onOpen` | `(detail: { rarity: string, preset: string, card: { title: string, description: string, rarity: string }, reducedMotion: boolean, webgl: boolean }) => void` | `null` | Invoked once each time a tear completes and the card enters the revealed state. |

---

## Return Value

`createPackTear` returns `{ reset, destroy }`:

- **`reset()`**: Cancels any in-flight tear tween or reveal timer, clears particles, restores the foil pack to its sealed state, hides the revealed card, and re-enables dragging/tapping. Safe to call at any point (mid-drag, mid-burst, or after reveal). No-op after `destroy()`.
- **`destroy()`**: Stops the `requestAnimationFrame` loop, cancels all timers and tweens, removes all pointer/click event listeners, deletes WebGL buffers/textures/programs (and releases the WebGL context via `WEBGL_lose_context` when available), detaches any mounted `card.node`, and removes the `.pack-tear` root element from `container`. Safe to call multiple times.

---

## Fallback & Reduced Motion

### No WebGL Fallback

If `canvas.getContext('webgl')` returns `null` or shader compilation fails:

- No exception is thrown and no console error is emitted.
- The WebGL canvas is hidden and replaced with a crisp 2D canvas snapshot of the pack front (`220px × 318px`).
- Dragging right (past 35%) or clicking the pack smoothly fades out the pack (`.is-gone.is-fallback`) and fades in the revealed card (`onOpen` receives `webgl: false`).
- Pointer tilt, holographic glare, card flip on click, and `reset()` continue to work normally.

### `prefers-reduced-motion: reduce`

When the user's OS/browser enables reduced motion:

- Continuous idle animations (pack floating sway, drag hint pulse, shadow breathing, card hover float, rotating conic burst, UR hue cycle) are disabled.
- Light rays, burst flash, shockwave ring, and particle motes are skipped entirely.
- Dragging or clicking the pack immediately hides the pack and displays the card without spin/burst delays (`onOpen` receives `reducedMotion: true`).
- Clicking the card still flips between front and back cleanly without motion sickness triggers.

---

## Common Pitfalls

1. **Container must have explicit dimensions**: `.pack-tear` uses `width: 100%; height: 100%; position: relative`. If `container` has no height (e.g. an empty `<div>` in normal flow), the stage collapses to `0px`. Give `container` an explicit height (recommended `560px–580px`, minimum `480px`) and `overflow: hidden` if rounding corners.
2. **Multiple instances on the same page**: Each `createPackTear` call creates isolated DOM elements, local state, scoped event listeners, and unique SVG `<defs>` gradient IDs, so two or more instances on the same page never overwrite each other's gradients, drag state, or callbacks. Keep in mind that browsers cap simultaneous active WebGL contexts (typically 8–16); call `destroy()` when removing or paginating old instances.
3. **Do not overload card text**: The card face is fixed at `220px × 308px`. Keep `title` short (≤ 20 chars), `description` to 1–2 lines, and `stats` to at most 3 items so the card footer stays aligned inside the border.
4. **Choosing the right entry file**: Use `assets/pack-tear.js` with a classic `<script src="...">` tag when opening HTML files directly via `file://` (as in `examples/index.html` and `examples/custom.html`), because browsers block `<script type="module">` imports over `file://`. Use `assets/pack-tear.mjs` with `import { createPackTear }` in bundled apps or over HTTP.
