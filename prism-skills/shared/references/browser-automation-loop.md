# Browser automation loop (OpenClaw-aligned)

Use this loop for any multi-step browser work in Cursor. Adapted from
[OpenClaw browser-automation](https://github.com/openclaw/openclaw/blob/main/extensions/browser/skills/browser-automation/SKILL.md).

## Before acting

1. State environment: `LOCAL` | `STAGING` | `PROD` | `SANDBOX` | `SENSITIVE`
2. List tabs (`browser_tabs` or `openclaw browser tabs`)
3. Open task tab with a **label** when the tool supports it
4. Keep actions on the **same tab** — refs go stale across tabs

## Read → act → verify

```
snapshot → act (click/type/fill) → resnapshot if DOM changed
```

- Always snapshot **before** the first action on a page
- Resnapshot after navigation, modal open, form submit, or failed ref
- One stale-ref retry max; then report blocker

## Manual blockers (stop immediately)

Do not guess through:

- Login / OAuth / 2FA / passkey
- CAPTCHA
- Payment / checkout
- Delete / irreversible confirm
- Camera / microphone permission prompts

Report: URL, visible blocker, what the user must do at keyboard.

## Profile selection

| Task | Profile |
|------|---------|
| Spart local dev | Prism Browser `%LOCALAPPDATA%\PrismBrowser\browser` |
| Untrusted / AI research | `ai-sandbox` via `launch-sandbox.ps1` |
| Existing signed-in Chrome | Chrome DevTools MCP `user` profile (opt-in only) |
| Headless scrape | Browserless MCP or `web_fetch` for static HTML |

## Token discipline

- Prefer **snapshot** over screenshot for action planning
- Screenshot only for visual proof or layout bugs
- Stop after **4 failed actions**; summarize and ask user

## Audit (sandbox / multi-URL sessions)

See `prism-sandbox` audit template. Offer wipe when done.
