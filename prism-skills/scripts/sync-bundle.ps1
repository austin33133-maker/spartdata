# Sync prism-skills into prism-client/win/bundle (offline install pack)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$ClientRoot = Join-Path (Split-Path -Parent $Root) "prism-client\win"
$BundleRoot = Join-Path $ClientRoot "bundle"
$BundlePlugin = Join-Path $BundleRoot "plugin"
$BundlePack = Join-Path $BundleRoot "prism-skills"
$PluginSrc = Join-Path $Root "plugin"

if (-not (Test-Path $ClientRoot)) {
    Write-Host "Skip bundle sync (dev client not found at $ClientRoot)" -ForegroundColor DarkGray
    exit 0
}

# Plugin
if (Test-Path $BundlePlugin) { Remove-Item $BundlePlugin -Recurse -Force }
Copy-Item $PluginSrc $BundlePlugin -Recurse -Force

# Portable skills pack for Win client Phase 2 button
if (Test-Path $BundlePack) { Remove-Item $BundlePack -Recurse -Force }
New-Item -ItemType Directory -Force -Path $BundlePack | Out-Null
foreach ($item in @("skills", "shared", "themes", "mcp", "scripts", "docs")) {
    $src = Join-Path $Root $item
    if (Test-Path $src) { Copy-Item $src (Join-Path $BundlePack $item) -Recurse -Force }
}
Copy-Item (Join-Path $Root "install.ps1") $BundlePack -Force
Copy-Item (Join-Path $Root "VERSION") $BundlePack -Force
Copy-Item (Join-Path $Root "README.md") $BundlePack -Force

# Remove legacy single-skill bundle (pre Phase 2)
$legacySkill = Join-Path $BundleRoot "skill"
if (Test-Path $legacySkill) { Remove-Item $legacySkill -Recurse -Force }

Write-Host "Synced plugin      -> $BundlePlugin" -ForegroundColor Green
Write-Host "Synced skills pack -> $BundlePack" -ForegroundColor Green
