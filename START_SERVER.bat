@echo off
title Maktab Coin Tizimi - Node.js Server
color 0A

echo.
echo ============================================
echo   Maktab Coin Tizimi - Server
echo ============================================
echo.
echo Admin Login:
echo   Username: ToHa_012
echo   Password: tox1c___
echo.
echo Opening http://localhost:8000
echo.

cd /d "%~dp0"

REM Check if node is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is NOT installed!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Choose LTS version
    echo.
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

REM Start the server
echo Starting server...
echo.
start http://localhost:8000
timeout /t 2 /nobreak
node server.js

pause
