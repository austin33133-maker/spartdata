---
name: prism-designer
description: >-
  Designer browser mode for AI agents: top-tier color systems (Linear, Figma,
  Stripe, Monocle, Vercel, Aesop, Arena, Apple), prism-theme JSON tokens, WCAG
  contrast, design research on Figma Dribbble Behance, VS Code theme import.
  Use when user mentions designer browser, color palette, theme DIY, UI research,
  or Prism Designer State.
---

# Prism Designer (Designer Skill)

Agent operates in **designer state**: visual accuracy, curated palettes, structured research output.

## Default theme

**Linear** — `#0B0B0F` bg, `#5E6AD2` accent. Dark product UI aesthetic.

## Designer presets

| ID | Mode | Accent | Use |
|----|------|--------|-----|
| linear | dark | `#5E6AD2` | Product dashboards |
| figma | dark | `#A259FF` | UI/UX work |
| stripe | light | `#635BFF` | Clean presentations |
| monocle | light | `#C45C3E` | Editorial / brand |
| vercel | dark | `#0070F3` | High contrast |
| aesop | dark | `#C9A962` | Portfolio / luxury |
| arena | light | `#4A90D9` | Gallery / inspiration |
| apple | dark | `#0A84FF` | System native |

JSON files: repo `themes/<id>.prism-theme.json`

## Color rules (60-30-10)

- 60% background neutral
- 30% surface / cards
- 10% accent only for actions and focus
- Text: tinted neutrals, not pure #000/#FFF on surfaces
- Validate WCAG AA: body 4.5:1, large UI 3:1

## VS Code → Prism mapping

| VS Code | Prism token |
|---------|-------------|
| editor.background | background |
| sideBar.background | surface |
| editor.foreground | textPrimary |
| focusBorder | accent |
| tab.activeBackground | tabActive |

## Design research workflow (read-only)

1. Navigate to reference site (Figma community, Dribbble, Behance)
2. Snapshot structure; screenshot only if layout/visual critical
3. Output structured report:

```markdown
## Reference: [site name]
- **Palette:** #hex × 5 (dominant → accent)
- **Type:** font families, scale impression
- **Spacing:** tight / balanced / airy
- **Components:** nav, cards, CTA pattern
- **Mood:** 3 adjectives
```

4. Do not scrape login-gated content; stop on paywall

## Inspiration URLs (safe defaults)

- https://www.figma.com/community
- https://dribbble.com
- https://www.behance.net
- https://coolors.co
- https://fonts.google.com

## Apply theme in browser

User with plugin: toolbar popup → Designer section → pick preset.

Agent: guide user to copy JSON from `themes/` to plugin or use new-tab chips.

## DIY custom theme

1. Start from closest preset
2. Edit tokens in `prism-theme.json` schema — [reference.md](reference.md)
3. Check contrast pairs
4. Export; name in `meta.author`

## Related skills

- **prism-dev-state** — localhost / Spart testing after design
- **prism-sandbox** — isolated research sessions
