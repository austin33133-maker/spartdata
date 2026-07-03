---
name: prism-sandbox
description: >-
  Secure isolated AI browser sandbox for agents: separate profile, no personal
  cookies, stop on login 2FA CAPTCHA, no submit pay delete without confirm,
  session audit log, wipe after use. Use for AI browser research, competitor
  analysis, untrusted sites, or secure browsing workflows.
---

# Prism Sandbox (Security Skill)

Agent uses **isolated sandbox only** — never the user's daily browser profile.

## Hard rules

1. **Profile:** `ai-sandbox` or `%LOCALAPPDATA%\PrismBrowser\profiles\ai-sandbox`
2. **Never** reuse personal/work profile cookies or tabs
3. **Stop** on: login form submit, 2FA, CAPTCHA, passkey, payment, delete confirm
4. **No** auto-fill passwords from conversation into forms
5. **Offer wipe** when session ends

## Launch isolated session (Windows)

```powershell
powershell -ExecutionPolicy Bypass -File scripts/launch-sandbox.ps1 -Url "https://example.com"
```

Or Prism Browser with separate profile — never `--user-data-dir` of daily Chrome.

## Audit log template

After multi-step browser work, output:

```markdown
## Browser audit
- **Profile:** ai-sandbox
- **Started:** [time]
- **URLs visited:** (ordered list)
- **Actions:** snapshot/click/fill only — list significant ones
- **Blockers:** none | login | captcha | ...
- **Sensitive data exposed:** none assumed
- **Wipe offered:** yes
```

## Browser automation in sandbox

Follow [references/browser-automation-loop.md](references/browser-automation-loop.md). MCP optional — see [references/mcp-setup.md](references/mcp-setup.md).

- Label every turn: `Environment: SANDBOX`
- PROD sites = read-only research only
- No "help me log in" unless user at keyboard

## Wipe sandbox

```powershell
powershell -ExecutionPolicy Bypass -File scripts/launch-sandbox.ps1 -Reset
```

Deletes `%LOCALAPPDATA%\PrismBrowser\profiles\ai-sandbox`.

## When to escalate to user

| Situation | Action |
|-----------|--------|
| Login required | Stop; user logs in manually in sandbox |
| CAPTCHA | Stop; no retry loops |
| Unexpected redirect to payment | Stop immediately |
| Download prompt | Ask before accepting |

## Brand browser safety

- Do not modify Claw Chrom / Chrome desktop shortcuts
- Do not write to Default profile
- Plugin optional; sandbox is profile isolation first

## Related skills

- **prism-dev-state** — trusted local dev (LOCAL)
- **prism-designer** — read-only design research
