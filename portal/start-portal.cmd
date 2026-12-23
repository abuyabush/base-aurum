@echo off
rem Double-click to open the real private network on this computer, at
rem http://localhost:3103. The first time, it helps you create your login.
rem Close this window to stop it. Lost password or phone: run it with --reset
title Base Aurum private network
cd /d "%~dp0"
if not exist node_modules call npm install
node scripts\local.mjs %*
pause
