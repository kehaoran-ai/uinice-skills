# uinice-skills

**uinice-skills** is a collection of MIT-licensed UI and motion design Agent Skills by [UINice](https://uinice.com/skills?utm_source=github&utm_medium=readme&utm_campaign=uinice-skills) for Claude Code, Codex, Cursor, and any Agent Skills–compatible AI coding agent.

Each skill ships as a self-contained, zero-dependency (or offline-bundled) engine plus `SKILL.md`, runnable HTML examples, and API reference — installable in one command.

## Install

```bash
# Install all skills
npx skills add kehaoran-ai/uinice-skills

# Install a single skill
npx skills add kehaoran-ai/uinice-skills --skill pack-tear

# List available skills first
npx skills add kehaoran-ai/uinice-skills --list
```

## Skills

| Preview | Skill | What It Does | Live Demo |
| --- | --- | --- | --- |
| <img src="docs/pack-tear-preview.gif" width="220" alt="pack-tear preview"> | [`pack-tear`](skills/pack-tear/) | Zero-dependency WebGL + Canvas 2D foil booster-pack tearing reveal: drag across the top seal to curl the metallic strip open, burst light rays, and reveal a 3D tilting holographic card. Great for blind boxes, card pulls, and reward reveals. | [Try interactive demo](https://uinice.com/skills?skill=pack-tear&utm_source=github&utm_medium=readme&utm_campaign=pack-tear) |

Browse all 8 free UI & motion design skills (and 100+ full design systems) at [uinice.com/skills](https://uinice.com/skills?utm_source=github&utm_medium=readme&utm_campaign=uinice-skills).

## Usage

Once installed, ask your agent to drop the interaction into your app:

```text
Use the pack-tear skill to build a blind-box reward reveal on our checkout success page with a dark emerald foil pack and a holographic coupon card inside.
```

## Supported Agents

Works with Claude Code, Codex, Cursor, and other agents that support the Agent Skills specification.

## License

[MIT](LICENSE)
