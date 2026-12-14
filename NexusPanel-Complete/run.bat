@echo off
title NexusPanel Launcher
REM Installs dependencies ONLY if they are missing, then starts everything.
if not exist "%~dp0server\node_modules" (
  echo First run: installing server dependencies...
  pushd "%~dp0server" && call npm install && popd
)
if not exist "%~dp0client\node_modules" (
  echo First run: installing client dependencies...
  pushd "%~dp0client" && call npm install && popd
)
call "%~dp0start.bat"
