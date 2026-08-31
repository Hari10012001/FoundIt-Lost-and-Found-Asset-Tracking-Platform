@echo off
setlocal EnableExtensions
set "PORT=%FOUNDIT_PORT%"
if "%PORT%"=="" set "PORT=8080"
set "PORT_PID="
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /r /c:":%PORT% .*LISTENING"') do if not defined PORT_PID set "PORT_PID=%%P"
if not defined PORT_PID (echo [FoundIt] Already stopped: port %PORT% is not listening.&exit /b 0)
powershell -NoProfile -Command "$p=Get-CimInstance Win32_Process -Filter 'ProcessId=%PORT_PID%'; if($p -and $p.CommandLine -match 'foundit-app-0.0.1-SNAPSHOT\.jar'){exit 0}; exit 1"
if errorlevel 1 (echo [FoundIt] ERROR: Port %PORT% is owned by a non-FoundIt process ^(PID %PORT_PID%^).&echo [FoundIt] Nothing was stopped.&exit /b 1)
echo [FoundIt] Stopping PID %PORT_PID%...
powershell -NoProfile -Command "Stop-Process -Id %PORT_PID% -ErrorAction Stop"
if errorlevel 1 (echo [FoundIt] ERROR: Stop request failed.&exit /b 1)
for /l %%S in (1,1,15) do (
  powershell -NoProfile -Command "if(Get-Process -Id %PORT_PID% -ErrorAction SilentlyContinue){exit 1}; exit 0"
  if not errorlevel 1 goto :verify
  timeout /t 1 /nobreak >nul
)
echo [FoundIt] Process did not exit after 15 seconds; terminating only PID %PORT_PID%.
taskkill /PID %PORT_PID% /F >nul
if errorlevel 1 (echo [FoundIt] ERROR: Could not terminate PID %PORT_PID%.&exit /b 1)
:verify
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /r /c:":%PORT% .*LISTENING"') do (echo [FoundIt] ERROR: Port %PORT% is still in use by PID %%P.&exit /b 1)
echo [FoundIt] Stopped. Port %PORT% is released.
exit /b 0
