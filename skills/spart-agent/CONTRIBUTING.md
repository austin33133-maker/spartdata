# Contributing Spart Agent Skills

Maintainer: **austin33133@gmail.com** — all contributions must be **original Spart work**.

Thank you for improving Spart's open skill catalog.

## Rules

1. **Original text only** — Do not submit prompts, step scripts, or copy from d.design, 堆友, Midjourney community packs, or other proprietary catalogs.
2. **Edit `catalog.json` first** — Then run `npm run skills:export` to refresh `SKILL.md` files.
3. **One skill = one folder** — Id must be kebab-case, unique, e.g. `ecom-main`.
4. **Four categories** — `brand` | `ecom` | `poster` | `music`. Add a category only after discussion in an issue.
5. **Prompt quality** — One clear task sentence; mention deliverable (Logo, 主图, KV, etc.) and context (DTC, 618, 小红书) where helpful.

## Add a skill

1. Add an object to `catalog.json` → `skills[]`:

```json
{
  "id": "your-skill-id",
  "title": "显示名称",
  "description": "一句话说明",
  "category": "电商营销",
  "categoryId": "ecom",
  "prompt": "发给 Agent 的默认任务描述",
  "seed": "w-product2"
}
```

2. Run `npm run skills:export`
3. Run `npm run build`
4. Open a PR with a short note: **what user problem this skill solves**

## Optional: feature on homepage

- `featuredHome` — up to 4 ids for compose pills (one per category)
- `canvasSidebar` — ids shown prominently on canvas

Change these arrays in `catalog.json` only when the skill is stable.

## Review checklist

- [ ] Prompt is Spart-original
- [ ] Title/description match prompt intent
- [ ] `categoryId` matches `category` label
- [ ] `npm run skills:export` and `npm run build` pass
