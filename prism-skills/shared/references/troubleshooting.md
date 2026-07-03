# Prism troubleshooting

Run health check first:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/prism-doctor.ps1
```

## Skills not appearing in Cursor

1. Confirm install: `%USERPROFILE%\.cursor\skills\prism-dev-state\SKILL.md` exists
2. Restart Cursor (skills load at startup)
3. Re-run `install.ps1` from repo root
4. In chat: `@prism-dev-state` or describe task matching skill `description`

## Plugin / theme not applied

1. Open `chrome://extensions` in **Prism Browser** (not daily Chrome unless intended)
2. Load unpacked: `%LOCALAPPDATA%\PrismBrowser\plugin`
3. Re-run `install.ps1` — it replaces plugin from repo `plugin/`
4. **Do not** use Win client's "Install built-in extension only" until bundle is synced
   (`scripts/sync-bundle.ps1`)

## Wrong or stale skill content

Use dynamic read from repo (agent-browser pattern):

```powershell
powershell -File scripts/prism-skills-get.ps1 -Name prism-dev-state
powershell -File scripts/prism-skills-get.ps1 -List
```

Re-install copies latest files:

```powershell
powershell -File install.ps1
```

## Browser won't launch

| Symptom | Fix |
|---------|-----|
| No Chromium engine | Install Chrome, Edge, or Claw Chrom |
| Profile corrupt | Reset via Prism Dev State GUI or delete `%LOCALAPPDATA%\PrismBrowser\browser` |
| Extension load error | Check `manifest.json` in plugin folder; reload extension |

## MCP tools missing

1. Check `%USERPROFILE%\.cursor\mcp.json` for `chrome-devtools` block
2. Cursor Settings → MCP → toggle server on
3. See [mcp-setup.md](mcp-setup.md)

## Sandbox won't wipe

```powershell
powershell -File scripts/launch-sandbox.ps1 -Reset
```

Close all Chrome windows using the sandbox profile first.

## Claw Chrom / daily Chrome conflict

Prism must **never** change another browser's shortcut or Default profile.
If daily Chrome behaves oddly, Prism is not the cause unless you manually
loaded the plugin there — remove extension from that profile.
