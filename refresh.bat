@echo off
cd /d "%~dp0"
where python >nul 2>&1
if %errorlevel%==0 (
  python tools\import_roster.py %*
) else (
  echo Python not found on PATH. Falling back to Node.
  node tools\refresh.mjs %*
)
if errorlevel 1 (
  echo.
  echo Import failed. Log out of WoW first so the save files are written, then try again.
  pause
  exit /b 1
)
echo.
echo Done. Open index.html and click "Reset to scan values" if old numbers are still showing.
pause
