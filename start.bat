@echo off
cd /d "%~dp0petapp"
echo Obteniendo IP local...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
  for /f "tokens=1" %%b in ("%%a") do set IP=%%b
)
echo IP local detectada: %IP%
echo.
echo Iniciando servidor en la red local...
echo Accede desde otros dispositivos a: http://%IP%:5173/
echo.
npm run dev:lan
pause