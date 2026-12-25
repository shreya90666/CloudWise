@echo off
cd /d "%~dp0"
set "PORT=5055"
if not exist node_modules\.bin\vite.cmd (
  call npm ci
  if errorlevel 1 goto failed
)
call npm run dev
:failed
pause
