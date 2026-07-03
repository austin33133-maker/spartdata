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

## Browser automation loop

Follow [references/browser-automation-loop.md](references/browser-automation-loop.md) (OpenClaw-aligned).

**Cursor IDE Browser:** `browser_tabs` → `browser_navigate` → `browser_lock` → `browser_snapshot` → act → unlock.

**Chrome DevTools MCP (optional):** merge `prism-skills/mcp/cursor.mcp.json.example` — see [references/mcp-setup.md](references/mcp-setup.md).

Health check: `powershell -File %LOCALAPPDATA%\PrismBrowser\scripts\prism-doctor.ps1`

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
