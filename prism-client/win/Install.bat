@echo off
chcp 65001 >nul
title Prism Browser Setup
cd /d "%~dp0"

echo.
echo  ========================================
echo   Prism Browser - Phase 1 Install
echo  ========================================
echo.

set "TARGET=%LOCALAPPDATA%\Programs\PrismDevState"

echo [1/4] Installing to %TARGET% ...
if exist "%TARGET%" rmdir /s /q "%TARGET%"
mkdir "%TARGET%"
mkdir "%TARGET%\bundle"
mkdir "%TARGET%\browser"
xcopy /E /I /Y "%~dp0bundle" "%TARGET%\bundle" >nul
xcopy /E /I /Y "%~dp0browser" "%TARGET%\browser" >nul
copy /Y "%~dp0PrismDevState.ps1" "%TARGET%\" >nul
copy /Y "%~dp0Launch.bat" "%TARGET%\" >nul
copy /Y "%~dp0PrismBrowser.bat" "%TARGET%\" >nul
copy /Y "%~dp0Launch-PrismBrowser.ps1" "%TARGET%\" >nul
copy /Y "%~dp0Init-PrismBrowserProfile.ps1" "%TARGET%\" >nul
copy /Y "%~dp0create-shortcuts.ps1" "%TARGET%\" >nul

echo [2/4] Initializing browser profile ...
powershell -NoProfile -ExecutionPolicy Bypass -File "%TARGET%\Init-PrismBrowserProfile.ps1"

echo [3/4] Creating shortcuts ...
powershell -NoProfile -ExecutionPolicy Bypass -File "%TARGET%\create-shortcuts.ps1"

echo [4/4] Launching Prism Browser ...
start "" "%TARGET%\PrismBrowser.bat"

echo.
echo  Done!
echo    Desktop: Prism Browser  (your browser - Phase 1)
echo    Desktop: Prism Dev State (setup client)
echo.
echo  After testing succeeds -> Skill + plugin for any Chromium
echo.
pause
