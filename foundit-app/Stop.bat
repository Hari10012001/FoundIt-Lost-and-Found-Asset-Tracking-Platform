@echo off
setlocal

set "PORT_PID="
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /r /c:":8080 .*LISTENING"') do set "PORT_PID=%%P"
if not defined PORT_PID (
  echo FoundIt is not running on port 8080.
  exit /b 0
)

powershell -NoProfile -Command "$p=Get-CimInstance Win32_Process -Filter 'ProcessId=%PORT_PID%'; if($p.CommandLine -match 'foundit-app-0.0.1-SNAPSHOT\.jar'){Stop-Process -Id %PORT_PID%; exit 0}; exit 1"
if errorlevel 1 (
  echo ERROR: Port 8080 is owned by a non-FoundIt process. Nothing was stopped.
  exit /b 1
)

echo FoundIt stopped.
endlocal & exit /b 0
