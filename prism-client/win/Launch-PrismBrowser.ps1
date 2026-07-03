# Launch Prism Browser - Phase 1 standalone product
param([string]$Url = "")

$ErrorActionPreference = "Stop"
$ScriptRoot = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$ProfileRoot = Join-Path $env:LOCALAPPDATA "PrismBrowser\browser"
$PluginRoot = Join-Path $env:LOCALAPPDATA "PrismBrowser\plugin"
$BundlePlugin = Join-Path $ScriptRoot "bundle\plugin"

function Find-Engine {
    @(
        (Join-Path $env:LOCALAPPDATA "ClawChrom\ClawChrom.exe"),
        "${env:ProgramFiles}\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles}\Microsoft\Edge\Application\msedge.exe"
    ) | Where-Object { Test-Path $_ } | Select-Object -First 1
}

function Ensure-Plugin {
    if (-not (Test-Path (Join-Path $PluginRoot "manifest.json"))) {
        if (-not (Test-Path $BundlePlugin)) { throw "Plugin bundle missing: $BundlePlugin" }
        New-Item -ItemType Directory -Force -Path $PluginRoot | Out-Null
        Copy-Item "$BundlePlugin\*" $PluginRoot -Recurse -Force
    }
}

$engine = Find-Engine
if (-not $engine) { throw "No Chromium engine found. Install Claw Chrom or Chrome." }

& (Join-Path $ScriptRoot "Init-PrismBrowserProfile.ps1") -ProfileRoot $ProfileRoot -AssetsRoot (Join-Path $ScriptRoot "browser") | Out-Null
Ensure-Plugin

$args = @(
    "--user-data-dir=$ProfileRoot"
    "--force-dark-mode"
    "--no-first-run"
    "--disable-sync"
    "--disable-background-networking"
    "--load-extension=$PluginRoot"
    "--bookmark-bar"
)

if ($Url) { $args += $Url }

Start-Process -FilePath $engine -ArgumentList $args
