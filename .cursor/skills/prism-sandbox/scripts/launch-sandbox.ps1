param(
    [string]$Url = "",
    [switch]$Reset
)

$ProfileRoot = Join-Path $env:LOCALAPPDATA "PrismBrowser\profiles\ai-sandbox"

if ($Reset -and (Test-Path $ProfileRoot)) {
    Remove-Item $ProfileRoot -Recurse -Force
    Write-Host "Sandbox wiped."
    exit 0
}

New-Item -ItemType Directory -Force -Path (Join-Path $ProfileRoot "Default") | Out-Null

$engine = @(
    (Join-Path $env:LOCALAPPDATA "ClawChrom\ClawChrom.exe"),
    "${env:ProgramFiles}\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $engine) { Write-Error "Chromium not found." }

$args = @(
    "--user-data-dir=$ProfileRoot",
    "--no-first-run",
    "--disable-sync",
    "--disable-notifications",
    "--mute-audio"
)
if ($Url) { $args += $Url }

Start-Process -FilePath $engine -ArgumentList $args
Write-Host "Sandbox launched: $ProfileRoot"
