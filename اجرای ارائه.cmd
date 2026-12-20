@echo off
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to start the presentation.
  pause
  exit /b 1
)
node "%~dp0scripts\launcher.mjs"
if errorlevel 1 pause
