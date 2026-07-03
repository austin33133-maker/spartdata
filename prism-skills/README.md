# Prism Browser Skills



**Five personas, one Chromium engine** — Skill for AI, Plugin for desktop, MCP optional.



| Persona | Skill | Theme default |

|---------|-------|---------------|

| **Programmer** | `prism-dev-state` | Linear |

| **Designer** | `prism-designer` | Figma / Monocle |

| **AI Developer** | `prism-ai-dev` | Linear |

| **AI User** | `prism-ai-user` | **Energy** (Play Your Energy) |

| **Security** | `prism-sandbox` | (any, isolated profile) |



## Quick install



```powershell

powershell -ExecutionPolicy Bypass -File install.ps1

powershell -ExecutionPolicy Bypass -File scripts/prism-doctor.ps1

```



## Phase 2 (MCP + GitHub-ready)



Architecture: [docs/PHASE2-ARCHITECTURE.md](docs/PHASE2-ARCHITECTURE.md)



| Tool | Purpose |

|------|---------|

| `scripts/prism-doctor.ps1` | Health check (skills, plugin, engine, profile) |

| `scripts/prism-skills-get.ps1` | Dynamic skill read from repo (`-List`, `-Name`, `-All`) |

| `scripts/sync-bundle.ps1` | Sync plugin → `prism-client/win/bundle` |

| `mcp/cursor.mcp.json.example` | Chrome DevTools MCP for Cursor |



### Optional MCP setup



Merge `mcp/cursor.mcp.json.example` into `%USERPROFILE%\.cursor\mcp.json`, restart Cursor, enable **chrome-devtools** in MCP settings.



Skills teach persona + safety; MCP provides automation. See [shared/references/mcp-setup.md](shared/references/mcp-setup.md).



## Skills



| Skill | Who | Core value |

|-------|-----|------------|

| [prism-dev-state](skills/prism-dev-state/) | Full-stack dev | LOCAL/PROD, Spart routes, MCP loop |

| [prism-designer](skills/prism-designer/) | UI/UX designer | 10 color systems, WCAG |

| [prism-ai-dev](skills/prism-ai-dev/) | Agent/MCP builder | Keys, tokens, injection guard |

| [prism-ai-user](skills/prism-ai-user/) | Everyday AI user | Safe shortcuts, plain language |

| [prism-sandbox](skills/prism-sandbox/) | Everyone using AI browse | Isolated profile, audit |



Shared references (installed into each skill): `browser-automation-loop`, `mcp-setup`, `troubleshooting`.



## Themes



Designer: Linear · Figma · Stripe · Monocle · Vercel · Aesop · Arena · Apple · Midnight  

AI User: **Energy** (#FF2D95 / #00D4FF / #1A0A2E)



## Surfaces



| Layer | Form |

|-------|------|

| AI | Skill → Cursor / ClawHub |

| Automation | MCP (optional) → Chrome DevTools / IDE browser |

| Desktop | Plugin → any Chromium |

| Standalone | Prism Browser → `prism-client/win/Install.bat` |



## Non-goals



No hijacking brand browsers. No auto-login. No auto-pay.



MIT


