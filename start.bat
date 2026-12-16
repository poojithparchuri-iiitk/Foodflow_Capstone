@echo off
setlocal
set "ROOT=%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Install Node.js LTS first.& pause & exit /b 1)
where npm >nul 2>nul || (echo npm is not installed or not on PATH.& pause & exit /b 1)
if not exist "%ROOT%backend\.env" copy "%ROOT%backend\.env.example" "%ROOT%backend\.env" >nul
if not exist "%ROOT%backend\node_modules" (
  echo Installing backend packages...
  cd /d "%ROOT%backend"
  call npm install
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
if not exist "%ROOT%frontend\node_modules" (
  echo Installing frontend packages...
  cd /d "%ROOT%frontend"
  call npm install
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo Starting FoodFlow...
start "FoodFlow Backend" cmd /k "cd /d ""%ROOT%backend"" && npm run dev"
start "FoodFlow Frontend" cmd /k "cd /d ""%ROOT%frontend"" && npm run dev -- --host 127.0.0.1"
timeout /t 3 >nul
start "" http://localhost:5173
echo.
echo FoodFlow API: http://localhost:5000/api/health
echo Website:      http://localhost:5173
echo Data is saved in backend\data\store.json
endlocal
