---
name: prism-dev-state
description: >-
  Developer browser mode for AI agents: LOCAL/STAGING/PROD environment labels,
  Spart Data localhost routes, Cursor browser MCP snapshot-act loop, DevTools
  workflows. Use when debugging web apps, E2E browser testing, localhost,
  Prism Browser, Dev State, or full-stack browser automation.
---

# Prism Dev State (Developer Skill)

Agent operates in **developer state**: environment-aware, read-only on PROD unless asked.

## Environment labels (always report first line)

| Pattern | Label | Rules |
|---------|-------|-------|
| `localhost`, `127.0.0.1`, `*.local`, `:3000` | **LOCAL** | Full experiment OK |
| `staging.*`, `*-staging.*`, `preview.*` | **STAGING** | No destructive writes without confirm |
| Production domains (e.g. spartdata.com) | **PROD** | Read-only default |
| `/login`, OAuth, `/pay`, `/checkout`, admin | **SENSITIVE** | Stop; user confirms |

Example: `Environment: LOCAL — http://localhost:3000/generate`

## Spart Data routes (spartdata-web)

| URL | Purpose |
|-----|---------|
| `http://localhost:3000/` | Home |
| `http://localhost:3000/generate` | WebUI |
| `http://localhost:3000/console` | AI Console |
| `http://localhost:3000/docs` | API docs |
| `http://localhost:3000/me/settings` | API Key (SENSITIVE) |
| `https://www.spartdata.com` | PROD |

Never store `SPART_API_KEY` in browser storage on personal profiles.

## Cursor IDE Browser MCP loop

1. `browser_tabs` list
2. `browser_navigate` if needed
3. `browser_lock` lock
4. `browser_snapshot` before actions
5. `browser_click` / `browser_fill` / `browser_type` using refs from latest snapshot
6. `browser_take_screenshot` when visual proof needed
7. `browser_lock` unlock when done

Stop after 4 failed actions; report URL, blocker, next step.

## When NOT to use browser

Use `web_fetch` for static HTML. Use API for data. Browser only for JS SPAs, OAuth, file upload, visual verify.

## Launch Prism Browser (Windows Phase 1)

```powershell
%LOCALAPPDATA%\Programs\PrismDevState\PrismBrowser.bat
```

Profile: `%LOCALAPPDATA%\PrismBrowser\browser\`

## Dev checklist

- [ ] F12 DevTools available
- [ ] Correct environment label stated
- [ ] PROD = read-only unless user explicitly requests write
- [ ] Prefer snapshot over screenshot for token cost

## Related skills

- **prism-designer** — color systems, design research
- **prism-sandbox** — isolated AI sessions

See [routes.md](routes.md) for extended route map.
