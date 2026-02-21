@echo off
setlocal EnableDelayedExpansion
cls
echo ==============================================
echo    Job Board Assistant - Emergency Start
echo ==============================================
echo.

:: Ensure we are in the correct directory
cd /d "%~dp0"

:: 1. Force kill any existing background processes
echo [1/3] Clearing previous sessions...
taskkill /F /IM node.exe /T >nul 2>&1

:: 2. Verify Node
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is missing!
    pause
    exit /b
)

:: 3. Ensure dependencies are correct
if not exist "node_modules" (
    echo [2/3] Installing dependencies...
    call npm install
) else (
    echo [2/3] Checking dependencies...
)

echo [3/3] Launching App...
echo.
echo ➜ Landing Page: http://127.0.0.1:5173 (Auto-launching...)
echo.
echo If the page is blank: 
echo 1. Wait 5 seconds.
echo 2. Press F12 to see the Console for errors.
echo.

:: Run app with automated extension injection
set VITE_PORT=5173
call npm run dev:full

pause
