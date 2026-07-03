# Prism Dev State - Setup Client (Phase 1: own browser first)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$AppVersion = "2.1.0"
$ScriptRoot = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$ProfileRoot = Join-Path $env:LOCALAPPDATA "PrismBrowser\browser"
$PluginDest = Join-Path $env:LOCALAPPDATA "PrismBrowser\plugin"
$BundleRoot = Join-Path $ScriptRoot "bundle"
$SkillsPack = Join-Path $BundleRoot "prism-skills\install.ps1"
$SkillNames = @("prism-dev-state", "prism-designer", "prism-sandbox", "prism-ai-dev", "prism-ai-user")

function Copy-Tree($src, $dest) {
    if (-not (Test-Path $src)) { throw "Missing: $src" }
    if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    Copy-Item "$src\*" $dest -Recurse -Force
}

function New-PluginIcons($pluginDir) {
    $iconDir = Join-Path $pluginDir "icons"
    New-Item -ItemType Directory -Force -Path $iconDir | Out-Null
    foreach ($size in @(16, 48, 128)) {
        $bmp = New-Object System.Drawing.Bitmap $size, $size
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        $g.Clear([System.Drawing.Color]::FromArgb(99, 102, 241))
        $bmp.Save((Join-Path $iconDir "icon$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
        $g.Dispose(); $bmp.Dispose()
    }
}

function Find-Engine {
    @(
        (Join-Path $env:LOCALAPPDATA "ClawChrom\ClawChrom.exe"),
        "${env:ProgramFiles}\Google\Chrome\Application\chrome.exe"
    ) | Where-Object { Test-Path $_ } | Select-Object -First 1
}

function Test-AllSkills {
    $skillsRoot = Join-Path $env:USERPROFILE ".cursor\skills"
    ($SkillNames | ForEach-Object { Test-Path (Join-Path $skillsRoot "$_\SKILL.md") } | Where-Object { -not $_ }).Count -eq 0
}

function Get-Status {
    [pscustomobject]@{
        BrowserProfile = Test-Path (Join-Path $ProfileRoot "Default\Preferences")
        Plugin = Test-Path (Join-Path $PluginDest "manifest.json")
        Skill = Test-AllSkills
        Engine = [bool](Find-Engine)
    }
}

function Format-YesNo($ok, $yes, $no) { if ($ok) { $yes } else { $no } }

$form = New-Object System.Windows.Forms.Form
$form.Text = "Prism Dev State v$AppVersion"
$form.Size = New-Object System.Drawing.Size(500, 620)
$form.StartPosition = "CenterScreen"
$form.FormBorderStyle = "FixedDialog"
$form.MaximizeBox = $false
$form.BackColor = [System.Drawing.Color]::FromArgb(15, 15, 18)
$form.ForeColor = [System.Drawing.Color]::White

$fontTitle = New-Object System.Drawing.Font @("Segoe UI", 16, [System.Drawing.FontStyle]::Bold)
$fontSub = New-Object System.Drawing.Font @("Segoe UI", 9)
$fontSmall = New-Object System.Drawing.Font @("Segoe UI", 8)

$title = New-Object System.Windows.Forms.Label
$title.Text = "Prism Browser"
$title.Font = $fontTitle
$title.ForeColor = [System.Drawing.Color]::FromArgb(129, 140, 248)
$title.Location = New-Object System.Drawing.Point(24, 20)
$title.AutoSize = $true
$form.Controls.Add($title)

$sub = New-Object System.Windows.Forms.Label
$sub.Text = "Phase 1: Standalone browser  |  Phase 2: Skill + Plugin"
$sub.Font = $fontSub
$sub.ForeColor = [System.Drawing.Color]::FromArgb(161, 161, 170)
$sub.Location = New-Object System.Drawing.Point(24, 52)
$sub.Size = New-Object System.Drawing.Size(440, 36)
$form.Controls.Add($sub)

$statusBox = New-Object System.Windows.Forms.GroupBox
$statusBox.Text = " Status "
$statusBox.ForeColor = [System.Drawing.Color]::FromArgb(161, 161, 170)
$statusBox.Location = New-Object System.Drawing.Point(24, 96)
$statusBox.Size = New-Object System.Drawing.Size(440, 120)
$form.Controls.Add($statusBox)

$lblEngine = New-Object System.Windows.Forms.Label
$lblEngine.Location = New-Object System.Drawing.Point(16, 24)
$lblEngine.Size = New-Object System.Drawing.Size(400, 20)
$statusBox.Controls.Add($lblEngine)

$lblProfile = New-Object System.Windows.Forms.Label
$lblProfile.Location = New-Object System.Drawing.Point(16, 48)
$lblProfile.Size = New-Object System.Drawing.Size(400, 20)
$statusBox.Controls.Add($lblProfile)

$lblPlugin = New-Object System.Windows.Forms.Label
$lblPlugin.Location = New-Object System.Drawing.Point(16, 72)
$lblPlugin.Size = New-Object System.Drawing.Size(400, 20)
$statusBox.Controls.Add($lblPlugin)

$lblSkill = New-Object System.Windows.Forms.Label
$lblSkill.Location = New-Object System.Drawing.Point(16, 96)
$lblSkill.Size = New-Object System.Drawing.Size(400, 20)
$statusBox.Controls.Add($lblSkill)

$toast = New-Object System.Windows.Forms.Label
$toast.Location = New-Object System.Drawing.Point(24, 228)
$toast.Size = New-Object System.Drawing.Size(440, 24)
$toast.Font = New-Object System.Drawing.Font @("Segoe UI", 9, [System.Drawing.FontStyle]::Bold)
$toast.ForeColor = [System.Drawing.Color]::FromArgb(34, 197, 94)
$form.Controls.Add($toast)

$colorOk = [System.Drawing.Color]::FromArgb(34, 197, 94)
$colorErr = [System.Drawing.Color]::FromArgb(248, 113, 113)

function Show-Toast($msg, $color) { $toast.Text = $msg; $toast.ForeColor = $color }

function Update-Status {
    $s = Get-Status
    $lblEngine.Text = "Chromium engine: " + (Format-YesNo $s.Engine "Ready" "Not found")
    $lblProfile.Text = "Prism Browser profile: " + (Format-YesNo $s.BrowserProfile "Ready" "Not init")
    $lblPlugin.Text = "Built-in extension: " + (Format-YesNo $s.Plugin "Ready" "Not installed")
    $lblSkill.Text = "Skills x5 (Phase 2): " + (Format-YesNo $s.Skill "Installed" "Not yet")
}

function New-Btn($text, $y, $primary) {
    $b = New-Object System.Windows.Forms.Button
    $b.Text = $text
    $b.Location = New-Object System.Drawing.Point(24, $y)
    $b.Size = New-Object System.Drawing.Size(440, 38)
    $b.FlatStyle = "Flat"
    $b.ForeColor = [System.Drawing.Color]::White
    if ($primary) {
        $b.BackColor = [System.Drawing.Color]::FromArgb(99, 102, 241)
        $b.FlatAppearance.BorderColor = [System.Drawing.Color]::FromArgb(99, 102, 241)
    } else {
        $b.BackColor = [System.Drawing.Color]::FromArgb(24, 24, 27)
        $b.FlatAppearance.BorderColor = [System.Drawing.Color]::FromArgb(63, 63, 70)
    }
    $form.Controls.Add($b)
    return $b
}

$btnLaunch = New-Btn "Launch Prism Browser (Phase 1)" 268 $true
$btnInit = New-Btn "Reset browser profile" 314 $false
$btnPlugin = New-Btn "Install built-in extension only" 360 $false

$phase2 = New-Object System.Windows.Forms.GroupBox
$phase2.Text = " Phase 2 (after testing) "
$phase2.ForeColor = [System.Drawing.Color]::FromArgb(113, 113, 122)
$phase2.Location = New-Object System.Drawing.Point(24, 410)
$phase2.Size = New-Object System.Drawing.Size(440, 120)
$form.Controls.Add($phase2)

$btnSkill = New-Object System.Windows.Forms.Button
$btnSkill.Text = "Install 5 Skills to Cursor"
$btnSkill.Location = New-Object System.Drawing.Point(16, 28)
$btnSkill.Size = New-Object System.Drawing.Size(200, 32)
$btnSkill.FlatStyle = "Flat"
$btnSkill.BackColor = [System.Drawing.Color]::FromArgb(24, 24, 27)
$btnSkill.ForeColor = [System.Drawing.Color]::White
$phase2.Controls.Add($btnSkill)

$btnExportPlugin = New-Object System.Windows.Forms.Button
$btnExportPlugin.Text = "Open plugin folder"
$btnExportPlugin.Location = New-Object System.Drawing.Point(224, 28)
$btnExportPlugin.Size = New-Object System.Drawing.Size(200, 32)
$btnExportPlugin.FlatStyle = "Flat"
$btnExportPlugin.BackColor = [System.Drawing.Color]::FromArgb(24, 24, 27)
$btnExportPlugin.ForeColor = [System.Drawing.Color]::White
$phase2.Controls.Add($btnExportPlugin)

$hint2 = New-Object System.Windows.Forms.Label
$hint2.Text = "After browser testing succeeds, distribute as Skill + plugin for any Chromium."
$hint2.Font = $fontSmall
$hint2.ForeColor = [System.Drawing.Color]::FromArgb(113, 113, 122)
$hint2.Location = New-Object System.Drawing.Point(16, 68)
$hint2.Size = New-Object System.Drawing.Size(410, 40)
$phase2.Controls.Add($hint2)

$btnLaunch.Add_Click({
    try {
        & (Join-Path $ScriptRoot "Launch-PrismBrowser.ps1")
        Show-Toast "Prism Browser launched." $colorOk
        Update-Status
    } catch { Show-Toast $_.Exception.Message $colorErr }
})

$btnInit.Add_Click({
    try {
        & (Join-Path $ScriptRoot "Init-PrismBrowserProfile.ps1")
        Show-Toast "Profile reset." $colorOk
        Update-Status
    } catch { Show-Toast $_.Exception.Message $colorErr }
})

$btnPlugin.Add_Click({
    try {
        Copy-Tree (Join-Path $BundleRoot "plugin") $PluginDest
        New-PluginIcons $PluginDest
        Show-Toast "Extension installed." $colorOk
        Update-Status
    } catch { Show-Toast $_.Exception.Message $colorErr }
})

$btnSkill.Add_Click({
    try {
        if (-not (Test-Path $SkillsPack)) { throw "Skills pack missing. Re-run Install.bat from repo." }
        & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $SkillsPack
        Show-Toast "5 skills installed. Restart Cursor." $colorOk
        Update-Status
    } catch { Show-Toast $_.Exception.Message $colorErr }
})

$btnExportPlugin.Add_Click({
    if (-not (Test-Path $PluginDest)) { New-Item -ItemType Directory -Force -Path $PluginDest | Out-Null }
    Start-Process explorer.exe $PluginDest
})

Update-Status
[void]$form.ShowDialog()
