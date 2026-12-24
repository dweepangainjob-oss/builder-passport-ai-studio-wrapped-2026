@echo off
chcp 65001 >nul
setlocal
title Builder Passport - AI Studio Wrapped 2026

cd /d "%~dp0"

echo ============================================
echo   Builder Passport - AI Studio Wrapped 2026
echo ============================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org/ and try again.
    echo.
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not available in PATH.
    echo Please reinstall Node.js from https://nodejs.org/ and try again.
    echo.
    pause
    exit /b 1
)

if not exist "node_modules\" (
    echo [INFO] Installing dependencies...
    call npm install --legacy-peer-deps
    if errorlevel 1 (
        echo.
        echo [ERROR] Failed to install dependencies.
        echo.
        pause
        exit /b 1
    )
    echo.
)

echo [INFO] Starting development server...
echo [INFO] URL: http://localhost:3000
echo [INFO] Press Ctrl+C to stop the server.
echo.

start "" /min cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3000"
call npm run dev

if errorlevel 1 (
    echo.
    echo [ERROR] Dev server exited with an error.
    echo.
    pause
    exit /b 1
)

endlocal
