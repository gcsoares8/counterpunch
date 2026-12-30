@echo off
rem Double-click to play. Starts the local server and opens the browser.
rem Close this window to stop the game.
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22 or newer is required. Install it with:
  echo   winget install -e --id OpenJS.NodeJS.LTS
  echo Then open this file again.
  pause
  exit /b 1
)
start "" /min cmd /c "ping -n 3 127.0.0.1 >nul & start http://127.0.0.1:8790"
set PORT=8790
node scripts\serve.mjs
if errorlevel 1 pause
