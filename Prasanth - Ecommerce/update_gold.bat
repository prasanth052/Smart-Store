@echo off
setlocal
cd /d "%~dp0"

set RATE=%1
if "%RATE%"=="" set RATE=3556

echo Running Tamil Nadu Gold Rate Calculator for $%RATE%/oz...
node update_gold_rate.js %RATE% %2

echo.
pause
