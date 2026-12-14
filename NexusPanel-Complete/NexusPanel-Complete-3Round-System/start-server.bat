@echo off
title NexusPanel Server (Port 5000)
cd /d "%~dp0server"
echo ===================================================
echo Starting NexusPanel Backend Server on port 5000...
echo ===================================================
node src/index.js
pause
