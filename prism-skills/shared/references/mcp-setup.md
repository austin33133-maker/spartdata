# MCP setup for Prism Browser (Phase 2)

Prism **Layer 1** = Skills (persona + safety). **Layer 2** = optional MCP (automation).
Theme/plugin never required for MCP; MCP never hijacks default browser shortcuts.

## Option A — Cursor IDE Browser (built-in)

Already available in Cursor when the IDE browser MCP is enabled.

Loop: `browser_tabs` → `browser_navigate` → `browser_lock` → `browser_snapshot` → act → `browser_unlock`.

Best for: quick UI checks while coding in Cursor.

## Option B — Chrome DevTools MCP (recommended for real Chrome)

Official Google bridge to a live Chromium profile.

### Install (Cursor)

1. Copy [mcp/cursor.mcp.json.example](../../mcp/cursor.mcp.json.example) entries into
   `%USERPROFILE%\.cursor\mcp.json` (merge with existing servers).
2. Restart Cursor → Settings → MCP → enable `chrome-devtools`.
3. Run `prism-doctor.ps1` to confirm engine + profile paths.

Docs: [Chrome DevTools for agents](https://developer.chrome.com/docs/devtools/agents/get-started)

### When to use

- Debug JS in a real tab with DevTools parity
- Reuse an existing logged-in session (`user` attach profile)
- Performance / accessibility audits

## Option C — Cloud MCP (optional)

| Server | Use case |
|--------|----------|
| [Browserless MCP](https://github.com/browserless/cursor-mcp-plugin) | Headless scrape, research, no local Chrome |
| Browserbase MCP | Managed sessions, scaling |

Use **prism-sandbox** rules even on cloud: no auto-login, no auto-pay.

## Prism Browser + MCP together

```
┌─────────────────────────────────────────┐
│  Cursor Agent                           │
│  Skills: persona + env labels + safety  │
└──────────────┬──────────────────────────┘
               │
     ┌─────────┴─────────┐
     ▼                   ▼
┌─────────────┐   ┌──────────────────┐
│ Prism Plugin│   │ MCP (optional)   │
│ themes/new  │   │ CDP / IDE browser│
│ tab only    │   │ snapshot/click   │
└─────────────┘   └──────────────────┘
     │                   │
     └─────────┬─────────┘
               ▼
     Chromium (isolated profile)
```

## Non-goals

- Do not add MCP config that modifies Claw Chrom / Chrome desktop shortcuts
- Do not store API keys in browser localStorage on personal profiles
