# Spart Data Web — Windows deploy (robocopy staging avoids locked showcase PNGs)
param(
    [Parameter(Mandatory = $true)]
    [string]$ServerIP,
    [string]$User = "ubuntu",
    [string]$PemPath = "$env:USERPROFILE\.ssh\SpartData.pem",
    [string]$RemoteArchive = "/tmp/spartdata-web.tgz"
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path $PSScriptRoot -Parent
Set-Location $ProjectRoot

$Stage = Join-Path $env:TEMP ("spartdata-stage-" + [guid]::NewGuid().ToString("N"))
$Archive = Join-Path $env:TEMP "spartdata-web.tgz"
Write-Host "==> Stage project to $Stage" -ForegroundColor Cyan

New-Item -ItemType Directory -Force -Path $Stage | Out-Null
robocopy $ProjectRoot $Stage /MIR /XD node_modules .next .git /NFL /NDL /NJH /NJS /nc /ns /np | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy failed with exit code $LASTEXITCODE" }

if (-not (Get-Command tar -ErrorAction SilentlyContinue)) {
    Write-Host "tar not found — install Git for Windows" -ForegroundColor Red
    exit 1
}

Write-Host "==> Create archive" -ForegroundColor Cyan
Push-Location $Stage
tar -czf $Archive .
Pop-Location
Remove-Item $Stage -Recurse -Force -ErrorAction SilentlyContinue

$sshArgs = @("-i", $PemPath, "-o", "StrictHostKeyChecking=no")
Write-Host "==> Upload to ${User}@${ServerIP}:${RemoteArchive}" -ForegroundColor Cyan
scp @sshArgs $Archive "${User}@${ServerIP}:${RemoteArchive}"

Write-Host "==> Remote install" -ForegroundColor Cyan
ssh @sshArgs "${User}@${ServerIP}" "bash /opt/spartdata-web/deploy/remote-install-web.sh $RemoteArchive 2>/dev/null || (sudo mkdir -p /opt/spartdata-web && sudo chown ubuntu:ubuntu /opt/spartdata-web && bash -s <<'BOOT'
set -e
ARCH='$RemoteArchive'
ST=`$(mktemp -d)
tar -xzf `$ARCH -C `$ST
SRC=`$ST
[ -f `$ST/spartdata-web/package.json ] && SRC=`$ST/spartdata-web
rsync -a `$SRC/ /opt/spartdata-web/
rm -rf `$ST
bash /opt/spartdata-web/deploy/remote-install-web.sh `$ARCH
BOOT
)"

Remove-Item $Archive -ErrorAction SilentlyContinue
Write-Host "==> Done: https://www.spartdata.com (Ctrl+Shift+R hard refresh)" -ForegroundColor Green
