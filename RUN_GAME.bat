@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  echo Open Chrome: http://127.0.0.1:8788/
  py -3 -m http.server 8788 --bind 127.0.0.1
) else (
  echo Open Chrome: http://127.0.0.1:8788/
  python -m http.server 8788 --bind 127.0.0.1
)
pause
