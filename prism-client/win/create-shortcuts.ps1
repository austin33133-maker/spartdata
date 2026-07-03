$target = Join-Path $env:LOCALAPPDATA "Programs\PrismDevState"
$desktop = [Environment]::GetFolderPath("Desktop")
$startMenu = Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs"
$psExe = Join-Path $env:SystemRoot "System32\WindowsPowerShell\v1.0\powershell.exe"

$shell = New-Object -ComObject WScript.Shell

# Phase 1: Prism Browser (standalone)
$browserBat = Join-Path $target "PrismBrowser.bat"
$browserDesk = $shell.CreateShortcut((Join-Path $desktop "Prism Browser.lnk"))
$browserDesk.TargetPath = $browserBat
$browserDesk.WorkingDirectory = $target
$browserDesk.Description = "Prism Browser - standalone dev browser"
$browserDesk.Save()

$browserMenu = $shell.CreateShortcut((Join-Path $startMenu "Prism Browser.lnk"))
$browserMenu.TargetPath = $browserBat
$browserMenu.WorkingDirectory = $target
$browserMenu.Save()

# Setup client
$clientScript = Join-Path $target "PrismDevState.ps1"
$clientArgs = "-NoProfile -ExecutionPolicy Bypass -STA -File `"$clientScript`""

$clientDesk = $shell.CreateShortcut((Join-Path $desktop "Prism Dev State.lnk"))
$clientDesk.TargetPath = $psExe
$clientDesk.Arguments = $clientArgs
$clientDesk.WorkingDirectory = $target
$clientDesk.Description = "Prism setup client"
$clientDesk.Save()

Write-Host "Shortcuts: Prism Browser + Prism Dev State"
