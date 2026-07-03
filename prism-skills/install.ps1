# Install Prism Browser Skills to Cursor + plugin folder

$ErrorActionPreference = "Stop"

$Root = $PSScriptRoot

$SkillsSrc = Join-Path $Root "skills"

$SkillsDst = Join-Path $env:USERPROFILE ".cursor\skills"

$PluginDst = Join-Path $env:LOCALAPPDATA "PrismBrowser\plugin"

$PluginSrc = Join-Path $Root "plugin"

$SharedRefs = Join-Path $Root "shared\references"

$PrismScripts = Join-Path $env:LOCALAPPDATA "PrismBrowser\scripts"



Get-ChildItem $SkillsSrc -Directory | ForEach-Object {

    $dest = Join-Path $SkillsDst $_.Name

    if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }

    Copy-Item $_.FullName $dest -Recurse -Force



    $refDest = Join-Path $dest "references"

    New-Item -ItemType Directory -Force -Path $refDest | Out-Null

    if (Test-Path $SharedRefs) {

        Copy-Item "$SharedRefs\*" $refDest -Force

    }

    Write-Host "  Skill: $($_.Name) -> $dest"

}



if (Test-Path $PluginSrc) {

    if (Test-Path $PluginDst) { Remove-Item $PluginDst -Recurse -Force }

    Copy-Item $PluginSrc $PluginDst -Recurse -Force

    Write-Host "  Plugin -> $PluginDst"

}



$themesSrc = Join-Path $Root "themes"

if (Test-Path $themesSrc) {

    foreach ($skill in @("prism-designer", "prism-ai-user")) {

        $dest = Join-Path $SkillsDst "$skill\themes"

        New-Item -ItemType Directory -Force -Path $dest | Out-Null

        Copy-Item "$themesSrc\*" $dest -Force

        Write-Host "  Themes -> $dest"

    }

}



New-Item -ItemType Directory -Force -Path (Join-Path $SkillsDst "prism-sandbox\scripts") | Out-Null

Copy-Item (Join-Path $Root "scripts\launch-sandbox.ps1") (Join-Path $SkillsDst "prism-sandbox\scripts\launch-sandbox.ps1") -Force



New-Item -ItemType Directory -Force -Path $PrismScripts | Out-Null

foreach ($script in @("prism-doctor.ps1", "prism-skills-get.ps1", "launch-sandbox.ps1")) {

    Copy-Item (Join-Path $Root "scripts\$script") (Join-Path $PrismScripts $script) -Force

}

Write-Host "  Scripts -> $PrismScripts"



$mcpExample = Join-Path $Root "mcp\cursor.mcp.json.example"

if (Test-Path $mcpExample) {

    Write-Host "  MCP example: $mcpExample"

    Write-Host "    Merge into %USERPROFILE%\.cursor\mcp.json for Chrome DevTools MCP"

}



$syncBundle = Join-Path $Root "scripts\sync-bundle.ps1"

if (Test-Path $syncBundle) {

    & $syncBundle

}



Write-Host ""

Write-Host "Prism v$((Get-Content (Join-Path $Root 'VERSION') -Raw).Trim()) installed." -ForegroundColor Cyan

Write-Host "Doctor:  powershell -File `"$PrismScripts\prism-doctor.ps1`"" -ForegroundColor DarkGray

Write-Host "Skills:  prism-dev-state | prism-designer | prism-ai-dev | prism-ai-user | prism-sandbox" -ForegroundColor Green

Write-Host "Plugin:  chrome://extensions -> Load unpacked -> $PluginDst"

