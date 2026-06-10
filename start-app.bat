@echo off
REM SecureAccessX Electron Setup Script
REM Automated installation and launch for Windows

echo.
echo ============================================
echo   SecureAccessX Electron Desktop App
echo   Automated Setup & Launch
echo ============================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed or not in PATH
    echo.
    echo Please download Node.js from:
    echo https://nodejs.org/ (LTS version recommended)
    echo.
    echo After installation, run this script again.
    pause
    exit /b 1
)

echo [✓] Node.js found: 
node --version
echo.

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm is not installed
    pause
    exit /b 1
)

echo [✓] npm found:
npm --version
echo.

REM Navigate to project root
cd /d "%~dp0"
echo [✓] Current directory: %cd%
echo.

REM Install root dependencies
echo [1/4] Installing root dependencies...
if not exist "node_modules" (
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install root dependencies
        pause
        exit /b 1
    )
) else (
    echo [✓] Root dependencies already installed
)
echo.

REM Install backend dependencies
echo [2/4] Installing backend dependencies...
cd backend
if not exist "node_modules" (
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install backend dependencies
        pause
        exit /b 1
    )
) else (
    echo [✓] Backend dependencies already installed
)
cd ..
echo.

REM Install frontend dependencies
echo [3/4] Installing frontend dependencies...
cd frontend
if not exist "node_modules" (
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install frontend dependencies
        pause
        exit /b 1
    )
) else (
    echo [✓] Frontend dependencies already installed
)
cd ..
echo.

REM Launch application
echo [4/4] Launching SecureAccessX...
echo.
echo Starting services:
echo   - Backend (Node.js)    @ http://localhost:5001
echo   - Frontend (React)     @ http://localhost:3000
echo   - Electron App         (Native Windows App)
echo   - MongoDB              @ localhost:27017
echo.
echo IMPORTANT:
echo   - Close the terminal to stop all services
echo   - Files hidden in app will move to:
echo     C:\Users\%USERNAME%\AppData\Local\SecureAccessX\vault\
echo   - Vault folder is automatically hidden on Windows
echo.
echo Starting in 3 seconds...
timeout /t 3 /nobreak
echo.

call npm run dev

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Failed to start application
    echo Please check the error messages above
    pause
    exit /b 1
)
