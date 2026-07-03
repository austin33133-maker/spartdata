# Open source — Spart Data

**Maintainer:** [austin33133@gmail.com](mailto:austin33133@gmail.com)  
**License:** [MIT](./LICENSE)  
**Site:** https://www.spartdata.com

## Original work

Unless a file states otherwise, everything in this repository is **original Spart work**:

- Agent Skills (`skills/spart-agent/`) — prompts, titles, categories
- Agent canvas flows, compose UX, i18n copy
- Showcase data structure and Spart-themed demo content
- Integration with Spart Data Gateway (API layer)

We **do not** redistribute d.design / 堆友 / third-party skill packs. Category layout follows common design-agent product patterns; **wording and prompts are ours**.

## What you may open source

| Path | Notes |
|------|--------|
| `skills/` | Recommended public slice — MIT, self-contained |
| `lib/agent-skills-catalog.ts` | Thin runtime wrapper over `catalog.json` |
| Full `spartdata-web` | Possible; exclude secrets (`.env*`), keys, deploy creds |

## Publish checklist

1. Remove or gitignore `.env.local`, `.env.production`, PEM keys, API secrets  
2. Confirm `LICENSE` and this file are in the default branch  
3. Create GitHub repo under account linked to **austin33133@gmail.com**  
4. `git push -u origin main`  
5. Optional: GitHub repo **Description** → “Spart Agent Skills + web — MIT, original prompts”  
6. Optional: Topics → `agent-skills`, `design-agent`, `mit`

## Contact

Questions, licensing, or commercial use: **austin33133@gmail.com**
