$ErrorActionPreference = "Stop"
$client = Split-Path $PSScriptRoot -Parent
$skill = Join-Path $env:USERPROFILE ".cursor\skills\prism-browser"
$bundle = Join-Path $client "bundle"

if (-not (Test-Path $skill)) { Write-Error "Skill not found: $skill" }

if (Test-Path $bundle) { Remove-Item $bundle -Recurse -Force }
New-Item -ItemType Directory -Force -Path (Join-Path $bundle "plugin"), (Join-Path $bundle "skill") | Out-Null

Copy-Item (Join-Path $skill "plugin\*") (Join-Path $bundle "plugin") -Recurse -Force
Copy-Item (Join-Path $skill "*") (Join-Path $bundle "skill") -Recurse -Force -Exclude "plugin"

Write-Host "Bundle ready: $bundle"
