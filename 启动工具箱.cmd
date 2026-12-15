@echo off
chcp 65001 >nul
cd /d "%~dp0"
if exist "工具箱.html" (
  start "" "工具箱.html"
  exit /b
)
if exist "%USERPROFILE%\miniconda3\python.exe" (
  "%USERPROFILE%\miniconda3\python.exe" -I -X utf8 toolbox.py
) else (
  python -I -X utf8 toolbox.py
)
if errorlevel 1 pause
