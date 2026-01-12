@echo off
echo ========================================
echo    Beauty Academy - Server Launcher
echo ========================================
echo.

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed!
    echo Please install Python from https://python.org
    echo.
    pause
    exit /b 1
)

:: Check if Node.js is available
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Node.js is not installed
    echo Some features may not work properly
    echo.
)

echo [INFO] Starting Beauty Academy server...
echo [INFO] Server will run on: http://localhost:8000
echo [INFO] Press Ctrl+C to stop the server
echo.

:: Start Python HTTP server
cd /d "%~dp0"
python -m http.server 8000

echo.
echo [INFO] Server stopped
pause
