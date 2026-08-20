@echo off
setlocal
cd /d "%~dp0"

set "JAR=target\foundit-app-0.0.1-SNAPSHOT.jar"

where java >nul 2>&1 || (
  echo ERROR: Java is not available on PATH.
  exit /b 1
)

if not exist "%JAR%" (
  echo ERROR: Executable JAR not found: %JAR%
  echo Build it first with: mvn package
  exit /b 1
)

if "%FOUNDIT_DB_USERNAME%"=="" (
  echo ERROR: FOUNDIT_DB_USERNAME is not set for this session.
  echo Open PowerShell in this folder, set the required environment variables,
  echo then run .\Start.bat from that same PowerShell window.
  exit /b 1
)

if "%FOUNDIT_DB_PASSWORD%"=="" (
  echo ERROR: FOUNDIT_DB_PASSWORD is not set for this session.
  echo Open PowerShell in this folder, set the required environment variables,
  echo then run .\Start.bat from that same PowerShell window.
  exit /b 1
)

set "PORT_PID="
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /r /c:":8080 .*LISTENING"') do set "PORT_PID=%%P"
if defined PORT_PID (
  powershell -NoProfile -Command "$p=Get-CimInstance Win32_Process -Filter 'ProcessId=%PORT_PID%'; if($p.CommandLine -match 'foundit-app-0.0.1-SNAPSHOT\.jar'){exit 0}; exit 1"
  if not errorlevel 1 (
    echo FoundIt is already running on http://localhost:8080
    exit /b 0
  )
  echo ERROR: Port 8080 is in use by a non-FoundIt process. It was not stopped.
  exit /b 1
)

echo Starting FoundIt on http://localhost:8080
echo A separate FoundIt console will show startup logs and errors.
start "FoundIt" /D "%CD%" cmd /k java -jar "%JAR%"
endlocal & exit /b 0
