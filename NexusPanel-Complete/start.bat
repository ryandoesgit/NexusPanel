@echo off
echo ===================================================
echo Starting NexusPanel Backend and Frontend Services
echo ===================================================

echo [1/3] Launching backend server on port 5000...
start "NexusPanel Server (Port 5000)" cmd /k "cd /d "%~dp0server" && node src/index.js"

echo [2/3] Waiting 2 seconds for server to initialize...
timeout /t 2 /nobreak >nul

echo [3/3] Launching frontend client on port 5173...
start "NexusPanel Client (Port 5173)" cmd /k "cd /d "%~dp0client" && npm run dev"

timeout /t 3 /nobreak >nul
echo Opening NexusPanel in your default browser...
start http://localhost:5173

echo ===================================================
echo NexusPanel is now running!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo ===================================================
