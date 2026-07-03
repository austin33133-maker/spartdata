# Prism health check (OpenClaw `browser doctor` equivalent)
param(
    [switch]$Json
)

$ErrorActionPreference = "Continue"
$Root = Split-Path -Parent $PSScriptRoot
$Version = if (Test-Path (Join-Path $Root "VERSION")) {
    (Get-Content (Join-Path $Root "VERSION") -Raw).Trim()
} else { "unknown" }

$skills = @("prism-dev-state", "prism-designer", "prism-sandbox", "prism-ai-dev", "prism-ai-user")
$results = [System.Collections.Generic.List[object]]::new()

function Add-Check($name, $ok, $detail) {
    $results.Add([pscustomobject]@{ Check = $name; Ok = $ok; Detail = $detail })
}

foreach ($s in $skills) {
    $p = Join-Path $env:USERPROFILE ".cursor\skills\$s\SKILL.md"
    Add-Check "Skill: $s" (Test-Path $p) $p
}

$plugin = Join-Path $env:LOCALAPPDATA "PrismBrowser\plugin\manifest.json"
Add-Check "Plugin manifest" (Test-Path $plugin) $plugin

$profile = Join-Path $env:LOCALAPPDATA "PrismBrowser\browser\Default\Preferences"
Add-Check "Prism Browser profile" (Test-Path $profile) (Split-Path (Split-Path $profile))

$engines = @(
    (Join-Path $env:LOCALAPPDATA "ClawChrom\ClawChrom.exe"),
    "${env:ProgramFiles}\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles}\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ }
$engine = $engines | Select-Object -First 1
Add-Check "Chromium engine" ([bool]$engine) ($(if ($engine) { $engine } else { "none found" }))

$repoPlugin = Join-Path $Root "plugin\background.js"
$installedPlugin = Join-Path $env:LOCALAPPDATA "PrismBrowser\plugin\background.js"
$energyOk = $false
if ((Test-Path $repoPlugin) -and (Test-Path $installedPlugin)) {
    $energyOk = (Select-String -Path $installedPlugin -Pattern "energy:" -Quiet)
}
Add-Check "Plugin has Energy preset" $energyOk "background.js"

$mcpPath = Join-Path $env:USERPROFILE ".cursor\mcp.json"
$mcpOk = $false
if (Test-Path $mcpPath) {
    try {
        $mcp = Get-Content $mcpPath -Raw | ConvertFrom-Json
        $mcpOk = [bool]$mcp.mcpServers.PSObject.Properties["chrome-devtools"]
    } catch { $mcpOk = $false }
}
Add-Check "MCP chrome-devtools (optional)" $mcpOk $(if ($mcpOk) { "configured" } else { "not configured — see mcp/cursor.mcp.json.example" })

$client = Join-Path $env:LOCALAPPDATA "Programs\PrismDevState\PrismBrowser.bat"
Add-Check "Windows client (optional)" (Test-Path $client) $client

$themes = (Get-ChildItem (Join-Path $Root "themes\*.prism-theme.json") -ErrorAction SilentlyContinue).Count
Add-Check "Theme JSON files" ($themes -ge 9) "$themes in repo"

$allRequired = $results | Where-Object { $_.Check -notmatch "optional" }
$pass = ($allRequired | Where-Object { -not $_.Ok }).Count -eq 0

if ($Json) {
    @{ version = $Version; pass = $pass; checks = $results } | ConvertTo-Json -Depth 4
} else {
    Write-Host ""
    Write-Host "Prism Doctor v$Version" -ForegroundColor Cyan
    Write-Host ("=" * 50)
    foreach ($r in $results) {
        $icon = if ($r.Ok) { "[OK]" } else { "[!!]" }
        $color = if ($r.Ok) { "Green" } else { "Yellow" }
        Write-Host "$icon $($r.Check)" -ForegroundColor $color
        if ($r.Detail) { Write-Host "     $($r.Detail)" -ForegroundColor DarkGray }
    }
    Write-Host ""
    if ($pass) {
        Write-Host "Result: PASS (required checks)" -ForegroundColor Green
    } else {
        Write-Host "Result: NEEDS ATTENTION — run install.ps1" -ForegroundColor Yellow
    }
}

if (-not $pass) { exit 1 }
