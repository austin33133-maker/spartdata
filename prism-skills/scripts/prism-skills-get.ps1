# Output skill content from repo (agent-browser `skills get` pattern)
param(
    [string]$Name = "",
    [switch]$List,
    [switch]$All
)

$Root = Split-Path -Parent $PSScriptRoot
$SkillsRoot = Join-Path $Root "skills"
$Version = if (Test-Path (Join-Path $Root "VERSION")) {
    (Get-Content (Join-Path $Root "VERSION") -Raw).Trim()
} else { "unknown" }

function Get-SkillMeta($dir) {
    $skillMd = Join-Path $dir "SKILL.md"
    if (-not (Test-Path $skillMd)) { return $null }
    $content = Get-Content $skillMd -Raw
    $name = if ($content -match '(?m)^name:\s*(.+)$') { $Matches[1].Trim() } else { Split-Path $dir -Leaf }
    $desc = if ($content -match '(?ms)^description:\s*>-\s*\r?\n((?:\s+.+\r?\n?)+)') {
        ($Matches[1] -replace '(?m)^\s+', ' ' -replace '\s+', ' ').Trim()
    } elseif ($content -match '(?m)^description:\s*(.+)$') {
        $Matches[1].Trim()
    } else { "" }
    [pscustomobject]@{ Name = $name; Path = $dir; Description = $desc }
}

$dirs = Get-ChildItem $SkillsRoot -Directory | Sort-Object Name

if ($List) {
    Write-Output "# Prism Skills v$Version"
    foreach ($d in $dirs) {
        $m = Get-SkillMeta $d.FullName
        if ($m) { Write-Output "- $($m.Name): $($m.Description)" }
    }
    exit 0
}

if ($All) {
    foreach ($d in $dirs) {
        $m = Get-SkillMeta $d.FullName
        if (-not $m) { continue }
        Write-Output ""
        Write-Output ("=" * 60)
        Write-Output "# $($m.Name)"
        Write-Output ("=" * 60)
        Get-Content (Join-Path $d.FullName "SKILL.md") -Raw
    }
    exit 0
}

if (-not $Name) {
    Write-Error "Use -List, -All, or -Name <skill-name>"
    exit 1
}

$target = $dirs | Where-Object { $_.Name -eq $Name -or (Get-SkillMeta $_.FullName).Name -eq $Name } | Select-Object -First 1
if (-not $target) {
    Write-Error "Skill not found: $Name. Run with -List."
    exit 1
}

Write-Output "# Source: $($target.FullName) (Prism v$Version)"
Get-Content (Join-Path $target.FullName "SKILL.md") -Raw

$refs = Join-Path $target.FullName "references"
if (Test-Path $refs) {
    Get-ChildItem $refs -File | ForEach-Object {
        Write-Output ""
        Write-Output "---"
        Write-Output "# Reference: $($_.Name)"
        Get-Content $_.FullName -Raw
    }
}
