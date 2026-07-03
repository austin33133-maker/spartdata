# Prism Theme Schema (v1)

```json
{
  "name": "Linear",
  "version": 1,
  "mode": "dark",
  "tokens": {
    "accent": "#5E6AD2",
    "accentHover": "#7885DB",
    "background": "#0B0B0F",
    "surface": "#16161A",
    "surfaceElevated": "#1C1C21",
    "border": "#2E2E35",
    "textPrimary": "#EEEEF0",
    "textSecondary": "#8A8F98",
    "tabActive": "#1C1C21",
    "tabInactive": "#0B0B0F",
    "toolbar": "#0B0B0F",
    "link": "#7885DB",
    "selection": "#5E6AD233"
  },
  "meta": { "tags": ["designer"] }
}
```

## WCAG AA minimum

| Pair | Ratio |
|------|-------|
| textPrimary on background | ≥ 4.5:1 |
| textPrimary on surface | ≥ 4.5:1 |
| accent on background (large) | ≥ 3:1 |

## Harmony algorithm

1. Pick hue H (0-360)
2. Dark: bg L 6-12%, surface +4%, accent S 55-70% L 55-70%
3. Light: bg L 96%+, surface 100%, accent S 45-60%
4. Derive text from luminance; validate once
