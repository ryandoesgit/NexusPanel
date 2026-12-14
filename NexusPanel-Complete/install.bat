@echo off
echo ===================================================
echo Installing NexusPanel Backend Dependencies...
echo ===================================================
cd /d "%~dp0server"
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install server dependencies.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo ===================================================
echo Installing NexusPanel Frontend Dependencies...
echo ===================================================
cd /d "%~dp0client"
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install client dependencies.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo ===================================================
echo SUCCESS: All dependencies installed successfully!
echo You can now double-click start.bat to launch NexusPanel.
echo ===================================================
pause
