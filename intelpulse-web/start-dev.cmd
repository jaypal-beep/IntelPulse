@echo off
rem Runs the IntelPulse dev server in its own window, independent of the Claude app.
rem Double-click to start; close the window (or press Ctrl+C) to stop.
title IntelPulse dev server (localhost:4200)
cd /d "%~dp0"
call npm start
pause
