@echo off
rem Double-click to connect office@baseaurum.com, so the private network can
rem send email. You type the app password yourself. It stays on this computer.
title Connect company email
cd /d "%~dp0"
if not exist node_modules call npm install
node scripts\email.mjs
pause
