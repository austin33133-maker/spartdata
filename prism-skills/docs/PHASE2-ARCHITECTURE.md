# Prism Browser — Phase 2 Architecture

> Benchmark: [OpenClaw browser](https://github.com/openclaw/openclaw) + [Vercel agent-browser](https://github.com/vercel-labs/agent-browser)  
> Version: see [VERSION](../VERSION)

## Positioning

Prism is **not** a browser automation framework. It is a **persona + experience layer** on Chromium:

| Layer | Responsibility | Comparable project |
|-------|----------------|-------------------|
| **L0 Engine** | Chrome / Edge / Claw Chrom | OpenClaw auto-detect |
| **L1 Skills** | 5 personas, env labels, safety | OpenClaw `browser-automation` (1 skill) |
| **L2 MCP** (optional) | snapshot / click / CDP | Chrome DevTools MCP, agent-browser |
| **L3 Plugin** (optional) | themes, new tab, Dev State UI | — (Prism unique) |
| **L4 Client** (optional) | Windows standalone installer | OpenClaw CLI (no Win GUI) |

**Differentiation:** multi-persona Skills, designer WCAG presets, Energy theme, opt-in plugin, no shortcut hijacking.

---

## Architecture diagram

```
                    ┌──────────────────────────────────────┐
                    │           Cursor / ClawHub Agent      │
                    └─────────────────┬────────────────────┘
                                      │
          ┌───────────────────────────┼───────────────────────────┐
          │                           │                           │
          ▼                           ▼                           ▼
   ┌─────────────┐            ┌─────────────┐            ┌─────────────┐
   │ prism-dev-  │            │ prism-      │            │ prism-      │
   │ state       │            │ designer    │            │ sandbox     │
   │ (+ ai-dev,  │            │             │            │             │
   │  ai-user)   │            │             │            │             │
   └──────┬──────┘            └──────┬──────┘            └──────┬──────┘
          │                        │                          │
          └────────────────────────┼──────────────────────────┘
                                   │
                    shared/references/  (browser loop, MCP, troubleshoot)
                                   │
          ┌────────────────────────┼────────────────────────┐
          ▼                        ▼                        ▼
   ┌─────────────┐         ┌─────────────┐         ┌─────────────┐
   │ prism-      │         │ MCP layer   │         │ Plugin MV3  │
   │ skills-get  │         │ (optional)  │         │ (optional)  │
   │ prism-doctor│         │ CDP / IDE   │         │ theme/newtab│
   └─────────────┘         └──────┬──────┘         └──────┬──────┘
                                    │                       │
                                    └───────────┬───────────┘
                                                ▼
                              Chromium (--user-data-dir isolated)
```

---

## Skill directory standard (GitHub-ready)

Each persona skill follows [agentskills.io](https://agentskills.io) layout:

```
skills/<name>/
  SKILL.md              # frontmatter + persona workflow
  references/           # copied from shared/ + skill-specific
    browser-automation-loop.md
    mcp-setup.md
    troubleshooting.md
  routes.md | ...       # optional domain docs
  themes/               # designer / ai-user only (from install.ps1)
  scripts/              # sandbox only (launch-sandbox.ps1)
```

### Dynamic version sync (agent-browser pattern)

Installed copies in `~/.cursor/skills/` can go stale. Agents and users run:

```powershell
# From cloned repo
powershell -File scripts/prism-skills-get.ps1 -List
powershell -File scripts/prism-skills-get.ps1 -Name prism-dev-state

# Full refresh
powershell -File install.ps1
```

Future: thin stub in `~/.cursor/skills/` that points to repo path via env `PRISM_SKILLS_ROOT`.

---

## Browser automation contract (from OpenClaw)

All skills that touch the browser inherit [shared/references/browser-automation-loop.md](../shared/references/browser-automation-loop.md):

1. **Status first** — `prism-doctor.ps1` or tab list
2. **Stable tabs** — label task tabs; keep refs on same tab
3. **Snapshot before act** — resnapshot after DOM change
4. **Manual blockers** — login / 2FA / CAPTCHA / pay → stop
5. **Profile isolation** — sandbox ≠ dev ≠ daily Chrome

---

## MCP integration (Phase 2)

| Backend | Config | Best for |
|---------|--------|----------|
| Cursor IDE Browser | built-in | In-IDE UI smoke tests |
| Chrome DevTools MCP | [mcp/cursor.mcp.json.example](../mcp/cursor.mcp.json.example) | Real Chrome, DevTools |
| Browserless / Browserbase | user-provided | Headless cloud |

Skills teach **when** to use MCP; MCP servers provide **how**.

---

## Plugin vs automation (separation of concerns)

| Concern | Owner |
|---------|-------|
| Visual theme, new tab, Dev State toggle | Plugin only |
| Click, type, navigate, scrape | MCP / CLI only |
| Environment labels, PROD read-only | Skills only |
| Profile path | Client scripts + Skills |

Plugin **must not** inject automation hooks into third-party pages.

---

## Windows client (Phase 1 → 2 bridge)

| Artifact | Role |
|----------|------|
| `prism-client/win/Install.bat` | Standalone browser + shortcuts |
| `prism-client/win/bundle/plugin` | Offline copy; **sync via `sync-bundle.ps1`** |
| `prism-skills/install.ps1` | Source of truth for Skills + plugin |

Phase 2 GUI change: "Export Skill" → runs `install.ps1` (5 skills), not legacy `prism-browser` single skill.

---

## Release checklist (GitHub)

- [ ] `VERSION` bumped
- [ ] `install.ps1` tested on clean machine
- [ ] `prism-doctor.ps1` all green
- [ ] `sync-bundle.ps1` run before tagging client
- [ ] README lists MCP optional setup
- [ ] No secrets in repo
- [ ] ClawHub / marketplace metadata (name, 5 skill descriptions)

---

## Roadmap

| Milestone | Deliverable |
|-----------|-------------|
| **2.1** (now) | Architecture doc, doctor, skills-get, shared refs, bundle sync |
| **2.2** | `PRISM_SKILLS_ROOT` stub skills; ClawHub publish |
| **2.3** | Optional WebBridge-style local bridge (if MCP insufficient) |
| **3.0** | Unified `prism` CLI (`doctor`, `launch`, `sandbox`, `skills get`) |

---

## What we deliberately do not build

- Fork Chromium
- Hijack Claw Chrom / Chrome shortcuts
- Auto-login / auto-pay
- Compete with Browser Use on agent benchmarks (integrate instead)
