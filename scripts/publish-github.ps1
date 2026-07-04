# One-time GitHub publish for spartdata-web (MIT, austin33133@gmail.com)
# Prereq: GitHub account linked to austin33133@gmail.com
param(
  [string]$GhExe = "$env:TEMP\gh-cli\bin\gh.exe",
  [string]$RepoName = "spartdata-web",
  [ValidateSet("public", "private")]
  [string]$Visibility = "public"
)

$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

if (-not (Test-Path $GhExe)) {
  Write-Host "Downloading GitHub CLI..."
  $zip = "$env:TEMP\gh.zip"
  $dir = "$env:TEMP\gh-cli"
  Invoke-WebRequest -Uri "https://github.com/cli/cli/releases/download/v2.69.0/gh_2.69.0_windows_amd64.zip" -OutFile $zip -UseBasicParsing
  Expand-Archive -Path $zip -DestinationPath $dir -Force
  $GhExe = "$dir\bin\gh.exe"
}

$authOk = $false
& $GhExe auth status *>$null
if ($LASTEXITCODE -eq 0) { $authOk = $true }

if (-not $authOk) {
  Write-Host "Log in to GitHub (browser opens). Use account for austin33133@gmail.com"
  & $GhExe auth login -h github.com -p https -w
}

Write-Host "Creating repo $RepoName ($Visibility) and pushing main..."
& $GhExe repo create $RepoName --$Visibility --source=. --remote=origin --push --description "Spart Agent Skills + web — MIT, original prompts (austin33133@gmail.com)"

Write-Host "Done. Set README repository URL to:"
& $GhExe repo view --json url -q .url
