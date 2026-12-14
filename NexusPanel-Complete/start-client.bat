@echo off
title NexusPanel Client (Port 5173)
cd /d "%~dp0client"
echo ===================================================
echo Starting NexusPanel Frontend Client on port 5173...
echo ===================================================
call npm run dev
pause
