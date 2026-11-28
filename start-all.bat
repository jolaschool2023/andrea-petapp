@echo off
cd /d "%~dp0"
echo Instalando dependencias del servidor (si falta)...
if not exist "server\node_modules" (
  cd server && npm install && cd ..
)
echo.
echo Iniciando servidor backend en http://0.0.0.0:3001 ...
start "PetSocial-Server" cmd /k "cd /d %~dp0server && npm run dev"
timeout /t 3 /nobreak >nul
echo.
echo Iniciando frontend...
cd /d "%~dp0petapp"
if not exist "node_modules" npm install
npm run dev:lan
pause