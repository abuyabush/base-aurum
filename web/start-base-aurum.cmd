@echo off
rem Double-click to run the Base Aurum site on this computer at http://localhost:3100
rem (port 3100 so it never clashes with other projects on 3000). Close this window to stop it.
cd /d "%~dp0"
if not exist node_modules call npm install
start "" http://localhost:3100
call npm run dev
