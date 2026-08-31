@echo off
setlocal EnableExtensions
set "APP_DIR=%~dp0"
set "JAR=%APP_DIR%target\foundit-app-0.0.1-SNAPSHOT.jar"
set "PORT=%FOUNDIT_PORT%"
if "%PORT%"=="" set "PORT=8080"
cd /d "%APP_DIR%" || goto :fail
echo [FoundIt] Starting...
where java >nul 2>&1 || (echo [FoundIt] ERROR: Java is not available on PATH.&goto :fail)
for /f "delims=" %%J in ('where java') do if not defined JAVA_EXE set "JAVA_EXE=%%J"
echo [FoundIt] Java: %JAVA_EXE%
if not exist "%JAR%" (echo [FoundIt] ERROR: Executable JAR not found: %JAR%&echo [FoundIt] Build it first with: mvn -o package&goto :fail)
echo [FoundIt] JAR: %JAR%
if "%FOUNDIT_DB_USERNAME%"=="" set "FOUNDIT_DB_USERNAME=root"
if "%FOUNDIT_DB_PASSWORD%"=="" set "FOUNDIT_DB_PASSWORD=Hari2025@"
if "%FOUNDIT_SEED_ADMIN_PASSWORD%"=="" set "FOUNDIT_SEED_ADMIN_PASSWORD=Admin@123"
if "%FOUNDIT_SEED_USER_PASSWORD%"=="" set "FOUNDIT_SEED_USER_PASSWORD=User@123"
set "PORT_PID="
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /r /c:":%PORT% .*LISTENING"') do if not defined PORT_PID set "PORT_PID=%%P"
if defined PORT_PID (
  powershell -NoProfile -Command "$p=Get-CimInstance Win32_Process -Filter 'ProcessId=%PORT_PID%'; if($p -and $p.CommandLine -match 'foundit-app-0.0.1-SNAPSHOT\.jar'){exit 0}; exit 1"
  if not errorlevel 1 (echo [FoundIt] Already running on http://localhost:%PORT% ^(PID %PORT_PID%^) .&exit /b 0)
  echo [FoundIt] ERROR: Port %PORT% is in use by a non-FoundIt process ^(PID %PORT_PID%^).
  echo [FoundIt] Nothing was stopped.
  goto :fail
)
echo [FoundIt] Port: %PORT%
echo [FoundIt] Launching application console...
start "FoundIt" /D "%APP_DIR%" cmd /k ""%JAVA_EXE%" -jar "%JAR%" --server.port=%PORT%"
if errorlevel 1 (echo [FoundIt] ERROR: The application console could not be launched.&goto :fail)
echo [FoundIt] Waiting for application readiness (up to 60 seconds)...
powershell -NoProfile -Command "$deadline=(Get-Date).AddSeconds(60); do { try { $r=Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:%PORT%/' -TimeoutSec 3; if($r.StatusCode -eq 200){exit 0} } catch {}; Start-Sleep -Seconds 1 } while((Get-Date) -lt $deadline); exit 1"
if errorlevel 1 (echo [FoundIt] ERROR: Startup did not become HTTP-ready within 60 seconds.&echo [FoundIt] Review the FoundIt application console for diagnostics.&goto :fail)
echo [FoundIt] Application is READY
echo [FoundIt] http://localhost:%PORT%
exit /b 0
:fail
echo [FoundIt] Start failed.
exit /b 1
