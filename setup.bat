@echo off
echo ========================================
echo Code Connect - Setup Script
echo ========================================
echo.

echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo Node.js: OK

echo.
echo [2/4] Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo Dependencies: OK

echo.
echo [3/4] Setting up environment file...
if not exist .env (
    copy .env.example .env
    echo .env file created from .env.example
    echo IMPORTANT: Edit backend\.env with your MySQL credentials!
) else (
    echo .env file already exists
)

echo.
echo [4/4] Creating uploads directory...
if not exist uploads (
    mkdir uploads
    echo uploads directory created
) else (
    echo uploads directory already exists
)

cd ..

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Open MySQL Workbench and run backend\database.sql
echo 2. Edit backend\.env with your MySQL password
echo 3. Run: cd backend ^&^& npm run dev
echo 4. Open frontend\pages\index.html with Live Server
echo.
echo For detailed instructions, see README.md
echo.
pause
