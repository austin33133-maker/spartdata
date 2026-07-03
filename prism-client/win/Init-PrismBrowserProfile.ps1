# Initialize Prism Browser standalone profile (Phase 1)
param(
    [string]$ProfileRoot = (Join-Path $env:LOCALAPPDATA "PrismBrowser\browser"),
    [string]$AssetsRoot = (Join-Path $PSScriptRoot "browser")
)

$ErrorActionPreference = "Stop"
$defaultDir = Join-Path $ProfileRoot "Default"
New-Item -ItemType Directory -Force -Path $defaultDir | Out-Null

$newTabSrc = Join-Path $AssetsRoot "newtab.html"
$newTabDst = Join-Path $ProfileRoot "newtab.html"
Copy-Item $newTabSrc $newTabDst -Force
$newTabUrl = "file:///$($newTabDst -replace '\\','/')"

$bookmarks = @{
    checksum = ""
    roots = @{
        bookmark_bar = @{
            children = @(
                @{ name = "Spart Local"; type = "url"; url = "http://localhost:3000/" }
                @{ name = "Spart Data"; type = "url"; url = "https://www.spartdata.com/" }
                @{ name = "GitHub"; type = "url"; url = "https://github.com/" }
                @{ name = "MDN"; type = "url"; url = "https://developer.mozilla.org/" }
            )
            name = "Bookmarks bar"
            type = "folder"
        }
        other = @{ children = @(); name = "Other bookmarks"; type = "folder" }
        synced = @{ children = @(); name = "Mobile bookmarks"; type = "folder" }
    }
    version = 1
} | ConvertTo-Json -Depth 6
$bookmarks | Set-Content (Join-Path $defaultDir "Bookmarks") -Encoding UTF8

$prefs = @{
    bookmark_bar = @{ show_on_all_tabs = $true }
    browser = @{ show_home_button = $true }
    homepage = $newTabUrl
    homepage_is_newtabpage = $false
    session = @{
        restore_on_startup = 1
        startup_urls = @("http://localhost:3000/")
    }
    profile = @{ name = "Prism Browser" }
    default_search_provider = @{
        enabled = $true
        search_url = "https://www.google.com/search?q={searchTerms}"
        keyword = "google.com"
        short_name = "Google"
    }
    intl = @{ selected_languages = "zh-CN,zh,en-US,en" }
}
($prefs | ConvertTo-Json -Depth 6) | Set-Content (Join-Path $defaultDir "Preferences") -Encoding UTF8

Write-Output $ProfileRoot
