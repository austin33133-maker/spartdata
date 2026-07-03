# Spart Agent Skills (open source)

Design-agent **Skill** definitions for Spart / HERMES — **100% original** prompts and categories, MIT licensed.

**Maintainer:** [austin33133@gmail.com](mailto:austin33133@gmail.com)

## What this is

- **17 skills** in **4 categories**: 品牌设计 · 电商营销 · 海报设计 · 音乐制作
- Each skill = title, description, default **prompt**, and category metadata
- Used by [spartdata-web](https://www.spartdata.com) via `@` mentions, `/skills`, and `/canvas`

## Original work statement

All skill **prompts, titles, and descriptions** are written by Spart (maintainer: austin33133@gmail.com).

- Category structure follows common design-agent product patterns
- **Not** a copy of d.design / 堆友 / Alibaba Design skill packs
- No affiliation with Alibaba or d.design

## Layout

```
skills/
  README.md                 ← this file
  spart-agent/
    catalog.json            ← single source of truth (runtime imports this)
    CONTRIBUTING.md         ← how to add or edit skills
    <skill-id>/
      SKILL.md              ← human + agent-readable skill doc (generated)
```

## Sync with the app

Runtime catalog: `lib/agent-skills-catalog.ts` imports `skills/spart-agent/catalog.json`.

After editing `catalog.json`:

```bash
npm run skills:export   # regenerate */SKILL.md from catalog
npm run build           # verify TypeScript
```

## License

MIT — Copyright (c) 2026 austin33133@gmail.com (Spart Data). See [LICENSE](../LICENSE).

## Use elsewhere

You may copy `skills/spart-agent/` into Cursor Skills, OpenClaw, or your own agent repo under MIT terms. Keep the copyright notice and maintainer contact. Do not paste third-party platform prompts into PRs.

Questions: **austin33133@gmail.com**
