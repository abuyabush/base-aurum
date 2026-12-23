@echo off
rem Double-click to look around the private network with made-up members,
rem at http://localhost:3101. Close this window to stop it.
cd /d "%~dp0"
if not exist node_modules call npm install
start "" http://localhost:3101/login
call npm run demo
