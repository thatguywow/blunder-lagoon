@echo off
rem Starts the chess board and opens it in your browser. Close the "Chess" window to stop it.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is needed: https://nodejs.org & pause & exit /b 1)
node server.js --check || (pause & exit /b 1)
start "Chess - close to stop" /min node server.js --open
